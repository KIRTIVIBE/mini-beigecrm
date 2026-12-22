"use client";
import { useEffect, useRef, useState } from "react";
import "./leads.css";

// Assumed routes: GET/POST /api/leads, PATCH/DELETE /api/leads/:id. Check the starter README.
const URL = "/api/leads";
const STATUSES = ["New", "Contacted", "Won"];
// Five fictional leads: seed these into the TEST database.
export const SEED = [
  { name: "Asha Rao", company: "Nimbus Foods", status: "New" },
  { name: "Dev Malhotra", company: "Cedar Labs", status: "Contacted" },
  { name: "Vikram Sethi", company: "BluePeak Logistics", status: "Won" },
  { name: "Meera Nair", company: "Lotus Interiors", status: "New" },
  { name: "Kabir Anand", company: "Northstar Energy", status: "Contacted" },
];

async function request(url, method = "GET", body) {
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  if (!res.ok) throw new Error("Request failed");
  return res.status === 204 ? null : res.json();
}

const StatusBadge = ({ status }) => <span className={`badge ${status}`}>{status}</span>;

function LeadRow({ lead, onEdit, onDelete }) {
  return (
    <li className="lead">
      <small>{lead.id}</small>
      <b>{lead.name}</b>
      <span>{lead.company}</span>
      <StatusBadge status={lead.status} />
      <button onClick={() => onEdit(lead)}>Edit</button>
      <button onClick={() => onDelete(lead)}>Delete</button>
    </li>
  );
}

function LeadForm({ lead, onSaved, onCancel }) {
  const [values, setValues] = useState(lead ?? { name: "", company: "", status: "New" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const pending = useRef(false); // blocks a second submit before React re-renders
  const set = (key) => (e) => setValues({ ...values, [key]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    if (pending.current) return;
    const name = values.name.trim();
    if (!name) return setError("Name is required");
    pending.current = true;
    setSaving(true);
    setError("");
    try {
      const body = { name, company: values.company.trim(), status: values.status };
      await request(lead ? `${URL}/${lead.id}` : URL, lead ? "PATCH" : "POST", body);
      onSaved();
    } catch {
      setError("Couldn’t save. Your details are still here.");
    } finally {
      pending.current = false;
      setSaving(false);
    }
  }

  return (
    <form className="form" onSubmit={submit} noValidate>
      <h2>{lead ? "Edit lead" : "Add lead"}</h2>
      {error && <p className="error" role="alert">{error}</p>}
      <label>Name<input value={values.name} onChange={set("name")} /></label>
      <label>Company<input value={values.company} onChange={set("company")} /></label>
      <label>Status
        <select value={values.status} onChange={set("status")}>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
      <button disabled={saving}>{saving ? "Saving…" : "Save lead"}</button>
      <button type="button" disabled={saving} onClick={onCancel}>Cancel</button>
    </form>
  );
}

export default function Leads() {
  const [leads, setLeads] = useState([]);
  const [state, setState] = useState("loading");
  const [filter, setFilter] = useState("All");
  const [editing, setEditing] = useState(undefined); // undefined: closed, null: new
  const [message, setMessage] = useState("");

  async function load() {
    setState("loading");
    try {
      setLeads(await request(URL)); // expects an array
      setState("ready");
    } catch {
      setState("error");
    }
  }
  useEffect(() => { load(); }, []);

  async function remove(lead) {
    if (!window.confirm(`Delete ${lead.name}, ${lead.company} (ID ${lead.id})?`)) return;
    setMessage("");
    try {
      await request(`${URL}/${lead.id}`, "DELETE");
      setLeads((list) => list.filter((l) => l.id !== lead.id));
    } catch {
      setMessage("Couldn’t delete. Try again.");
    }
  }

  if (state === "loading") return <p>Loading leads…</p>;
  if (state === "error") return <p role="alert">Couldn’t load leads. <button onClick={load}>Retry</button></p>;

  const shown = leads.filter((l) => filter === "All" || l.status === filter);
  const noMatch = leads.length > 0 && shown.length === 0;

  return (
    <main className="page">
      <h1>My leads</h1>
      {!noMatch && editing === undefined && <button onClick={() => setEditing(null)}>Add lead</button>}
      {editing !== undefined && (
        <LeadForm key={editing?.id ?? "new"} lead={editing} onCancel={() => setEditing(undefined)}
          onSaved={() => { setEditing(undefined); load(); }} />
      )}
      <nav>
        {["All", ...STATUSES].map((s) => (
          <button key={s} aria-pressed={filter === s} onClick={() => setFilter(s)}>{s}</button>
        ))}
      </nav>
      {message && <p role="alert">{message}</p>}
      {leads.length === 0 && <p>No leads yet.</p>}
      {noMatch && <p>No {filter} leads. <button onClick={() => setFilter("All")}>Clear filter</button></p>}
      <ul>{shown.map((l) => <LeadRow key={l.id} lead={l} onEdit={setEditing} onDelete={remove} />)}</ul>
    </main>
  );
}
