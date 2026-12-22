import type { Metadata } from "next";
import { pageOg } from "@/lib/pageMeta";
import { Phone, Mail, MapPin, Clock, Zap } from "lucide-react";
import { ContactForm } from "@/components/ui/ContactForm";
import { COMPANY } from "@/lib/data/company";

const DESCRIPTION =
  "Contact Early Birds Electric, Oklahoma City's trusted electricians. Call or text (405) 615-8414, email us, or use our contact form.";

export const metadata: Metadata = {
  title: "Contact Our Oklahoma City Electricians",
  description: DESCRIPTION,
  openGraph: pageOg("Contact Our Oklahoma City Electricians | Early Birds Electric", DESCRIPTION, "/contact"),
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative pt-24 pb-20 bg-gradient-to-b from-concrete to-paper overflow-hidden electric-grid">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl lg:text-6xl font-black text-ink mb-6">
            Let&apos;s Talk Electrical
          </h1>
          <p className="text-ink/75 text-xl max-w-xl mx-auto">
            Call, email, or fill out the form below. We respond to every inquiry as soon as we can. For anything urgent, call or text.
          </p>
        </div>
      </section>

      {/* Emergency bar */}
      <div className="bg-electric-500/10 border-y border-ink py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <div className="flex items-center gap-2 text-lime-deep font-bold">
            <Zap className="w-5 h-5" />
            Electrical Emergency? Don&apos;t email — call us now.
          </div>
          <a
            href={`tel:${COMPANY.phone}`}
            className="bg-electric-500 text-ink font-black px-6 py-2 rounded-full text-sm hover:bg-electric-400 transition-colors"
          >
            {COMPANY.phone}
          </a>
        </div>
      </div>

      {/* Main content */}
      <section className="py-20 bg-paper">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Contact info */}
            <div>
              <h2 className="text-3xl font-black text-ink mb-8">Contact Information</h2>
              <div className="space-y-6 mb-10">
                <a href={`tel:${COMPANY.phone}`} className="flex items-start gap-4 group">
                  <div className="w-12 h-12 bg-electric-500/15 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Phone className="w-5 h-5 text-lime-deep" />
                  </div>
                  <div>
                    <div className="text-ink/65 text-sm mb-1">Phone</div>
                    <div className="font-bold text-ink text-xl group-hover:text-lime-deep transition-colors">
                      {COMPANY.phone}
                    </div>
                    <div className="text-ink/65 text-sm">Text or call us</div>
                  </div>
                </a>
                <a href={`mailto:${COMPANY.email}`} className="flex items-start gap-4 group">
                  <div className="w-12 h-12 bg-electric-500/15 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Mail className="w-5 h-5 text-lime-deep" />
                  </div>
                  <div>
                    <div className="text-ink/65 text-sm mb-1">Email</div>
                    <div className="font-bold text-ink group-hover:text-lime-deep transition-colors break-all">
                      {COMPANY.email}
                    </div>
                    <div className="text-ink/65 text-sm">We reply as soon as we can</div>
                  </div>
                </a>
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-electric-500/15 rounded-xl flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-5 h-5 text-lime-deep" />
                  </div>
                  <div>
                    <div className="text-ink/65 text-sm mb-1">Location</div>
                    <div className="font-bold text-ink">{COMPANY.address.full}</div>
                    <div className="text-ink/65 text-sm">Serving the OKC metro area</div>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-electric-500/15 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Clock className="w-5 h-5 text-lime-deep" />
                  </div>
                  <div>
                    <div className="text-ink/65 text-sm mb-1">Business Hours</div>
                    <div className="font-bold text-ink">{COMPANY.hours.weekdays}</div>
                    <div className="text-ink/65 text-sm">{COMPANY.hours.weekends}</div>
                    <div className="text-lime-deep font-semibold text-sm mt-1">
                      {COMPANY.hours.emergency}
                    </div>
                  </div>
                </div>
              </div>

              {/* Google Maps embed */}
              <div className="rounded-xl overflow-hidden border border-ink/15 h-64">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3253.9!2d-97.2696!3d35.4969!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x87b20c1234567890%3A0x1234567890abcdef!2sChoctaw%2C%20OK%2073020!5e0!3m2!1sen!2sus!4v1700000000000"
                  className="w-full h-full grayscale contrast-125 opacity-80"
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Early Birds Electric Location - Choctaw, Oklahoma"
                />
              </div>
            </div>

            {/* Contact form */}
            <div>
              <h2 className="text-3xl font-black text-ink mb-8">Send a Message</h2>
              <ContactForm />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
