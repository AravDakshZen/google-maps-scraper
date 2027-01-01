"use client";
import ethereum from "./assets/row-0.svg.js";
import usdc from "./assets/row-1.svg.js";

function WalletIllustration() {
  return (
    <div className="panel" aria-label="Animated demonstration of organizing lead pipeline">
      <div className="wallet" aria-hidden="true">
        <div className="asset ethereum" dangerouslySetInnerHTML={{ __html: ethereum }} />
        <div className="asset usdc" dangerouslySetInnerHTML={{ __html: usdc }} />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <main className="section-layout">
      <section id="wallet-section" aria-labelledby="wallet-heading">
        <WalletIllustration />
        <div className="copy">
          <h1 id="wallet-heading">Organise Your Pipeline</h1>
          <p>
            Take full control over your leads with smart filtering across categories and pincodes. Prioritize high-score prospects, enroll them into outreach sequences, or block opted-out contacts with DND.
          </p>
        </div>
      </section>
    </main>
  );
}
