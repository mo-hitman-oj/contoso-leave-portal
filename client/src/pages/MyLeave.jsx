import { useEffect, useState } from "react";
import { myRequests } from "../api";
import { remainingAnnual } from "../utils/balance";

export default function MyLeave({ user }) {
  const [rows, setRows] = useState([]);

  useEffect(() => {
    myRequests().then(setRows);
  }, []);

  return (
    <section>
      <h2>My leave</h2>
      <p>
        Annual leave remaining: <strong>{remainingAnnual(user.annual_entitlement, rows)}</strong> days
      </p>
      <table>
        <thead>
          <tr><th>Type</th><th>From</th><th>To</th><th>Days</th><th>Status</th></tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td>{r.type}</td>
              <td>{r.start_date?.slice(0, 10)}</td>
              <td>{r.end_date?.slice(0, 10)}</td>
              <td>{r.days}</td>
              <td>{r.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
