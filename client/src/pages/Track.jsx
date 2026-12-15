import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api";
import usePoll from "../usePoll";
import TicketStub from "../components/TicketStub";

export default function Track() {
  const { code } = useParams();
  const [info, setInfo] = useState(null);
  const [error, setError] = useState("");

  async function load() {
    try {
      setInfo(await api("/tickets/track/" + encodeURIComponent(code)));
      setError("");
    } catch (e) {
      setInfo(null);
      setError(e.message);
    }
  }
  usePoll(load, 8000, code);

  let message = "";
  if (info) {
    if (info.status === "serving") message = "It is your turn. Please go to " + info.department + ".";
    else if (info.status === "done") message = "Your visit is finished. Thank you.";
    else if (info.status === "skipped") message = "Your ticket was skipped. Please see reception.";
    else if (info.peopleAhead === 0) message = "You are next.";
    else message = info.peopleAhead + " people ahead of you. About " + info.estimatedMinutes + " minutes.";
  }

  return (
    <div className="mx-auto max-w-md px-6 py-12">
      {error && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-center text-red-700">
          {error} Check the number on your ticket and try again.
        </p>
      )}
      {info && (
        <TicketStub code={info.code} department={info.department}>
          <p className="text-lg font-semibold">{message}</p>
          <p className="mt-1 text-sm text-slate-500">This page updates by itself.</p>
        </TicketStub>
      )}
      <p className="mt-8 text-center">
        <Link to="/" className="text-sm font-medium text-teal-800 underline underline-offset-4">
          Check another ticket
        </Link>
      </p>
    </div>
  );
}