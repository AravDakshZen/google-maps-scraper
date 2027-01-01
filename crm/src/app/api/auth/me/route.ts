import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getSessionUser();
  const db = await getDb();
  const userCount = await db.collection("users").countDocuments({});
  return NextResponse.json({
    authenticated: Boolean(session),
    user: session
      ? {
          id: session.userId,
          email: session.email,
          name: session.name,
          role: session.role,
        }
      : null,
    hasRegisteredUsers: userCount > 0,
  });
}
