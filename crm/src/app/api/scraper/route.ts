import { spawn, ChildProcess } from "child_process";
import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { serializeDocs, toObjectId } from "@/lib/api-helpers";
import { importCsvFileToMongo } from "@/lib/csv-import";
import { getDb } from "@/lib/mongodb";
import { ScrapeJobRecord } from "@/lib/types";

export const dynamic = "force-dynamic";

declare global {
  // eslint-disable-next-line no-var
  var _runningScrapers: Map<string, ChildProcess> | undefined;
}

function getProcessMap(): Map<string, ChildProcess> {
  if (!globalThis._runningScrapers) {
    globalThis._runningScrapers = new Map();
  }
  return globalThis._runningScrapers;
}

function countCsvRows(filePath: string): number {
  if (!fs.existsSync(filePath)) return 0;
  try {
    const content = fs.readFileSync(filePath, "utf-8");
    const lines = content.split(/\r?\n/).filter((l) => l.trim().length > 0);
    return Math.max(0, lines.length - 1);
  } catch {
    return 0;
  }
}

export async function GET() {
  try {
    const db = await getDb();
    const outputDir = path.resolve(
      process.cwd(),
      process.env.SCRAPER_OUTPUT_DIR || "../gmaps-output"
    );

    const jobs = await db
      .collection<ScrapeJobRecord>("scrape_jobs")
      .find({})
      .sort({ createdAt: -1 })
      .limit(30)
      .toArray();

    // Update live row counts for running jobs
    for (const j of jobs) {
      if (j.status === "running" && j.outputFile) {
        const fp = path.join(outputDir, j.outputFile);
        j.rowsScraped = countCsvRows(fp);
      }
    }

    let csvFiles: Array<{ name: string; rows: number; sizeKb: number }> = [];
    if (fs.existsSync(outputDir)) {
      csvFiles = fs
        .readdirSync(outputDir)
        .filter((f) => f.endsWith(".csv"))
        .map((name) => {
          const full = path.join(outputDir, name);
          const st = fs.statSync(full);
          return {
            name,
            rows: countCsvRows(full),
            sizeKb: Math.round(st.size / 1024),
          };
        });
    }

    // Check Go webrunner health & jobs
    const scraperApiUrl = process.env.SCRAPER_API_URL || "http://localhost:8080";
    let webrunnerOnline = false;
    let webrunnerJobs: unknown[] = [];
    try {
      const r = await fetch(`${scraperApiUrl}/api/v1/jobs`, {
        signal: AbortSignal.timeout(1500),
      });
      if (r.ok) {
        webrunnerOnline = true;
        const data = await r.json();
        webrunnerJobs = Array.isArray(data) ? data : [];
      }
    } catch {
      webrunnerOnline = false;
    }

    return NextResponse.json({
      jobs: serializeDocs(jobs),
      csvFiles,
      webrunnerOnline,
      webrunnerJobs,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load scraper status" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = (body.name || `Grid Scrape ${new Date().toLocaleTimeString()}`).trim();
    const bbox = (body.bbox || "13.0830,80.1500,13.1130,80.1800").trim();
    const cellKm = Number(body.cellKm) || 1.0;
    const depth = Number(body.depth) || 4;
    const concurrency = Math.min(6, Math.max(1, Number(body.concurrency) || 4));
    const zoom = Number(body.zoom) || 16;
    const keywords: string[] = Array.isArray(body.keywords)
      ? body.keywords.map((k: unknown) => String(k).trim()).filter(Boolean)
      : String(body.keywords || "")
          .split(/\r?\n/)
          .map((k) => k.trim())
          .filter(Boolean);

    if (keywords.length === 0) {
      return NextResponse.json({ error: "At least one keyword is required" }, { status: 400 });
    }

    const binPath = path.resolve(
      process.cwd(),
      process.env.SCRAPER_BIN_PATH || "../bin/google-maps-scraper.exe"
    );
    if (!fs.existsSync(binPath)) {
      return NextResponse.json(
        { error: `Scraper executable not found at ${binPath}` },
        { status: 400 }
      );
    }

    const outputDir = path.resolve(
      process.cwd(),
      process.env.SCRAPER_OUTPUT_DIR || "../gmaps-output"
    );
    fs.mkdirSync(outputDir, { recursive: true });

    const stamp = Date.now();
    const queryFile = path.join(outputDir, `job-${stamp}-queries.txt`);
    const outputFileName = `job-${stamp}.csv`;
    const outputFile = path.join(outputDir, outputFileName);
    fs.writeFileSync(queryFile, keywords.join("\n"), "utf-8");

    const db = await getDb();
    const record: ScrapeJobRecord = {
      name,
      mode: "grid",
      bbox,
      cellKm,
      keywords,
      depth,
      concurrency,
      status: "running",
      outputFile: outputFileName,
      rowsScraped: 0,
      importedCount: 0,
      createdAt: new Date().toISOString(),
    };

    const insertRes = await db.collection("scrape_jobs").insertOne(record as never);
    const jobId = String(insertRes.insertedId);

    const args = [
      "-fast-mode",
      "-input",
      queryFile,
      "-results",
      outputFile,
      "-grid-bbox",
      bbox,
      "-grid-cell",
      String(cellKm),
      "-grid-strict",
      "-zoom",
      String(zoom),
      "-depth",
      String(depth),
      "-c",
      String(concurrency),
      "-exit-on-inactivity",
      "20s",
    ];

    const child = spawn(binPath, args, {
      cwd: path.dirname(outputDir),
      windowsHide: true,
    });

    getProcessMap().set(jobId, child);
    await db
      .collection("scrape_jobs")
      .updateOne({ _id: insertRes.insertedId }, { $set: { pid: child.pid } });

    let stderrBuf = "";
    child.stderr?.on("data", (d) => {
      stderrBuf = (stderrBuf + String(d)).slice(-1500);
    });

    child.on("close", async (code) => {
      getProcessMap().delete(jobId);
      const rowsScraped = countCsvRows(outputFile);
      let importedCount = 0;
      let errMsg = "";
      try {
        if (fs.existsSync(outputFile) && rowsScraped > 0) {
          const imp = await importCsvFileToMongo(outputFile, { sourceJobId: jobId });
          importedCount = imp.inserted;
        }
      } catch (e) {
        errMsg = e instanceof Error ? e.message : "Auto-import failed";
      }

      const finalStatus =
        code === 0 ? "completed" : rowsScraped > 0 ? "completed" : "failed";
      await db.collection("scrape_jobs").updateOne(
        { _id: insertRes.insertedId },
        {
          $set: {
            status: finalStatus,
            rowsScraped,
            importedCount,
            error: code !== 0 ? stderrBuf || errMsg || `Exited with code ${code}` : errMsg,
            finishedAt: new Date().toISOString(),
          },
        }
      );
    });

    return NextResponse.json({ _id: jobId, ...record, pid: child.pid }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to launch scraper" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const jobId = req.nextUrl.searchParams.get("id") || "";
  const oid = toObjectId(jobId);
  if (!oid) {
    return NextResponse.json({ error: "Invalid job ID" }, { status: 400 });
  }

  const proc = getProcessMap().get(jobId);
  if (proc) {
    proc.kill();
    getProcessMap().delete(jobId);
  }

  const db = await getDb();
  const job = await db.collection<ScrapeJobRecord>("scrape_jobs").findOne({ _id: oid as never });
  if (job?.outputFile) {
    const outputDir = path.resolve(
      process.cwd(),
      process.env.SCRAPER_OUTPUT_DIR || "../gmaps-output"
    );
    const fp = path.join(outputDir, job.outputFile);
    const rowsScraped = countCsvRows(fp);
    let importedCount = 0;
    if (rowsScraped > 0) {
      const imp = await importCsvFileToMongo(fp, { sourceJobId: jobId }).catch(() => ({
        inserted: 0,
      }));
      importedCount = imp.inserted;
    }
    await db.collection("scrape_jobs").updateOne(
      { _id: oid as never },
      {
        $set: {
          status: "stopped",
          rowsScraped,
          importedCount,
          finishedAt: new Date().toISOString(),
        },
      }
    );
  }

  return NextResponse.json({ stopped: true });
}
