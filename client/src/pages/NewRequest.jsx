import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createRequest, myRequests } from "../api";
import { workingDaysBetween, remainingAnnual } from "../utils/balance";

export default function NewRequest({ user }) {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [form, setForm] = useState({ type: "annual", startDate: "", endDate: "", reason: "" });
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    myRequests().then(setHistory);
  }, []);

  const days = form.startDate && form.endDate ? workingDaysBetween(form.startDate, form.endDate) : 0;
  const remaining = remainingAnnual(user.annual_entitlement, history) - (form.type === "annual" ? days : 0);

  async function submit(e) {
    e.preventDefault();
    const data = new FormData();
    Object.entries(form).forEach(([k, v]) => data.append(k, v));
    data.append("days", days);
    data.append("remainingBalance", remaining);
    if (file) data.append("attachment", file);
    try {
      await createRequest(data);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.error || "Could not submit");
    }
  }

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <form onSubmit={submit}>
      <h2>New leave request</h2>
      <select value={form.type} onChange={set("type")}>
        <option value="annual">Annual</option>
        <option value="sick">Sick</option>
        <option value="compassionate">Compassionate</option>
        <option value="unpaid">Unpaid</option>
      </select>
      <input type="date" value={form.startDate} onChange={set("startDate")} />
      <input type="date" value={form.endDate} onChange={set("endDate")} />
      <textarea placeholder="Reason" value={form.reason} onChange={set("reason")} />
      <input type="file" onChange={(e) => setFile(e.target.files[0])} />
      <p>{days} working day(s) · {remaining} annual days left after this request</p>
      {error && <p className="error">{error}</p>}
      <button type="submit">Submit</button>
    </form>
  );
}
