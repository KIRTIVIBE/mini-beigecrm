import { db, reply } from "../db";

export async function PATCH(req, { params }) {
  const { id } = await params;
  const { name, company, status } = await req.json();
  if (!name?.trim()) return Response.json({ error: "Name is required" }, { status: 400 });
  return reply(await db.from("leads").update({ name: name.trim(), company, status }).eq("id", id).select().single());
}

export async function DELETE(req, { params }) {
  const { id } = await params;
  const { error } = await db.from("leads").delete().eq("id", id);
  return error ? Response.json({ error: error.message }, { status: 500 }) : new Response(null, { status: 204 });
}