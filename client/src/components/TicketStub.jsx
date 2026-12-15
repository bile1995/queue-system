export default function TicketStub({ code, department, children }) {
  return (
    <div
      id="ticket"
      className="relative mx-auto w-full max-w-sm overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200"
    >
      <div className="bg-teal-700 px-6 py-3 text-center text-sm font-semibold text-teal-50">{department}</div>
      <div className="px-6 py-8 text-center">
        <p className="font-display text-7xl font-extrabold tracking-tight text-slate-900">{code}</p>
      </div>
      <div className="relative border-t-2 border-dashed border-slate-200 px-6 py-5 text-center text-slate-700">
        <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-[#eef3f5]" />
        <span className="absolute -right-3 -top-3 h-6 w-6 rounded-full bg-[#eef3f5]" />
        {children}
      </div>
    </div>
  );
}