import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../AuthContext";
import AuthShell from "../components/AuthShell";
import Field from "../components/Field";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api("/auth/login", { method: "POST", body: form, auth: false });
      login(data); // saves the JWT in localStorage
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to open your dashboard."
      footer={<>New here? <Link to="/register">Create an account</Link></>}
    >
      <form onSubmit={onSubmit} className="form" noValidate>
        <Field label="Email" type="email" name="email" autoComplete="email"
          placeholder="you@company.com" value={form.email} onChange={onChange} required />
        <Field label="Password" type="password" name="password" autoComplete="current-password"
          placeholder="Your password" value={form.password} onChange={onChange} required />
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn" disabled={loading || !form.email || !form.password}>
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </AuthShell>
  );
}
