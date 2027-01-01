"use client";
const capabilities = [
  [
    "Grid Scraping",
    "Bypass Google Maps result limits. Divide any industrial estate or neighborhood into grid cells and capture thousands of verified local businesses across every category.",
  ],
  [
    "Website Auditor",
    "Automatically classify blank websites, social-only links, and broken domains. Every business is scored 0–100 based on website need, phone reachability, and reviews.",
  ],
  [
    "Instant Demo Sites",
    "Generate a personalized, live sample website preview for any scraped business in one click—ready to copy and paste directly into your WhatsApp or email outreach.",
  ],
  [
    "Power Dialer & Sequences",
    "Work through mobile no-website leads with a built-in call timer, dynamic scripts, multi-day follow-up cadences, and one-click WhatsApp messaging.",
  ],
  [
    "MongoDB Client Vault",
    "Convert won deals into full MongoDB client records with GSTIN, domain & hosting credentials, deliverable milestones, and automated renewal alerts.",
  ],
  [
    "Maximum Privacy",
    "100% self-hosted on your own machine and local MongoDB server. Your scraped leads, call logs, proposals, and client data stay completely under your control.",
  ],
];

export default function App() {
  return (
    <main>
      <section className="wallet-capabilities" aria-label="Platform capabilities">
        <div className="section-container">
          <div className="capabilities-grid">
            {capabilities.map(([title, description]) => (
              <div className="capability" key={title}>
                <h5>{title}</h5>
                <p>{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
