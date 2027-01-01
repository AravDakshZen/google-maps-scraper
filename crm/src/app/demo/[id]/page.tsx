import { notFound } from "next/navigation";
import { MapPin, Phone, Star, CheckCircle2, MessageSquare } from "lucide-react";
import { toObjectId } from "@/lib/api-helpers";
import { getDb } from "@/lib/mongodb";
import { buildWhatsAppLink } from "@/lib/phone";
import { Lead } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function LeadDemoPage({ params }: { params: { id: string } }) {
  const oid = toObjectId(params.id);
  if (!oid) notFound();

  const db = await getDb();
  const lead = await db.collection<Lead>("leads").findOne({ _id: oid as never });
  if (!lead) notFound();

  const wa = buildWhatsAppLink(
    lead.normalizedPhone || lead.phone,
    `Hi ${lead.title}, I saw your website preview and would like to inquire about your services.`
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Preview Banner */}
      <div className="bg-slate-900 px-4 py-2.5 text-center text-xs text-slate-200">
        ✨ <strong>Live Sample Website Preview</strong> built for <strong>{lead.title}</strong> ({lead.area}) — Want this published on your own `.in` / `.com` domain? Contact Nizhal Web Studio!
      </div>

      {/* Hero */}
      <header className="bg-gradient-to-br from-emerald-900 via-slate-900 to-slate-950 text-white">
        <div className="mx-auto max-w-5xl px-6 py-16">
          <span className="inline-block rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/30">
            {lead.category || "Trusted Local Business"} • {lead.area}
          </span>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">
            {lead.title}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-300">
            {lead.descriptions ||
              `Reliable ${lead.category || "business"} serving clients across ${lead.area}, Chennai with quality service and fast turnaround.`}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-4 text-sm">
            {lead.reviewRating > 0 && (
              <div className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <strong>{lead.reviewRating}</strong>
                <span className="text-slate-300">({lead.reviewCount} Google Reviews)</span>
              </div>
            )}
            <div className="inline-flex items-center gap-1.5 text-slate-300">
              <MapPin className="h-4 w-4 text-emerald-400" />
              <span>{lead.address}</span>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            {lead.normalizedPhone && (
              <a
                href={`tel:${lead.normalizedPhone}`}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg hover:bg-emerald-400"
              >
                <Phone className="h-4 w-4" /> Call {lead.normalizedPhone}
              </a>
            )}
            {wa && (
              <a
                href={wa}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-5 py-3 text-sm font-semibold text-white ring-1 ring-white/25 hover:bg-white/20"
              >
                <MessageSquare className="h-4 w-4" /> WhatsApp Inquiry
              </a>
            )}
          </div>
        </div>
      </header>

      {/* Services & Highlights */}
      <section className="mx-auto max-w-5xl px-6 py-14">
        <h2 className="text-2xl font-bold text-slate-900">Why Choose {lead.title}</h2>
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {[
            {
              title: "Quality & Reliability",
              desc: `Trusted by local customers in ${lead.area} with consistent ratings and timely delivery.`,
            },
            {
              title: "Direct Quote & Support",
              desc: "Reach us directly by phone or WhatsApp for quick estimates and bulk orders.",
            },
            {
              title: "Convenient Chennai Location",
              desc: lead.address || "Located in Ambattur Industrial Estate, Chennai.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <CheckCircle2 className="h-6 w-6 text-emerald-600" />
              <h3 className="mt-3 text-base font-bold text-slate-900">{item.title}</h3>
              <p className="mt-1 text-sm text-slate-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} {lead.title} • {lead.address}
      </footer>
    </div>
  );
}
