import { useEffect, useState } from "react";
import { api } from "../api";
import { useAuth } from "../auth";
import usePoll from "../usePoll";
import TicketStub from "../components/TicketStub";

export default function Desk() {
  const { user } = useAuth();
  const canIssue = user.role === "reception" || user.role === "admin";
  const myDept = user.role === "doctor" && user.department ? user.department : null;
  const [departments, setDepartments] = useState([]);
  const [deptId, setDeptId] = useState("");
  const [queue, setQueue] = useState([]);
  const [issued, setIssued] = useState(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api("/departments")
      .then((list) => {
        const shown = myDept ? list.filter((d) => d._id === myDept) : list;
        setDepartments(shown);
        if (shown.length) setDeptId(shown[0]._id);
      })
      .catch((e) => setError(e.message));
  }, [myDept]);

  async function loadQueue() {
    if (!deptId) return;
    try {
      setQueue(await api("/tickets/queue?departmentId=" + deptId));
    } catch (e) {
      setError(e.message);
    }
  }
  usePoll(loadQueue, 5000, deptId);

  async function act(fn) {
    setError("");
    setBusy(true);
    try {
      await fn();
      await loadQueue();
    } catch (e) {
      setError(e.message);
    }
    setBusy(false);
  }

  const callNext = () => act(() => api("/tickets/call-next", { method: "POST", body: { departmentId: deptId } }));
  const finish = (id) => act(() => api("/tickets/" + id + "/done", { method: "POST" }));
  const skip = (id) => act(() => api("/tickets/" + id + "/skip", { method: "POST" }));

  async function issue(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await api("/tickets", {
        method: "POST",
        body: { departmentId: deptId, patientName: name, patientPhone: phone },
      });
      setIssued(res);
      setName("");
      setPhone("");
      await loadQueue();
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  }

  const serving = queue.filter((t) => t.status === "serving");
  const waiting = queue.filter((t) => t.status === "waiting");
  const dept = departments.find((d) => d._id === deptId);
  const field = "w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 outline-none focus:border-teal-600";

  return (
    <div className="mx-auto max-w-5xl px-6 py-8">
      {departments.length > 1 ? (
        <div className="flex flex-wrap gap-2">
          {departments.map((d) => (
            <button
              key={d._id}
              onClick={() => setDeptId(d._id)}
              className={
                "rounded-full px-5 py-2 font-semibold " +
                (d._id === deptId
                  ? "bg-teal-700 text-white"
                  : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50")
              }
            >
              {d.name}
            </button>
          ))}
        </div>
      ) : (
        dept && <h1 className="font-display text-2xl font-bold">{dept.name}</h1>
      )}

      {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-red-700">{error}</p>}

      <div className={"mt-6 grid gap-8 " + (canIssue ? "md:grid-cols-[1.4fr_1fr]" : "")}>
        <section>
          <h2 className="font-display text-xl font-bold">Now serving ({serving.length})</h2>
          {serving.length === 0 && (
            <p className="mt-2 text-slate-500">No one is being served. Call the next patient when ready.</p>
          )}
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {serving.map((t) => (
              <div key={t._id} className="rounded-lg border-l-4 border-amber-400 bg-white p-3 shadow-sm">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-display text-xl font-extrabold">{t.code}</p>
                  <p className="truncate text-sm text-slate-600">{t.patientName}</p>
                </div>
                <div className="mt-2 flex gap-2">
                  <button
                    disabled={busy}
                    onClick={() => finish(t._id)}
                    className="rounded-md bg-teal-700 px-3 py-1.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
                  >
                    Mark done
                  </button>
                  <button
                    disabled={busy}
                    onClick={() => skip(t._id)}
                    className="rounded-md px-3 py-1.5 text-sm font-semibold text-red-700 ring-1 ring-red-200 hover:bg-red-50 disabled:opacity-60"
                  >
                    Skip
                  </button>
                </div>
              </div>
            ))}
          </div>
          <button
            disabled={busy || waiting.length === 0}
            onClick={callNext}
            className="mt-4 w-full rounded-xl bg-amber-400 py-3 font-bold text-slate-900 hover:bg-amber-300 disabled:opacity-50"
          >
            Call next patient
          </button>

          <h2 className="mt-8 font-display text-xl font-bold">Waiting ({waiting.length})</h2>
          {waiting.length === 0 && <p className="mt-2 text-slate-500">No one is waiting.</p>}
          <ul className="mt-2 divide-y divide-slate-200 rounded-xl bg-white shadow-sm">
            {waiting.map((t) => (
              <li key={t._id} className="flex items-center justify-between gap-3 px-4 py-2">
                <span className="font-display text-base font-bold">{t.code}</span>
                <span className="flex-1 truncate text-sm text-slate-600">{t.patientName}</span>
                <button
                  disabled={busy}
                  onClick={() => skip(t._id)}
                  className="text-sm font-medium text-red-700 hover:underline disabled:opacity-60"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </section>

        {canIssue && (
          <section>
            <h2 className="font-display text-xl font-bold">New patient</h2>
            <form onSubmit={issue} className="mt-2 space-y-3">
              <input required placeholder="Patient name" value={name} onChange={(e) => setName(e.target.value)} className={field} />
              <input placeholder="Phone (optional)" value={phone} onChange={(e) => setPhone(e.target.value)} className={field} />
              <button
                disabled={busy || !deptId}
                className="w-full rounded-xl bg-teal-700 py-3 font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
              >
                Issue ticket for {dept ? dept.name : "department"}
              </button>
            </form>
            {issued && (
              <div className="mt-6">
                <TicketStub code={issued.ticket.code} department={dept ? dept.name : ""}>
                  <p className="font-semibold">
                    {issued.peopleAhead === 0 ? "No one is ahead of you." : issued.peopleAhead + " people ahead of you."}
                  </p>
                  <p className="text-sm text-slate-500">{issued.ticket.patientName}</p>
                </TicketStub>
                <button
                  onClick={() => window.print()}
                  className="mx-auto mt-4 block rounded-lg px-4 py-2 font-semibold text-teal-800 ring-1 ring-teal-200 hover:bg-teal-50"
                >
                  Print ticket
                </button>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}