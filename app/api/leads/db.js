import { createClient } from "@supabase/supabase-js";
export const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);
export const reply = ({ data, error }, status = 200) =>
  error ? Response.json({ error: error.message }, { status: 500 }) : Response.json(data, { status });