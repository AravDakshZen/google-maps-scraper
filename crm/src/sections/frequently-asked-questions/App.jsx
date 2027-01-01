"use client";
import { useState } from "react";

const questions = [
  "How does Nizhal find businesses without a website?",
  "Where are all leads and client details saved?",
  "Can I generate quotes and track domain renewals?",
];

const answers = [
  <>
    Nizhal runs a fast-mode grid search across any bounding box you draw in{" "}
    <a href="/scraper">Grid Scraper</a>, bypassing Google Maps&apos; ~120 results-per-search limit. Every business is deduplicated and checked by our <a href="/leads">Website Auditor</a> to flag blank URLs, social-only links, and broken sites.
  </>,
  <>
    All scraped businesses, outreach logs, sequences, tasks, proposals, and converted client records are saved locally in your <strong>MongoDB</strong> database (<code>nizhal_crm</code>). You can inspect collection counts or download a full JSON backup anytime in <a href="/settings">Settings</a>.
  </>,
  <>
    Yes. Create itemized GST proposals with printable PDF views in <a href="/proposals">Proposals</a>, convert won deals in one click into <a href="/clients">Clients &amp; Renewals</a>, and track domain, SSL, hosting, and AMC expiry dates with automated alerts.
  </>,
];

export default function App() {
  const [open, setOpen] = useState(null);
  const toggle = (i) => setOpen((v) => (v === i ? null : i));
  return (
    <main className="demo-root">
      <div className="inner">
        <section className="faq" aria-labelledby="faq-title">
          <h1 id="faq-title">Frequently Asked Questions</h1>
          <div className="right">
            <div className="accordion">
              {questions.map((q, i) => (
                <div className={`item ${open === i ? "open" : ""}`} key={q}>
                  <button
                    className="toggle"
                    aria-label={q}
                    aria-expanded={open === i}
                    aria-controls={`answer-${i}`}
                    onClick={() => toggle(i)}
                  >
                    <span className="horizontal" />
                    <span className="vertical" />
                  </button>
                  <div className="content">
                    <h4 onClick={() => toggle(i)}>{q}</h4>
                    <div id={`answer-${i}`} className="answer-collapse" inert={open !== i ? true : undefined}>
                      <div className="answer">
                        <p>{answers[i]}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <a className="more" href="/dashboard">
              <span>
                Open CRM Dashboard{" "}
                <svg width="18" height="15" viewBox="0 0 18 15" fill="none">
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M9.94417 0.373474L17.2534 7.49997L9.94417 14.6265L8.7225 13.3735L13.8492 8.37497H0L0 6.62497L13.8492 6.62497L8.7225 1.62647L9.94417 0.373474Z"
                    fill="currentColor"
                  />
                </svg>
              </span>
            </a>
          </div>
        </section>
      </div>
    </main>
  );
}
