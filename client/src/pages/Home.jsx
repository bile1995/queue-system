import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Home() {
  const [code, setCode] = useState("");
  const navigate = useNavigate();

  function go(e) {
    e.preventDefault();
    if (code.trim()) navigate("/track/" + code.trim().toUpperCase());
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-16 text-center">
      <h1 className="font-display text-4xl font-bold leading-tight text-slate-900 md:text-5xl">
        Know your place in line
      </h1>
      <p className="mx-auto mt-4 max-w-md text-lg text-slate-600">
        Type the number on your ticket to see how many people are ahead of you and about how long you will wait.
      </p>
      <form onSubmit={go} className="mx-auto mt-8 flex max-w-md gap-3">
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Ticket number, like O-006"
          className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 text-lg outline-none focus:border-teal-600"
        />
        <button className="rounded-xl bg-teal-700 px-6 py-3 font-semibold text-white hover:bg-teal-800">
          Check ticket
        </button>
      </form>
      <div className="mt-12 flex flex-wrap justify-center gap-6 text-sm font-medium text-teal-800">
        <Link to="/display" className="underline underline-offset-4">
          Open the waiting-room screen
        </Link>
        <Link to="/login" className="underline underline-offset-4">
          Staff sign in
        </Link>
      </div>
    </div>
  );
}