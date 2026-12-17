# Owner dashboard sync: builds the Google Ads + Facebook ads + website traffic snapshot for Edge Config "owner-dashboard" (key: owner_snapshot).
#
# Runs inside the Composio remote workbench (it uses the preloaded helpers run_composio_tool and
# proxy_execute, with the user's Google Ads and Vercel connections).
#
# Usage in the workbench:
#   exec(urllib.request.urlopen(RAW_URL_OF_THIS_FILE).read().decode())
#   print(periods())                     # Chicago-time period boundaries to use for the traffic calls
#   snap = build_snapshot(traffic)       # traffic = dict built from the Vercel analytics calls (see below)
#   print(json.dumps(snap, separators=(",", ":")))
# Then write `snap` with the Vercel connector: patch_edge_config_items(edgeConfigId=EDGE_CONFIG_ID,
#   items=[{"operation": "upsert", "key": "owner_snapshot", "value": snap}]).
#
# traffic dict shape (all numbers are ints):
#   {"periods": {"today": {"views": n, "visitors": n}, "d7": {...}, "d30": {...}, "mtd": {...}, "lastMonth": {...}},
#    "daily": [["YYYY-MM-DD", views, visitors], ...last 30 days...],
#    "pages": [["/path", views], ...top 10...], "referrers": [["host", views], ...top 8...],
#    "devices": [["mobile", views], ...]}
# Pass traffic=None (or {"error": "..."} ) if the analytics calls failed; ads still sync.
import json, datetime
from zoneinfo import ZoneInfo

EDGE_CONFIG_ID = "ecfg_xslqfncod4s086cwxj0p0kfsdhen"
TEAM_ID = "team_cq7vdhmMMyswjpiYQl8fj0uT"
ADS_CUSTOMER = "2579069396"
TZ = ZoneInfo("America/Chicago")
MAX_BYTES = 7500  # Edge Config hobby limit is 8 KB for the whole store


def _today():
    return datetime.datetime.now(TZ).date()


def _midnight_utc(d):
    return datetime.datetime(d.year, d.month, d.day, tzinfo=TZ).astimezone(datetime.timezone.utc)


def periods():
    """Period date ranges (Chicago calendar days, inclusive) and UTC instants (end exclusive)."""
    t = _today()
    first_this = t.replace(day=1)
    last_month_end = first_this - datetime.timedelta(days=1)
    first_last = last_month_end.replace(day=1)
    p = {
        "today": (t, t),
        "d7": (t - datetime.timedelta(days=6), t),
        "d30": (t - datetime.timedelta(days=29), t),
        "mtd": (first_this, t),
        "lastMonth": (first_last, last_month_end),
    }
    out = {}
    for k, (a, b) in p.items():
        out[k] = {
            "first": a.isoformat(),
            "last": b.isoformat(),
            "since_utc": _midnight_utc(a).isoformat().replace("+00:00", "Z"),
            "until_utc": _midnight_utc(b + datetime.timedelta(days=1)).isoformat().replace("+00:00", "Z"),
        }
    return out


def _gaql(query):
    res, err = run_composio_tool("GOOGLEADS_SEARCH_GAQL", {"query": query, "customer_id": ADS_CUSTOMER})  # noqa: F821
    if err:
        raise RuntimeError(str(err)[:300])
    data = res.get("data", res)
    if isinstance(data, dict) and "data" in data and isinstance(data["data"], dict):
        data = data["data"]
    rows = list(data.get("results") or [])
    token = data.get("next_page_token") or data.get("nextPageToken")
    guard = 0
    while token and guard < 20:
        guard += 1
        res, err = run_composio_tool("GOOGLEADS_SEARCH_GAQL", {"query": query, "customer_id": ADS_CUSTOMER, "page_token": token})  # noqa: F821
        if err:
            break
        d = res.get("data", res)
        if isinstance(d, dict) and "data" in d and isinstance(d["data"], dict):
            d = d["data"]
        rows += list(d.get("results") or [])
        token = d.get("next_page_token") or d.get("nextPageToken")
    return rows


def _m(row):
    m = row.get("metrics") or {}
    return (
        round(int(m.get("costMicros") or m.get("cost_micros") or 0) / 1e6, 2),
        int(m.get("clicks") or 0),
        int(m.get("impressions") or 0),
        round(float(m.get("conversions") or 0), 2),
    )


def ads_snapshot():
    p = periods()
    out = {"periods": {}, "campaigns": [], "daily": [], "terms": [], "error": None}
    for k, v in p.items():
        rows = _gaql(
            "SELECT metrics.cost_micros, metrics.clicks, metrics.impressions, metrics.conversions "
            f"FROM customer WHERE segments.date BETWEEN '{v['first']}' AND '{v['last']}'"
        )
        tot = [0.0, 0, 0, 0.0]
        for r in rows:
            s, c, i, cv = _m(r)
            tot[0] += s; tot[1] += c; tot[2] += i; tot[3] += cv
        out["periods"][k] = {"spend": round(tot[0], 2), "clicks": tot[1], "impr": tot[2], "conv": round(tot[3], 2)}

    d30 = p["d30"]
    rows = _gaql(
        "SELECT campaign.name, campaign.status, campaign_budget.amount_micros, metrics.cost_micros, metrics.clicks, "
        f"metrics.impressions, metrics.conversions FROM campaign WHERE segments.date BETWEEN '{d30['first']}' AND '{d30['last']}' "
        "AND campaign.status != 'REMOVED'"
    )
    camps = {}
    for r in rows:
        c = r.get("campaign") or {}
        name = c.get("name") or "Campaign"
        s, cl, i, cv = _m(r)
        budget = int((r.get("campaignBudget") or r.get("campaign_budget") or {}).get("amountMicros") or 0) / 1e6
        e = camps.setdefault(name, {"name": name, "status": c.get("status") or "", "budget": round(budget, 2), "spend": 0, "clicks": 0, "impr": 0, "conv": 0})
        e["spend"] = round(e["spend"] + s, 2); e["clicks"] += cl; e["impr"] += i; e["conv"] = round(e["conv"] + cv, 2)
    out["campaigns"] = sorted(camps.values(), key=lambda x: -x["spend"])[:8]

    rows = _gaql(
        "SELECT segments.date, metrics.cost_micros, metrics.clicks, metrics.impressions, metrics.conversions "
        f"FROM customer WHERE segments.date BETWEEN '{d30['first']}' AND '{d30['last']}'"
    )
    by_day = {}
    for r in rows:
        day = (r.get("segments") or {}).get("date")
        if not day:
            continue
        s, c, i, cv = _m(r)
        a = by_day.setdefault(day, [0.0, 0, 0, 0.0])
        a[0] += s; a[1] += c; a[2] += i; a[3] += cv
    first = datetime.date.fromisoformat(d30["first"])
    for n in range(30):
        day = (first + datetime.timedelta(days=n)).isoformat()
        a = by_day.get(day, [0, 0, 0, 0])
        out["daily"].append([day, round(a[0], 2), a[1], a[2], round(a[3], 2)])

    try:
        rows = _gaql(
            "SELECT search_term_view.search_term, metrics.clicks, metrics.cost_micros, metrics.conversions "
            f"FROM search_term_view WHERE segments.date BETWEEN '{d30['first']}' AND '{d30['last']}' AND metrics.clicks > 0"
        )
        terms = {}
        for r in rows:
            t = ((r.get("searchTermView") or r.get("search_term_view") or {}).get("searchTerm") or "").strip()
            if not t:
                continue
            s, c, _, cv = _m(r)
            a = terms.setdefault(t[:60], [0, 0.0, 0.0])
            a[0] += c; a[1] += s; a[2] += cv
        out["terms"] = [[t, a[0], round(a[1], 2), round(a[2], 2)] for t, a in sorted(terms.items(), key=lambda kv: (-kv[1][0], -kv[1][1]))[:12]]
    except Exception as ex:  # search terms are optional
        out["terms"] = []
        print("search terms skipped:", ex)
    return out


META_ACCOUNT = "act_257869994837759"  # Meta (Facebook/Instagram) ad account "Chris Pinnick"


def _meta_insights(args):
    rows, after = [], None
    for _ in range(20):
        a = dict(args)
        if after:
            a["after"] = after
        res, err = run_composio_tool("METAADS_GET_INSIGHTS", a)  # noqa: F821
        if err:
            raise RuntimeError(str(err)[:300])
        page = (res or {}).get("data", res or {})
        if isinstance(page, dict) and isinstance(page.get("data"), dict):
            page = page["data"]
        rows += list((page or {}).get("data") or [])
        paging = (page or {}).get("paging") or {}
        nxt = (paging.get("cursors") or {}).get("after")
        if not paging.get("next") or not nxt or nxt == after:
            break
        after = nxt
    return rows


def _meta_calls(row):
    """Phone calls placed from Call ads (Meta reports them as click_to_call actions)."""
    best = 0
    for a in row.get("actions") or []:
        t = str(a.get("action_type") or "")
        if "call" in t:
            try:
                best = max(best, int(float(a.get("value") or 0)))
            except ValueError:
                pass
    return best


def _meta_m(row):
    return (
        round(float(row.get("spend") or 0), 2),
        int(float(row.get("impressions") or 0)),
        int(float(row.get("reach") or 0)),
        int(float(row.get("clicks") or 0)),
        _meta_calls(row),
    )


def meta_snapshot():
    p = periods()
    fields = ["spend", "impressions", "reach", "clicks", "actions"]
    out = {"periods": {}, "ads": [], "daily": [], "error": None}
    for k, v in p.items():
        rows = _meta_insights({"object_id": META_ACCOUNT, "level": "account", "fields": fields,
                               "time_range": {"since": v["first"], "until": v["last"]}})
        tot = [0.0, 0, 0, 0, 0]
        for r in rows:
            s, i, re, c, ca = _meta_m(r)
            tot[0] += s; tot[1] += i; tot[2] += re; tot[3] += c; tot[4] += ca
        out["periods"][k] = {"spend": round(tot[0], 2), "impr": tot[1], "reach": tot[2], "clicks": tot[3], "calls": tot[4]}

    d30 = p["d30"]
    rows = _meta_insights({"object_id": META_ACCOUNT, "level": "ad", "fields": ["ad_name", "ad_id"] + fields,
                           "time_range": {"since": d30["first"], "until": d30["last"]}})
    ads = {}
    for r in rows:
        name = (r.get("ad_name") or "Ad")[:60]
        s, i, re, c, ca = _meta_m(r)
        e = ads.setdefault(name, {"name": name, "spend": 0, "impr": 0, "clicks": 0, "calls": 0})
        e["spend"] = round(e["spend"] + s, 2); e["impr"] += i; e["clicks"] += c; e["calls"] += ca
    out["ads"] = sorted(ads.values(), key=lambda x: -x["spend"])[:8]

    rows = _meta_insights({"object_id": META_ACCOUNT, "level": "account", "fields": ["spend", "actions"],
                           "time_increment": 1, "time_range": {"since": d30["first"], "until": d30["last"]}})
    by_day = {}
    for r in rows:
        day = r.get("date_start")
        if day:
            by_day[day] = [round(float(r.get("spend") or 0), 2), _meta_calls(r)]
    first = datetime.date.fromisoformat(d30["first"])
    for n in range(30):
        day = (first + datetime.timedelta(days=n)).isoformat()
        a = by_day.get(day, [0, 0])
        out["daily"].append([day, a[0], a[1]])
    return out


def _clean_traffic(traffic):
    if not traffic or traffic.get("error"):
        return {"error": (traffic or {}).get("error") or "Traffic numbers weren't available this time."}
    t = {
        "periods": {k: {"views": int(v.get("views", 0)), "visitors": int(v.get("visitors", 0))} for k, v in (traffic.get("periods") or {}).items()},
        "daily": [[str(d), int(v), int(u)] for d, v, u in (traffic.get("daily") or [])][-30:],
        "pages": [[str(p)[:60], int(v)] for p, v in (traffic.get("pages") or [])][:10],
        "referrers": [[str(p)[:40], int(v)] for p, v in (traffic.get("referrers") or [])][:8],
        "devices": [[str(p)[:20], int(v)] for p, v in (traffic.get("devices") or [])][:4],
        "error": None,
    }
    return t


def build_snapshot(traffic):
    snap = {"v": 1, "syncedAt": datetime.datetime.now(datetime.timezone.utc).isoformat().replace("+00:00", "Z")}
    try:
        snap["ads"] = ads_snapshot()
    except Exception as ex:
        snap["ads"] = {"error": f"Google Ads couldn't be read: {str(ex)[:200]}"}
    try:
        snap["meta"] = meta_snapshot()
    except Exception as ex:
        snap["meta"] = {"error": f"Facebook ads couldn't be read: {str(ex)[:200]}"}
    snap["traffic"] = _clean_traffic(traffic)

    def size():
        return len(json.dumps(snap, separators=(",", ":")).encode())

    # Stay under the Edge Config size limit: trim optional detail first.
    for trim in (
        lambda: snap["ads"].get("terms") and snap["ads"].__setitem__("terms", snap["ads"]["terms"][:6]),
        lambda: snap["traffic"].get("pages") and snap["traffic"].__setitem__("pages", snap["traffic"]["pages"][:6]),
        lambda: snap["traffic"].get("referrers") and snap["traffic"].__setitem__("referrers", snap["traffic"]["referrers"][:5]),
        lambda: snap["ads"].__setitem__("terms", []),
        lambda: snap["meta"].get("daily") and snap["meta"].__setitem__("daily", snap["meta"]["daily"][-14:]),
    ):
        if size() <= MAX_BYTES:
            break
        trim()

    # The Composio Vercel connection can't write Edge Config, so the caller writes this value with the
    # Vercel connector's patch_edge_config_items (operation "upsert", key "owner_snapshot").
    return snap
