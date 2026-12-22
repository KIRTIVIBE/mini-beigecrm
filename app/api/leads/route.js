import { connection } from "next/server";
import { db, reply } from "./db";

export async function GET() {
  await connection(); // always read fresh data, not a saved copy
  return reply(await db.from("leads").select("*").order("id"));
}

export async function POST(req) {
  const { name, company, status } = await req.json();
  if (!name?.trim()) return Response.json({ error: "Name is required" }, { status: 400 });
  return reply(await db.from("leads").insert({ name: name.trim(), company, status }).select().single(), 201);
}