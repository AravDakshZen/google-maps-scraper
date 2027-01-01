import dns from "dns/promises";
import net from "net";

const EMAIL_RE = /(?<![\w.+-])([A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,})(?![\w.-])/gi;
const BLOCKED_SUFFIXES = [".png", ".jpg", ".jpeg", ".gif", ".svg", ".webp", ".example"];
const CONTACT_HINTS = ["contact", "about", "team", "company", "support"];

export function emailFormatValid(email: string): boolean {
  const clean = email.trim().toLowerCase();
  if (!clean || clean.length > 254) return false;
  if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(clean)) return false;
  const [local, domain] = clean.split("@");
  if (!local || !domain || local.length > 64) return false;
  if (domain.startsWith("-") || domain.endsWith("-")) return false;
  return !BLOCKED_SUFFIXES.some((s) => domain.endsWith(s));
}

export async function mxRecordValid(email: string): Promise<boolean> {
  if (!emailFormatValid(email)) return false;
  const domain = email.split("@")[1].toLowerCase();
  try {
    const records = await Promise.race([
      dns.resolveMx(domain),
      new Promise<never>((_, rej) => setTimeout(() => rej(new Error("DNS timeout")), 4000)),
    ]);
    return Array.isArray(records) && records.some((r) => Boolean(r.exchange));
  } catch {
    return false;
  }
}

function isPrivateIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const parts = ip.split(".").map(Number);
    if (parts[0] === 10 || parts[0] === 127 || parts[0] === 0) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;
  }
  if (net.isIPv6(ip)) {
    if (ip === "::1" || ip.startsWith("fe80:") || ip.startsWith("fc") || ip.startsWith("fd")) {
      return true;
    }
  }
  return false;
}

export async function safePublicUrl(rawUrl: string): Promise<string | null> {
  let text = (rawUrl || "").trim();
  if (!text) return null;
  if (!/^https?:\/\//i.test(text)) text = `https://${text}`;
  try {
    const u = new URL(text);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    const host = u.hostname.toLowerCase();
    if (!host || host === "localhost" || host.endsWith(".local")) return null;
    if (net.isIP(host) && isPrivateIp(host)) return null;
    const addrs = await dns.lookup(host, { all: true });
    if (!addrs.length || addrs.some((a) => isPrivateIp(a.address))) return null;
    return u.toString();
  } catch {
    return null;
  }
}

export async function crawlWebsiteEmails(rawUrl: string): Promise<{
  emails: string[];
  mxVerified: boolean;
}> {
  const safeUrl = await safePublicUrl(rawUrl);
  if (!safeUrl) return { emails: [], mxVerified: false };

  const found = new Set<string>();
  const pagesToCheck = [safeUrl];

  try {
    const resp = await fetch(safeUrl, {
      signal: AbortSignal.timeout(5000),
      headers: { "User-Agent": "NizhalBot/1.0 (+https://nizhalstudio.in)" },
    });
    if (resp.ok) {
      const html = await resp.text();
      for (const m of html.match(EMAIL_RE) || []) {
        if (emailFormatValid(m)) found.add(m.toLowerCase());
      }

      // Discover up to 2 /contact or /about subpages on same origin
      const base = new URL(safeUrl);
      const hrefMatches = Array.from(html.matchAll(/href=["']([^"']+)["']/gi)).map((m) => m[1]);
      for (const href of hrefMatches) {
        if (pagesToCheck.length >= 3) break;
        if (CONTACT_HINTS.some((h) => href.toLowerCase().includes(h))) {
          try {
            const nextUrl = new URL(href, base);
            if (nextUrl.origin === base.origin && !pagesToCheck.includes(nextUrl.toString())) {
              pagesToCheck.push(nextUrl.toString());
            }
          } catch {
            // ignore bad href
          }
        }
      }
    }

    for (let i = 1; i < pagesToCheck.length; i++) {
      const subResp = await fetch(pagesToCheck[i], {
        signal: AbortSignal.timeout(4000),
        headers: { "User-Agent": "NizhalBot/1.0" },
      }).catch(() => null);
      if (subResp && subResp.ok) {
        const subHtml = await subResp.text();
        for (const m of subHtml.match(EMAIL_RE) || []) {
          if (emailFormatValid(m)) found.add(m.toLowerCase());
        }
      }
    }
  } catch {
    // ignore fetch failures
  }

  const emails = Array.from(found).slice(0, 6);
  const mxVerified = emails.length > 0 ? await mxRecordValid(emails[0]) : false;
  return { emails, mxVerified };
}
