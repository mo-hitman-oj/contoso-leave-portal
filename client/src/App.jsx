import { useEffect, useState } from "react";
import { Routes, Route, Link, Navigate } from "react-router-dom";
import { me } from "./api";
import Login from "./pages/Login.jsx";
import MyLeave from "./pages/MyLeave.jsx";
import NewRequest from "./pages/NewRequest.jsx";
import Approvals from "./pages/Approvals.jsx";

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    me()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading…</p>;
  if (!user) return <Login onLogin={() => me().then(setUser)} />;

  return (
    <div className="shell">
      <nav>
        <strong>Contoso Leave</strong>
        <Link to="/">My leave</Link>
        <Link to="/new">New request</Link>
        {user.role !== "employee" && <Link to="/approvals">Approvals</Link>}
        <span className="who">{user.full_name}</span>
      </nav>
      <Routes>
        <Route path="/" element={<MyLeave user={user} />} />
        <Route path="/new" element={<NewRequest user={user} />} />
        <Route path="/approvals" element={<Approvals />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </div>
  );
}
