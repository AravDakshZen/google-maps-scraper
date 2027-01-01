import fs from "fs";
import path from "path";
import { parse } from "csv-parse/sync";
import { classifyWebsiteStatic, computeLeadScore } from "./audit";
import { getDb } from "./mongodb";
import { analyzePhone } from "./phone";
import { Lead } from "./types";

function parseJsonArrayStrings(raw?: string): string[] {
  const val = (raw || "").trim();
  if (!val) return [];
  if (val.startsWith("[")) {
    try {
      const arr = JSON.parse(val);
      if (Array.isArray(arr)) {
        return arr.map((x) => String(x).trim()).filter(Boolean);
      }
    } catch {
      // fall through
    }
  }
  return val
    .split(/[,\n;|]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function extractArea(address: string): string {
  const lower = address.toLowerCase();
  if (lower.includes("ambattur industrial estate")) return "Ambattur Industrial Estate";
  if (lower.includes("sidco")) return "SIDCO Industrial Estate";
  if (lower.includes("athipet")) return "Athipet, Ambattur";
  if (lower.includes("mogappair")) return "Mogappair";
  if (lower.includes("padi")) return "Padi";
  if (lower.includes("korattur")) return "Korattur";
  if (lower.includes("ambattur")) return "Ambattur";
  const parts = address.split(",").map((p) => p.trim()).filter(Boolean);
  return parts.length >= 2 ? parts.slice(-3, -1).join(", ") : address;
}

export function buildDedupKey(row: Record<string, string>): string {
  const placeId = (row.place_id || "").trim();
  if (placeId) return `place:${placeId}`;
  const cid = (row.cid || "").trim();
  if (cid) return `cid:${cid}`;
  const title = (row.title || "").trim().toLowerCase();
  const address = (row.address || "").trim().toLowerCase();
  return `ta:${title}|${address}`;
}

export interface ImportResult {
  totalRows: number;
  inserted: number;
  updated: number;
  skipped: number;
}

export async function importCsvFileToMongo(
  filePath: string,
  options?: { sourceJobId?: string }
): Promise<ImportResult> {
  if (!fs.existsSync(filePath)) {
    throw new Error(`CSV file not found: ${filePath}`);
  }

  const content = fs.readFileSync(filePath, "utf-8").replace(/^\uFEFF/, "");
  const records = parse(content, {
    columns: true,
    skip_empty_lines: true,
    relax_column_count: true,
    trim: true,
  }) as Record<string, string>[];

  const db = await getDb();
  const leadsCol = db.collection<Lead>("leads");
  const now = new Date().toISOString();

  const ops = [];
  let skipped = 0;

  for (const row of records) {
    const title = (row.title || "").trim();
    if (!title) {
      skipped++;
      continue;
    }

    const dedupKey = buildDedupKey(row);
    const phoneInfo = analyzePhone(row.phone);
    const website = (row.website || "").trim();
    const websiteStatus = classifyWebsiteStatic(website);
    const reviewCount = parseInt(row.review_count || "0", 10) || 0;
    const reviewRating = parseFloat(row.review_rating || "0") || 0;
    const lat = parseFloat(row.latitude || "");
    const lon = parseFloat(row.longitude || "");
    const category = (row.category || "").trim();
    const address = (row.address || "").trim();

    const score = computeLeadScore({
      websiteStatus,
      hasPhone: Boolean(phoneInfo.normalized),
      isMobile: phoneInfo.isMobile,
      reviewCount,
      reviewRating,
      category,
    });

    const emails = parseJsonArrayStrings(row.emails);
    const socialLinks = parseJsonArrayStrings(row.social_links);

    ops.push({
      updateOne: {
        filter: { dedupKey },
        update: {
          $set: {
            placeId: (row.place_id || "").trim(),
            cid: (row.cid || "").trim(),
            title,
            category,
            address,
            area: extractArea(address),
            phone: (row.phone || "").trim(),
            normalizedPhone: phoneInfo.normalized,
            isMobile: phoneInfo.isMobile,
            whatsappReady: phoneInfo.whatsappReady,
            website,
            emails,
            socialLinks,
            reviewCount,
            reviewRating,
            latitude: Number.isFinite(lat) ? lat : null,
            longitude: Number.isFinite(lon) ? lon : null,
            link: (row.link || "").trim(),
            openHours: (row.open_hours || "").trim(),
            thumbnail: (row.thumbnail || "").trim(),
            descriptions: (row.descriptions || "").trim(),
            sourceFile: path.basename(filePath),
            ...(options?.sourceJobId ? { sourceJobId: options.sourceJobId } : {}),
            updatedAt: now,
          },
          $setOnInsert: {
            dedupKey,
            websiteStatus,
            score,
            stage: "scraped" as const,
            dealValue: 15000,
            assignedTo: "",
            tags: websiteStatus === "none" ? ["no-website"] : [],
            notes: "",
            dnd: false,
            createdAt: now,
          },
        },
        upsert: true,
      },
    });
  }

  if (ops.length === 0) {
    return { totalRows: records.length, inserted: 0, updated: 0, skipped };
  }

  let inserted = 0;
  let updated = 0;
  const chunkSize = 500;
  for (let i = 0; i < ops.length; i += chunkSize) {
    const res = await leadsCol.bulkWrite(ops.slice(i, i + chunkSize), {
      ordered: false,
    });
    inserted += res.upsertedCount;
    updated += res.modifiedCount;
  }

  return { totalRows: records.length, inserted, updated, skipped };
}

export async function ensureAmbatturSeeded(): Promise<void> {
  const db = await getDb();
  const count = await db.collection("leads").estimatedDocumentCount();
  if (count > 0) return;

  const outputDir = path.resolve(
    process.cwd(),
    process.env.SCRAPER_OUTPUT_DIR || "../gmaps-output"
  );
  const ambatturCsv = path.join(outputDir, "ambattur-all-businesses.csv");
  if (fs.existsSync(ambatturCsv)) {
    await importCsvFileToMongo(ambatturCsv, { sourceJobId: "initial-ambattur" });
  }
}
