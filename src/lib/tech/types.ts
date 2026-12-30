// Shapes shared by the /tech pages and the /api/tech routes.

/** What a flat rate already includes (techs only, never shown to customers). */
export type Coverage = { code: string; parts: string[]; hours: number | null; note: string };

/** An item on one of the job's estimates. */
export type EstimateItem = { skuId: number; quantity: number; estimate: string; sold: boolean };

export type PbItem = {
  id: number; // ServiceTitan SKU id
  t: "S" | "M" | "E"; // service, material, equipment
  code: string;
  name: string;
  desc: string;
  price: number;
  cats: number[];
  unit: string;
  covers?: Coverage; // flat rates only
  mats?: { skuId: number; quantity: number }[]; // materials linked to a service, per one of it
};

/** One material the tech needs today, added up across the day's jobs. */
export type LoadItem = { skuId: number; name: string; quantity: number; unit: "ft" | "each"; jobs: { jobNumber: string; customer: string; quantity: number }[] };

export type LoadJob = {
  jobId: number;
  jobNumber: string;
  start: string;
  customer: string;
  /** ok = parts found, none = nothing listed yet, error = ServiceTitan couldn't be read */
  status: "ok" | "none" | "error";
  missing: string[]; // flat rates on the job that have no parts linked in ServiceTitan
};

export type LoadList = { date: string; items: LoadItem[]; jobs: LoadJob[] };

export type PbCategory = { name: string; parent: number | null; active?: boolean };

export type Pricebook = {
  generatedAt: string;
  source: "live";
  categories: Record<string, PbCategory>;
  items: PbItem[];
  mostUsed: number[];
};

export type TechJob = {
  jobId: number;
  jobNumber: string;
  start: string; // appointment start (ISO)
  end: string | null;
  customer: string;
  address: string;
  city: string;
  jobType: string;
  summary: string;
  status: string;
};

export type InvoiceLine = {
  itemId: number | null; // ServiceTitan invoice item id (null = not saved yet)
  skuId: number | null;
  name: string;
  description: string;
  quantity: number;
  price: number; // unit price charged
  pricebookPrice: number | null;
  addedBy: string | null; // tech who added the line (from the invoice item's technician in ServiceTitan)
};

export type TechInvoice = {
  invoiceId: number;
  jobId: number;
  jobNumber: string;
  customer: string;
  locked: boolean;
  lockedReason: string | null;
  lines: InvoiceLine[];
  total: number;
};

export type SaveLine = {
  itemId: number | null;
  skuId: number;
  quantity: number;
  price: number;
  priceReason?: string;
};

export type SaveRequest = { jobId: number; lines: SaveLine[]; removeItemIds: number[] };
