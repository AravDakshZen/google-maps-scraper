"use client";
import { useEffect, useState } from "react";

const wallets = [
  ["🏭", "Bengaluru", "1,410 No-Site", "#994aff"],
  ["⚙", "Pune Mfg", "235 Leads", "#1c1c1a"],
  ["🔧", "Workshops", "142 Leads", "#00bbca"],
  ["🍽", "Food & Hotels", "165 Leads", "#00b9ee"],
  ["🏥", "Clinics", "114 Leads", "#ff9e00"],
  ["📦", "Packaging", "89 Leads", "#00bc87"],
  ["🛒", "Retail", "210 Leads", "#1c1c1a"],
  ["🚚", "Logistics", "68 Leads", "#ff3156"],
];

const tokens = [
  ["🏭", "Kaveri Precision", "Peenya, Bengaluru", "Score 95", "No Website", "#050a09"],
  ["🔧", "Bharat Turners", "Bhosari, Pune", "Score 90", "Mobile Ready", "#759fd5"],
  ["🔩", "Deccan Industrial", "Balanagar, Hyderabad", "Score 85", "Tool Store", "#00ae89"],
  ["🌬", "Jain Air Products", "62 Reviews · 4.0★", "Score 80", "No Website", "#0087d9"],
  ["🍽", "Hotel Ananda", "Andheri, Mumbai", "Score 100", "Hot Lead", "#ffd300"],
  ["⚙", "Apex Auto Components", "Coimbatore", "Score 75", "Manufacturer", "#0084ff"],
];

function Phone({ children }) {
  return (
    <div className="phone">
      <img
        className="frame"
        src="https://assets.21st.dev/42nd/studio/2777743a4ba180922f777b6cce11f4cd89297a18eee40ea76a0a2c437c3fc0de/assets/phone.png"
        alt=""
      />
      <div className="screen">
        <div className="status">
          <span>9:41</span>
          <span>▥ ᴖ ▰</span>
        </div>
        <div className="island" />
        {children}
      </div>
    </div>
  );
}

function Onboarding({ active, elapsed }) {
  const importing = active && elapsed > 0.7 && elapsed < 2.5;
  return (
    <>
      <div className="toolbar">
        <span>{importing ? "‹" : "×"}</span>
        <span>ⓘ</span>
      </div>
      <div className={"wallet-stack " + (importing ? "importing" : "")}>
        <i />
        <i />
        <i>
          <b />
          <em />
        </i>
        {importing && <div className="import-arrow">↓</div>}
      </div>
      <div className="sheet">
        <h3>Import &amp; Deduplicate</h3>
        <p>
          {importing
            ? "Choose how you'd like to import scraped businesses into MongoDB."
            : "Sync CSV scrapes or launch a fresh grid search in seconds."}
        </p>
        <div className="import-option">
          <b>{importing ? "▦" : "↓"}</b>
          <div>
            {importing ? "CSV / Grid Scrape" : "Sync CSV"}
            <small>
              {importing
                ? "Deduplicates automatically by Google Place ID & CID."
                : "Import Indian businesses & score websites."}
            </small>
          </div>
          <span>⋮</span>
        </div>
        <div className="import-option">
          <b>◉</b>
          <div>{importing ? "Live Website Audit" : "Grid Bounding Box"}</div>
        </div>
      </div>
      {active && <div className="touch onboarding-touch" />}
    </>
  );
}

function Mission({ active, elapsed }) {
  return (
    <>
      <div className="toolbar">
        <span>⚙</span>
        <strong>Territories</strong>
        <span>ⓘ</span>
      </div>
      <div className="wallet-heading">
        Your Segments <span>♧　＋</span>
      </div>
      <div className="wallet-grid">
        {wallets.map(([icon, name, balance, color], i) => (
          <div
            key={name}
            className={"wallet " + (i === 0 ? "selected" : "") + (active && elapsed > 2 && elapsed < 3 && i === 4 ? " lifted" : "")}
            style={{ background: color }}
          >
            <b>{icon}</b>
            <span className="dots">•••</span>
            <div>
              {name}
              <small>{balance}</small>
            </div>
          </div>
        ))}
      </div>
      {active && <div className="touch mission-touch" />}
    </>
  );
}

function TokenList({ active, elapsed }) {
  const editing = active && elapsed > 1.1 && elapsed < 5;
  const order = editing && elapsed > 3 ? [2, 0, 3, 1, 4, 5] : [0, 1, 2, 3, 4, 5];
  return (
    <>
      <div className={"token-title " + (editing ? "faded" : "")}>
        <b>🏭</b>
        <strong>India Hub</strong>
        <span>⛶</span>
      </div>
      <div className="token-tabs">
        {editing ? (
          <>
            <span>Pipeline Order</span>
            <b>Done</b>
          </>
        ) : (
          <>
            <span>
              Leads　<span className="muted">No Website</span>
            </span>
            <strong>2,408 ⋮</strong>
          </>
        )}
      </div>
      <div className="tokens">
        {tokens.map(([icon, name, amount, value, change, color], i) => (
          <div
            key={name}
            className={"token " + (editing && i < 3 ? "highlight" : "")}
            style={{ transform: `translateY(${(order.indexOf(i) - i) * 32}px)` }}
          >
            <b className="coin" style={{ background: color }}>
              {icon}
            </b>
            <div>
              {name}
              <small>{amount}</small>
            </div>
            <div className="value">
              {value}
              <small className={i < 2 ? "positive" : ""}>{change}</small>
            </div>
            {editing && <span className={"check " + (i < 3 ? "checked" : "")}>{i < 3 ? "✓" : ""}</span>}
          </div>
        ))}
      </div>
      {active && <div className="touch token-touch" />}
    </>
  );
}

function Icon({ index }) {
  return (
    <span className="label-icon">
      {index === 0 ? (
        "★"
      ) : index === 1 ? (
        <span className="grid-icon">
          ▪▪
          <br />
          ▪▪
          <br />▪
        </span>
      ) : (
        <span className="stack-icon">▱</span>
      )}
    </span>
  );
}

export default function App() {
  const [clock, setClock] = useState(0);
  useEffect(() => {
    const start = performance.now();
    const id = setInterval(() => setClock((performance.now() - start) / 1000), 50);
    return () => clearInterval(id);
  }, []);
  const t = clock % 13.15;
  const index = t < 3.4 ? 0 : t < 7.216667 ? 1 : 2;
  const elapsed = t - (index === 0 ? 0 : index === 1 ? 3.4 : 7.216667);

  return (
    <main>
      <section id="onboarding">
        <h1>
          <span>Effortless scraping.</span>Masterful outreach.
        </h1>
        <div className="columns">
          {["Quick Import", "Mission Control", "Pipeline Flow"].map((name, i) => (
            <div
              className={"demo " + (index === i ? "active" : "")}
              key={name}
              style={{ "--accent": ["#00c842", "#ffb719", "#ff4c06"][i] }}
            >
              <div className="panel">
                <div className="phone-crop">
                  <Phone>
                    {i === 0 ? (
                      <Onboarding active={index === i} elapsed={elapsed} />
                    ) : i === 1 ? (
                      <Mission active={index === i} elapsed={elapsed} />
                    ) : (
                      <TokenList active={index === i} elapsed={elapsed} />
                    )}
                  </Phone>
                </div>
              </div>
              <div className="label">
                <Icon index={i} />
                <span>{name}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
