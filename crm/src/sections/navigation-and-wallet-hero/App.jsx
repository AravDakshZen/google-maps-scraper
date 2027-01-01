"use client";
import { useEffect, useRef, useState } from "react";
import art from "./source-art.json";
import platform from "./platform.html.js";
import "./source-colors.css";
import "./platform.css";

const primaryButtonHtml = `<svg width="16" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg> Open Nizhal CRM`;
const nizhalLogoHtml = `<span style="display:inline-flex;align-items:center;gap:8px;font-family:Family,Inter,sans-serif;font-weight:600;font-size:21px;letter-spacing:-0.6px;color:#171717"><svg width="24" height="24" viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="7" fill="#171717"/><path d="M13.5 5.5L7.5 13H12L10.5 18.5L16.5 11H12L13.5 5.5Z" fill="#34C759"/></svg>Nizhal</span>`;
const platformModalHtml = platform
  .replace('href="/download"', 'href="/scraper"')
  .replace('href="https://app.family.co"', 'href="/dashboard"')
  .replace("<span>Mobile</span>", "<span>Grid Scraper</span>")
  .replace("<span>iOS</span>", "<span>Maps</span>")
  .replace("Get the full experience on iOS.", "Run fast multi-category grid scrapes.")
  .replace("Get the full experience on desktop.", "Manage leads, dialer, pipeline & clients.")
  .replace("Web App", "Nizhal CRM");

function Artwork() {
  const ref = useRef();
  useEffect(() => {
    const animations = [...ref.current.querySelectorAll("g[class*=GroupContainer]")].map((g, i) => {
      g.style.transformBox = "fill-box";
      g.style.transformOrigin = "center";
      return g.animate(
        [
          { transform: "translateY(-1.5px) rotate(-.8deg)" },
          { transform: "translateY(2px) rotate(1deg)" },
          { transform: "translateY(-1.5px) rotate(-.8deg)" },
        ],
        {
          duration: 3200 + (i % 7) * 230,
          delay: -i * 137,
          iterations: Infinity,
          easing: "ease-in-out",
        }
      );
    });
    return () => animations.forEach((a) => a.cancel());
  }, []);
  return <div className="art" ref={ref} aria-hidden="true" dangerouslySetInnerHTML={{ __html: art.svg }} />;
}

export default function App() {
  const [modal, setModal] = useState(null);
  const [menu, setMenu] = useState(null);

  useEffect(() => {
    function key(e) {
      if (e.key === "Escape") {
        setModal(null);
        setMenu(null);
      }
    }
    window.addEventListener("keydown", key);
    document.body.style.overflow = modal ? "hidden" : "";
    return () => {
      window.removeEventListener("keydown", key);
      document.body.style.overflow = "";
    };
  }, [modal]);

  return (
    <>
      <div id="section-root">
        <header>
          <a className="logo" href="/" aria-label="Nizhal" dangerouslySetInnerHTML={{ __html: nizhalLogoHtml }} />
          <nav>
            <div className="navitems">
              {["Platform", "Workspace"].map((name, i) => (
                <div
                  className="navitem"
                  key={name}
                  onMouseEnter={() => setMenu(name)}
                  onMouseLeave={() => setMenu(null)}
                >
                  <a
                    href={i ? "/dashboard" : "/scraper"}
                    onFocus={() => setMenu(name)}
                    aria-expanded={menu === name}
                  >
                    {name}
                    <span className="chevron" />
                  </a>
                  <div
                    className={
                      "dropdown " + (i ? "resources" : "developers") + (menu === name ? " open" : "")
                    }
                  >
                    {i ? (
                      [
                        ["CRM Dashboard", "/dashboard"],
                        ["Power Dialer", "/dialer"],
                        ["Deal Pipeline", "/pipeline"],
                        ["Clients & Renewals", "/clients"],
                      ].map(([label, href]) => (
                        <a key={label} href={href}>
                          {label}
                        </a>
                      ))
                    ) : (
                      <>
                        <a href="/scraper">
                          <span className="menu-icon">◉</span>
                          <div>
                            <strong>Grid Scraper</strong>
                            <p>Area-wide Google Maps lead capture.</p>
                          </div>
                        </a>
                        <a href="/leads">
                          <span className="menu-icon family-icon">▦</span>
                          <div>
                            <strong>Leads Vault</strong>
                            <p>Website auditor &amp; MongoDB CRM.</p>
                          </div>
                        </a>
                      </>
                    )}
                  </div>
                </div>
              ))}
              <a href="/analytics">Analytics</a>
            </div>
            <div className="nav-actions">
              <a className="small light" href="/dashboard">
                Log In
              </a>
              <button
                className="small dark"
                onClick={() => {
                  setMenu(null);
                  setModal("platform");
                }}
              >
                Get Started
              </button>
            </div>
          </nav>
        </header>
        <section id="join">
          <Artwork />
          <div className="hero-copy">
            <h1>
              <span>Your</span> <span>favorite</span>
              <br />
              <span>lead</span> <span>engine.</span>
            </h1>
            <p>
              Discover local businesses across Chennai with Nizhal.
              <br />
              Scraping, auditing, and outreach has never been so simple.
            </p>
            <div className="hero-actions">
              <a
                className="pill dark"
                href="/dashboard"
                dangerouslySetInnerHTML={{ __html: primaryButtonHtml }}
              />
              <button
                className="pill light"
                onClick={() => setModal("video")}
                dangerouslySetInnerHTML={{ __html: art.buttons[1] }}
              />
            </div>
          </div>
        </section>
      </div>
      {modal && (
        <div className={"overlay " + modal} onClick={() => setModal(null)}>
          <div
            className={modal === "platform" ? "platform-dialog" : "video-dialog"}
            role="dialog"
            aria-modal="true"
            aria-label={modal === "platform" ? "Choose Workspace" : "Nizhal overview video"}
            onClick={(e) => e.stopPropagation()}
          >
            {modal === "platform" ? (
              <>
                <div className="modal-title">
                  Choose Workspace
                  <button aria-label="Close overlay" onClick={() => setModal(null)}>
                    ×
                  </button>
                </div>
                <div dangerouslySetInnerHTML={{ __html: platformModalHtml }} />
              </>
            ) : (
              <>
                <video
                  src="https://assets.21st.dev/42nd/studio/97d0af6f0e8427b0b6429d3f77c431150aa266e7c35b90cd4035c6f004251a46/assets/promo-wallet.mp4"
                  autoPlay
                  playsInline
                  controls
                />
                <button className="video-close" aria-label="Close video" onClick={() => setModal(null)}>
                  ×
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
