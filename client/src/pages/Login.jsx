import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      const user = await login(email, password);
      navigate(user.role === "admin" ? "/admin" : "/desk");
    } catch (err) {
      setError(err.message);
    }
  }

  const field = "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-teal-600";

  return (
    <div className="mx-auto max-w-sm px-6 py-16">
      <h1 className="font-display text-3xl font-bold">Staff sign in</h1>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <input type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className={field} />
        <input type="password" required placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className={field} />
        {error && <p className="text-red-700">{error}</p>}
        <button className="w-full rounded-xl bg-teal-700 py-3 font-semibold text-white hover:bg-teal-800">Sign in</button>
      </form>
      <p className="mt-6 text-sm text-slate-500">
        Demo accounts (password demo1234): admin@demo.com, reception@demo.com, doctor@demo.com
      </p>
    </div>
  );
}