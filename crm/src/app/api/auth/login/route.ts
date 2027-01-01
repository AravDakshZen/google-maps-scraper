import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, signSessionToken, verifyPassword } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
    }

    const db = await getDb();
    const users = db.collection("users");
    const user = await users.findOne<{
      _id: unknown;
      email: string;
      name: string;
      role: string;
      passwordHash: string;
      companyName?: string;
    }>({ email });

    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    await users.updateOne(
      { _id: user._id as never },
      { $set: { lastLoginAt: new Date().toISOString() } }
    );

    const userId = String(user._id);
    const token = signSessionToken({
      userId,
      email: user.email,
      name: user.name,
      role: user.role || "admin",
    });

    const response = NextResponse.json({
      user: {
        id: userId,
        email: user.email,
        name: user.name,
        role: user.role || "admin",
        companyName: user.companyName || "Nizhal Web Studio",
      },
    });
    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Login failed" },
      { status: 500 }
    );
  }
}
