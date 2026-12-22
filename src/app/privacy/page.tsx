import type { Metadata } from "next";
import { pageOg } from "@/lib/pageMeta";
import { COMPANY } from "@/lib/data/company";

const DESCRIPTION =
  "How Early Birds Electric, LLC collects, uses and protects the information you share through our website, forms, calls, texts and online ads.";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: DESCRIPTION,
  openGraph: pageOg("Privacy Policy | Early Birds Electric", DESCRIPTION, "/privacy"),
  alternates: { canonical: "/privacy" },
};

const UPDATED = "December 17, 2026";

export default function PrivacyPage() {
  const h2 = "font-display font-extrabold text-2xl mt-10 mb-3";
  return (
    <section className="max-w-3xl mx-auto px-5 py-16 leading-relaxed">
      <h1 className="font-display font-extrabold text-4xl sm:text-5xl mb-2">Privacy Policy</h1>
      <p className="text-ink/60 mb-8">Last updated {UPDATED}</p>

      <p>
        {COMPANY.legalName} (&ldquo;Early Birds Electric,&rdquo; &ldquo;we,&rdquo; &ldquo;us&rdquo;) respects your
        privacy. This policy explains what information we collect through our website, our ads and our forms
        (including Facebook and Instagram lead forms), and how we use it.
      </p>

      <h2 className={h2}>Information we collect</h2>
      <ul className="list-disc pl-6 space-y-2">
        <li>
          <strong>Information you give us:</strong> your name, phone number, email, service address and details
          about the electrical work you need, when you call, text, book online, request a quote or fill out a form.
        </li>
        <li>
          <strong>Information collected automatically:</strong> pages you visit, the device and browser you use, and
          how you reached our site. We use cookies and similar tools from Google (Analytics and Ads), Meta (the Meta
          Pixel) and Ahrefs to measure our advertising and improve the site.
        </li>
      </ul>

      <h2 className={h2}>How we use it</h2>
      <ul className="list-disc pl-6 space-y-2">
        <li>To contact you about your request, schedule service, send estimates and invoices, and do the work.</li>
        <li>To keep records of the jobs we do for you.</li>
        <li>To understand which ads and pages bring in customers, and to show our ads to people likely to need an electrician.</li>
      </ul>

      <h2 className={h2}>How we share it</h2>
      <p>
        We do not sell your personal information. We share it only with the companies that help us run the business,
        such as our scheduling and customer software, text messaging and email providers, and advertising and
        analytics partners (Google, Meta, Ahrefs), and when the law requires it.
      </p>

      <h2 className={h2}>Your choices</h2>
      <ul className="list-disc pl-6 space-y-2">
        <li>Reply STOP to any text from us to stop receiving texts.</li>
        <li>
          Ask us to see, correct or delete the information we hold about you by emailing{" "}
          <a href={`mailto:${COMPANY.email}`} className="underline">{COMPANY.email}</a> or calling{" "}
          <a href={`tel:${COMPANY.phone.replace(/\D/g, "")}`} className="underline">{COMPANY.phone}</a>.
        </li>
        <li>
          You can block or delete cookies in your browser settings, and manage ad preferences in your Google and
          Facebook account settings.
        </li>
      </ul>

      <h2 className={h2}>Security</h2>
      <p>We take reasonable steps to protect your information, but no website or system is completely secure.</p>

      <h2 className={h2}>Children</h2>
      <p>Our services are for adults. We do not knowingly collect information from children under 13.</p>

      <h2 className={h2}>Changes</h2>
      <p>If we change this policy, we will post the new version on this page with a new date.</p>

      <h2 className={h2}>Contact us</h2>
      <p>
        {COMPANY.legalName}
        <br />
        {COMPANY.address.full}
        <br />
        {COMPANY.phone} · {COMPANY.email}
      </p>
    </section>
  );
}
