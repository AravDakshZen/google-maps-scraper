import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { importCsvFileToMongo } from "@/lib/csv-import";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const outputDir = path.resolve(
      process.cwd(),
      process.env.SCRAPER_OUTPUT_DIR || "../gmaps-output"
    );

    // Import from Go webrunner job ID
    if (body.webrunnerJobId) {
      const scraperUrl = process.env.SCRAPER_API_URL || "http://localhost:8080";
      const res = await fetch(`${scraperUrl}/api/v1/jobs/${body.webrunnerJobId}/download`);
      if (!res.ok) {
        return NextResponse.json(
          { error: `Failed to download job ${body.webrunnerJobId} from scraper server` },
          { status: 400 }
        );
      }
      const csvText = await res.text();
      fs.mkdirSync(outputDir, { recursive: true });
      const tmpPath = path.join(outputDir, `webrunner-${body.webrunnerJobId}.csv`);
      fs.writeFileSync(tmpPath, csvText, "utf-8");
      const result = await importCsvFileToMongo(tmpPath, {
        sourceJobId: String(body.webrunnerJobId),
      });
      return NextResponse.json({ file: path.basename(tmpPath), ...result });
    }

    // Import raw CSV text uploaded from UI
    if (body.csvContent) {
      fs.mkdirSync(outputDir, { recursive: true });
      const fname = (body.fileName || `upload-${Date.now()}.csv`).replace(/[^a-zA-Z0-9._-]/g, "_");
      const dest = path.join(outputDir, fname);
      fs.writeFileSync(dest, String(body.csvContent), "utf-8");
      const result = await importCsvFileToMongo(dest, { sourceJobId: `upload:${fname}` });
      return NextResponse.json({ file: fname, ...result });
    }

    // Import local CSV file in gmaps-output
    const fileName = (body.fileName || "ambattur-all-businesses.csv").replace(/[/\\]/g, "");
    const targetPath = path.join(outputDir, fileName);
    const result = await importCsvFileToMongo(targetPath, { sourceJobId: fileName });
    return NextResponse.json({ file: fileName, ...result });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Import failed" },
      { status: 500 }
    );
  }
}
