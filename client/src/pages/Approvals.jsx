import { useEffect, useState } from "react";
import { pendingForMe, decide } from "../api";

export default function Approvals() {
  const [rows, setRows] = useState([]);

  const load = () => pendingForMe().then(setRows);
  useEffect(() => {
    load();
  }, []);

  async function act(id, decision) {
    await decide(id, decision);
    load();
  }

  return (
    <section>
      <h2>Waiting for your approval</h2>
      {rows.length === 0 && <p>Nothing to approve.</p>}
      {rows.map((r) => (
        <div key={r.id} className="card">
          <p>
            <strong>{r.employee_name}</strong> · {r.type} · {r.days} day(s) from {r.start_date?.slice(0, 10)}
          </p>
          <p>{r.reason}</p>
          <button onClick={() => act(r.id, "approve")}>Approve</button>
          <button onClick={() => act(r.id, "reject")}>Reject</button>
        </div>
      ))}
    </section>
  );
}
