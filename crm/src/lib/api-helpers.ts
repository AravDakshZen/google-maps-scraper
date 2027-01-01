import { ObjectId } from "mongodb";
import { getDb } from "./mongodb";
import { Activity } from "./types";

export function toObjectId(id: string): ObjectId | null {
  try {
    return ObjectId.isValid(id) ? new ObjectId(id) : null;
  } catch {
    return null;
  }
}

export function serializeDoc<T extends { _id?: unknown }>(
  doc: T | null
): (Omit<T, "_id"> & { _id: string }) | null {
  if (!doc) return null;
  return {
    ...doc,
    _id: String(doc._id),
  };
}

export function serializeDocs<T extends { _id?: unknown }>(
  docs: T[]
): Array<Omit<T, "_id"> & { _id: string }> {
  return docs.map((d) => ({
    ...d,
    _id: String(d._id),
  }));
}

export async function logActivity(entry: Omit<Activity, "_id" | "createdAt">): Promise<void> {
  try {
    const db = await getDb();
    await db.collection("activities").insertOne({
      ...entry,
      createdAt: new Date().toISOString(),
    });
  } catch {
    // non-fatal
  }
}

export function escapeCsvCell(val: unknown): string {
  const s = val == null ? "" : String(val);
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}
