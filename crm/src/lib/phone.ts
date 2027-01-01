export interface PhoneInfo {
  raw: string;
  normalized: string;
  digitsOnly: string;
  isMobile: boolean;
  whatsappReady: boolean;
  whatsappUrl: string;
  telUrl: string;
}

export function analyzePhone(rawPhone?: string | null): PhoneInfo {
  const raw = (rawPhone || "").trim();
  if (!raw) {
    return {
      raw: "",
      normalized: "",
      digitsOnly: "",
      isMobile: false,
      whatsappReady: false,
      whatsappUrl: "",
      telUrl: "",
    };
  }

  let digits = raw.replace(/[^\d+]/g, "");
  // Strip leading + for normalization checks
  const plainDigits = digits.replace(/\D/g, "");

  let normalized = "";
  let isMobile = false;

  if (plainDigits.length === 10 && /^[6-9]/.test(plainDigits)) {
    normalized = `+91${plainDigits}`;
    isMobile = true;
  } else if (plainDigits.length === 11 && plainDigits.startsWith("0")) {
    const rest = plainDigits.slice(1);
    if (/^[6-9]/.test(rest)) {
      normalized = `+91${rest}`;
      isMobile = true;
    } else {
      normalized = `+91${rest}`;
      isMobile = false;
    }
  } else if (plainDigits.length === 12 && plainDigits.startsWith("91")) {
    const rest = plainDigits.slice(2);
    normalized = `+${plainDigits}`;
    isMobile = /^[6-9]/.test(rest);
  } else if (digits.startsWith("+") && plainDigits.length >= 8) {
    normalized = `+${plainDigits}`;
    isMobile = plainDigits.length >= 10;
  } else if (plainDigits.length >= 8) {
    normalized = `+91${plainDigits}`;
    isMobile = false;
  }

  const waDigits = normalized.replace(/\D/g, "");
  return {
    raw,
    normalized,
    digitsOnly: waDigits,
    isMobile,
    whatsappReady: isMobile && waDigits.length >= 10,
    whatsappUrl: isMobile && waDigits ? `https://wa.me/${waDigits}` : "",
    telUrl: normalized ? `tel:${normalized}` : "",
  };
}

export function buildWhatsAppLink(phone: string, text: string): string {
  const info = analyzePhone(phone);
  if (!info.digitsOnly) return "";
  return `https://wa.me/${info.digitsOnly}?text=${encodeURIComponent(text)}`;
}
