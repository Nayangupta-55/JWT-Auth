import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../AuthContext";
import AuthShell from "../components/AuthShell";
import Field from "../components/Field";

export default function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    setError("");

    if (form.password.length < 6) return setError("Choose a password with at least 6 characters.");
    if (form.password !== form.confirm) return setError("The two passwords don't match.");

    setLoading(true);
    try {
      const { name, email, password } = form;
      const data = await api("/auth/register", { method: "POST", body: { name, email, password }, auth: false });
      login(data);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  const incomplete = !form.name || !form.email || !form.password || !form.confirm;

  return (
    <AuthShell
      title="Create your account"
      subtitle="It takes under a minute."
      footer={<>Already registered? <Link to="/login">Sign in</Link></>}
    >
      <form onSubmit={onSubmit} className="form" noValidate>
        <Field label="Full name" name="name" autoComplete="name"
          placeholder="Aarav Sharma" value={form.name} onChange={onChange} required />
        <Field label="Email" type="email" name="email" autoComplete="email"
          placeholder="you@company.com" value={form.email} onChange={onChange} required />
        <Field label="Password" type="password" name="password" autoComplete="new-password"
          placeholder="At least 6 characters" value={form.password} onChange={onChange} required />
        <Field label="Confirm password" type="password" name="confirm" autoComplete="new-password"
          placeholder="Repeat your password" value={form.confirm} onChange={onChange} required />
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn" disabled={loading || incomplete}>
          {loading ? "Creating account…" : "Create account"}
        </button>
      </form>
    </AuthShell>
  );
}
