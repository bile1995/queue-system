import { branding } from "../branding";

export default function Brand({ dark = false }) {
  return (
    <div className="flex items-center gap-3">
      {branding.logo ? (
        <img src={branding.logo} alt={branding.name + " logo"} className="h-10 w-10 rounded-lg object-contain" />
      ) : (
        <div
          className={
            "grid h-10 w-10 place-items-center rounded-lg border-2 border-dashed text-center text-[10px] font-semibold leading-tight " +
            (dark ? "border-teal-300 text-teal-200" : "border-teal-600 text-teal-700")
          }
        >
          Your logo
        </div>
      )}
      <span className={"font-display text-lg font-bold " + (dark ? "text-white" : "text-slate-900")}>
        {branding.name}
      </span>
    </div>
  );
}