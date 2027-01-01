import { NextRequest, NextResponse } from "next/server";
import { hashPassword, SESSION_COOKIE, signSessionToken } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const companyName = String(body.companyName || "Nizhal Web Studio").trim();

    if (!name || !email || !email.includes("@")) {
      return NextResponse.json({ error: "Valid name and email are required." }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters long." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const users = db.collection("users");
    await users.createIndex({ email: 1 }, { unique: true });

    const existing = await users.findOne({ email });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please log in." },
        { status: 409 }
      );
    }

    const now = new Date().toISOString();
    const isFirstUser = (await users.countDocuments({})) === 0;
    const role = isFirstUser ? "admin" : "sales";
    const passwordHash = hashPassword(password);

    const res = await users.insertOne({
      name,
      email,
      passwordHash,
      role,
      companyName,
      createdAt: now,
      lastLoginAt: now,
    });

    // Update global CRM workspace company name & email if provided
    await db.collection("settings").updateOne(
      { key: "global" },
      { $set: { companyName, companyEmail: email } },
      { upsert: true }
    );

    const userId = String(res.insertedId);
    const token = signSessionToken({ userId, email, name, role });

    const response = NextResponse.json(
      { user: { id: userId, email, name, role, companyName } },
      { status: 201 }
    );
    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Registration failed" },
      { status: 500 }
    );
  }
}
