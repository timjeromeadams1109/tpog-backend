"use client";
import { useEffect, useState } from "react";
import { useSession, signOut } from "next-auth/react";

interface Content { scope: string; key: string; value: string; }

export default function Admin() {
  const { data: session } = useSession();
  const [rows, setRows] = useState<Content[]>([]);
  const [scope, setScope] = useState("");
  const [editing, setEditing] = useState<Content | null>(null);
  const [msg, setMsg] = useState("");

  useEffect(() => { load(); }, [scope]);

  async function load() {
    try {
      const res = await fetch(`/api/content?scope=${scope}`);
      const data = await res.json();
      setRows(data);
    } catch (e) {
      setMsg("Error loading");
    }
  }

  async function save() {
    if (!editing) return;
    try {
      const res = await fetch("/api/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      if (res.ok) {
        setMsg("✓ Saved");
        await load();
        setEditing(null);
      }
    } catch (e) {
      setMsg("Error saving");
    }
  }

  return (
    <div style={{ padding: "20px", maxWidth: "1200px", margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "20px" }}>
        <h1>Admin - TPOG Content</h1>
        <button onClick={() => signOut()}>Sign Out</button>
      </div>

      {msg && <div style={{ padding: "10px", margin: "10px 0", backgroundColor: "#efe", borderRadius: "4px" }}>{msg}</div>}

      <select value={scope} onChange={(e) => setScope(e.target.value)} style={{ padding: "8px", marginBottom: "16px" }}>
        <option value="">All scopes</option>
        {["home", "chat", "community", "events", "give", "global"].map(s => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>

      <table style={{ width: "100%", borderCollapse: "collapse", border: "1px solid #ddd" }}>
        <thead>
          <tr style={{ backgroundColor: "#f5f5f5" }}>
            <th style={{ padding: "12px", textAlign: "left" }}>Scope</th>
            <th style={{ padding: "12px", textAlign: "left" }}>Key</th>
            <th style={{ padding: "12px", textAlign: "left" }}>Value</th>
            <th style={{ padding: "12px", textAlign: "left" }}>Action</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(r => (
            <tr key={`${r.scope}-${r.key}`} style={{ borderBottom: "1px solid #eee" }}>
              <td style={{ padding: "12px" }}>{r.scope}</td>
              <td style={{ padding: "12px" }}>{r.key}</td>
              <td style={{ padding: "12px" }}>{r.value}</td>
              <td style={{ padding: "12px" }}>
                <button onClick={() => setEditing(r)} style={{ padding: "4px 8px", background: "#2741E8", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}>
                  Edit
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {editing && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ background: "white", padding: "24px", borderRadius: "8px", maxWidth: "500px" }}>
            <h3>Edit {editing.key}</h3>
            <textarea
              value={editing.value}
              onChange={(e) => setEditing({ ...editing, value: e.target.value })}
              style={{ width: "100%", minHeight: "100px", padding: "8px", marginTop: "12px", marginBottom: "12px", borderRadius: "4px", border: "1px solid #ddd" }}
            />
            <div style={{ display: "flex", gap: "8px" }}>
              <button onClick={() => setEditing(null)} style={{ flex: 1, padding: "8px", background: "#ccc", border: "none", borderRadius: "4px", cursor: "pointer" }}>Cancel</button>
              <button onClick={save} style={{ flex: 1, padding: "8px", background: "#2741E8", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}>Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
