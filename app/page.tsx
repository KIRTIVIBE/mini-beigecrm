"use client";
import { useState } from "react";
import "./leads.css";

const START = [
  { id: 1, name: "Asha Rao", company: "Nimbus Foods", status: "New" },
  { id: 2, name: "Dev Malhotra", company: "Cedar Labs", status: "Contacted" },
  { id: 3, name: "Vikram Sethi", company: "BluePeak Logistics", status: "Won" },
  { id: 4, name: "Meera Nair", company: "Lotus Interiors", status: "New" },
  { id: 5, name: "Kabir Anand", company: "Northstar Energy", status: "Contacted" },
];

function LeadRow({ lead }) {
  return (
    <li className="lead">
      <small>{lead.id}</small><b>{lead.name}</b><span>{lead.company}</span>
      <span className={`badge ${lead.status}`}>{lead.status}</span>
    </li>
  );
}

export default function Page() {
  const [leads, setLeads] = useState(START);
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [filter, setFilter] = useState("All");
  const [error, setError] = useState("");

  function add(e) {
    e.preventDefault();
    if (!name.trim()) return setError("Name is required");
    setLeads([...leads, { id: Date.now(), name: name.trim(), company, status: "New" }]);
    setName(""); setCompany(""); setError("");
  }
  const shown = leads.filter((l) => filter === "All" || l.status === filter);

  return (
    <main className="page">
      <h1>My leads</h1>
      <form className="form" onSubmit={add}>
        <label>Name<input value={name} onChange={(e) => setName(e.target.value)} /></label>
        <label>Company<input value={company} onChange={(e) => setCompany(e.target.value)} /></label>
        {error && <p className="error">{error}</p>}
        <button>Add lead</button>
      </form>
      <nav>
        {["All", "New", "Contacted", "Won"].map((s) => (
          <button key={s} aria-pressed={filter === s} onClick={() => setFilter(s)}>{s}</button>
        ))}
      </nav>
      {shown.length === 0 && <p>No leads here.</p>}
      <ul>{shown.map((l) => <LeadRow key={l.id} lead={l} />)}</ul>
    </main>
  );
}