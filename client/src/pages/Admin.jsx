import { useEffect, useState } from "react";
import { api } from "../api";
import usePoll from "../usePoll";

export default function Admin() {
  const [stats, setStats] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [deptName, setDeptName] = useState("");
  const [deptPrefix, setDeptPrefix] = useState("");
  const [staff, setStaff] = useState({ name: "", email: "", password: "", role: "reception" });
  const [demoEnabled, setDemoEnabled] = useState(false);
  const [demoBusy, setDemoBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadStats() {
    try {
      setStats(await api("/tickets/stats"));
    } catch (e) {
      setError(e.message);
    }
  }
  usePoll(loadStats, 10000);

  function loadDepartments() {
    api("/departments").then(setDepartments).catch((e) => setError(e.message));
  }
  useEffect(loadDepartments, []);

  useEffect(() => {
    api("/admin/demo-status")
      .then((r) => setDemoEnabled(r.enabled))
      .catch(() => {});
  }, []);

  async function runDemo() {
    const ok = window.confirm("This deletes all departments and tickets and creates sample data. Continue?");
    if (!ok) return;
    setError("");
    setMessage("");
    setDemoBusy(true);
    try {
      const res = await api("/admin/demo-data", { method: "POST" });
      setMessage(res.message + " " + res.tickets + " sample tickets in " + res.departments + " departments.");
      loadStats();
      loadDepartments();
    } catch (err) {
      setError(err.message);
    }
    setDemoBusy(false);
  }

  async function clearEverything() {
    const answer = window.prompt(
      "This erases ALL departments and tickets and removes the demo accounts (your own account stays). Type CLEAR to continue."
    );
    if (answer !== "CLEAR") return;
    setError("");
    setMessage("");
    setDemoBusy(true);
    try {
      const res = await api("/admin/clear-data", { method: "POST" });
      setMessage(
        res.message + " Removed " + res.tickets + " tickets, " + res.departments + " departments and " + res.users + " demo accounts. Add your departments below."
      );
      loadStats();
      loadDepartments();
    } catch (err) {
      setError(err.message);
    }
    setDemoBusy(false);
  }

  async function addDepartment(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      await api("/departments", { method: "POST", body: { name: deptName, prefix: deptPrefix } });
      setDeptName("");
      setDeptPrefix("");
      setMessage("Department added.");
      loadDepartments();
    } catch (err) {
      setError(err.message);
    }
  }

  async function addStaff(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      await api("/auth/register", { method: "POST", body: staff });
      setStaff({ name: "", email: "", password: "", role: "reception" });
      setMessage("Staff account created.");
    } catch (err) {
      setError(err.message);
    }
  }

  const field = "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-teal-600";
  const tiles = stats
    ? [
        ["Patients today", stats.total, "border-slate-400"],
        ["Waiting", stats.waiting, "border-amber-400"],
        ["Being served", stats.serving, "border-teal-500"],
        ["Finished", stats.done, "border-green-500"],
        ["Skipped", stats.skipped, "border-red-400"],
        ["Average wait (min)", stats.averageWaitMinutes, "border-slate-400"],
        ["Average visit (min)", stats.averageServiceMinutes, "border-slate-400"],
      ]
    : [];
  const hours = stats ? stats.byHour.map((count, hour) => ({ hour, count })).slice(6, 21) : [];
  const max = Math.max(1, ...hours.map((h) => h.count));

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <h1 className="font-display text-3xl font-bold">Today at the hospital</h1>
      {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-red-700">{error}</p>}
      {message && <p className="mt-4 rounded-xl bg-green-50 px-4 py-3 text-green-800">{message}</p>}

      {demoEnabled && (
        <div className="mt-6 rounded-xl border border-amber-300 bg-amber-50 p-4">
          <p className="max-w-xl text-amber-900">
            Demo mode is on. Fill today&apos;s queue with sample patients before you show the system, or erase
            everything to start with your own data.
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            <button
              onClick={runDemo}
              disabled={demoBusy}
              className="rounded-xl bg-amber-400 px-5 py-3 font-bold text-slate-900 hover:bg-amber-300 disabled:opacity-60"
            >
              {demoBusy ? "Working..." : "Run demo data"}
            </button>
            <button
              onClick={clearEverything}
              disabled={demoBusy}
              className="rounded-xl px-5 py-3 font-bold text-red-700 ring-1 ring-red-300 hover:bg-red-50 disabled:opacity-60"
            >
              Clear all data
            </button>
          </div>
        </div>
      )}

      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {tiles.map(([label, value, color]) => (
          <div key={label} className={"rounded-xl border-l-8 bg-white p-4 shadow-sm " + color}>
            <p className="font-display text-3xl font-extrabold">{value}</p>
            <p className="text-sm text-slate-600">{label}</p>
          </div>
        ))}
      </div>

      {stats && (
        <section className="mt-10">
          <h2 className="font-display text-2xl font-bold">Patients by hour</h2>
          <div className="mt-4 flex h-44 items-end gap-1 rounded-xl bg-white p-4 shadow-sm">
            {hours.map((h) => (
              <div key={h.hour} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                <div
                  className="w-full rounded-t bg-teal-600"
                  style={{ height: (h.count / max) * 100 + "%", minHeight: h.count ? "4px" : "0" }}
                  title={h.count + " patients"}
                />
                <span className="text-xs text-slate-500">{h.hour}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="mt-10 grid gap-8 md:grid-cols-2">
        <section>
          <h2 className="font-display text-2xl font-bold">Departments</h2>
          {departments.length === 0 && (
            <p className="mt-3 text-slate-500">No departments yet. Add your first one below.</p>
          )}
          <ul className="mt-3 divide-y divide-slate-200 rounded-xl bg-white shadow-sm">
            {departments.map((d) => (
              <li key={d._id} className="flex justify-between px-4 py-3">
                <span>{d.name}</span>
                <span className="font-display font-bold text-teal-800">{d.prefix}</span>
              </li>
            ))}
          </ul>
          <form onSubmit={addDepartment} className="mt-4 space-y-3">
            <input required placeholder="Department name" value={deptName} onChange={(e) => setDeptName(e.target.value)} className={field} />
            <input required maxLength={3} placeholder="Ticket letter, like D" value={deptPrefix} onChange={(e) => setDeptPrefix(e.target.value)} className={field} />
            <button className="rounded-xl bg-teal-700 px-6 py-3 font-semibold text-white hover:bg-teal-800">Add department</button>
          </form>
        </section>

        <section>
          <h2 className="font-display text-2xl font-bold">Add staff</h2>
          <form onSubmit={addStaff} className="mt-3 space-y-3">
            <input required placeholder="Full name" value={staff.name} onChange={(e) => setStaff({ ...staff, name: e.target.value })} className={field} />
            <input required type="email" placeholder="Email" value={staff.email} onChange={(e) => setStaff({ ...staff, email: e.target.value })} className={field} />
            <input required type="password" placeholder="Password" value={staff.password} onChange={(e) => setStaff({ ...staff, password: e.target.value })} className={field} />
            <select value={staff.role} onChange={(e) => setStaff({ ...staff, role: e.target.value })} className={field}>
              <option value="reception">Reception</option>
              <option value="doctor">Doctor or nurse</option>
              <option value="admin">Admin</option>
            </select>
            <button className="rounded-xl bg-teal-700 px-6 py-3 font-semibold text-white hover:bg-teal-800">Create account</button>
          </form>
        </section>
      </div>
    </div>
  );
}