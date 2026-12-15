import { useEffect, useState } from "react";
import { api } from "../api";
import usePoll from "../usePoll";
import Brand from "../components/Brand";

export default function Display() {
  const [boards, setBoards] = useState([]);
  const [offline, setOffline] = useState(false);
  const [now, setNow] = useState(new Date());

  async function load() {
    try {
      setBoards(await api("/tickets/display"));
      setOffline(false);
    } catch {
      setOffline(true);
    }
  }
  usePoll(load, 4000);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="min-h-screen bg-[#0b3b3c] p-6 text-white">
      <div className="flex items-center justify-between">
        <Brand dark />
        <p className="font-display text-2xl font-semibold text-teal-100">
          {now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </p>
      </div>
      <h1 className="mt-6 font-display text-2xl font-bold">Please wait for your number</h1>
      {offline && <p className="mt-2 text-amber-300">Connection lost. Showing the last known screen.</p>}
      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {boards.map((b) => (
          <section key={b.department.prefix} className="rounded-2xl bg-[#0f4d4e] p-4">
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-xl font-semibold text-teal-100">{b.department.name}</h2>
              <span className="text-sm text-teal-200">{b.waitingCount} waiting</span>
            </div>
            <p className="mt-4 text-sm text-teal-200">Now serving</p>
            {b.nowServing.length === 0 ? (
              <p className="mt-1 text-teal-300">No one right now</p>
            ) : (
              <div className="mt-1 flex flex-wrap gap-2">
                {b.nowServing.map((code) => (
                  <span
                    key={code}
                    className="rounded-lg bg-amber-300 px-3 py-1 font-display text-3xl font-extrabold text-slate-900"
                  >
                    {code}
                  </span>
                ))}
              </div>
            )}
            <p className="mt-4 text-sm text-teal-200">Next in line</p>
            <div className="mt-1 flex flex-wrap gap-2">
              {b.next.length === 0 ? (
                <span className="text-teal-300">Empty</span>
              ) : (
                b.next.map((code) => (
                  <span key={code} className="rounded-md bg-[#0b3b3c] px-2 py-1 font-display text-lg font-bold">
                    {code}
                  </span>
                ))
              )}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}