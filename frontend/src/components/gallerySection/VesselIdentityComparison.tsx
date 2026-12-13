import { auditCheckedOn, vesselIdentityAudit } from "./vesselIdentityAudit";

export function VesselIdentityComparison({ imo }: { imo: string }) {
  const entry = vesselIdentityAudit(imo);
  if (!entry) return null;
  const { contract, current, note, noteSource } = entry;
  const rows = [
    ["Name", contract.name, current.name],
    ["Flag", contract.flag, current.flag],
    ["Registered owner", contract.owner, current.owner],
  ];
  const linkClass = "text-sky-400 underline underline-offset-2 hover:text-sky-300";

  return (
    <section className="space-y-2 border-t border-zinc-800 pt-2">
      <h4 className="font-medium text-slate-100">My contract vs. current</h4>
      <table className="w-full table-fixed border-collapse text-[11px] leading-snug">
        <caption className="sr-only">Contract and current vessel identity</caption>
        <thead className="text-gray-400">
          <tr>
            <th scope="col" className="w-[25%] pb-1 pr-1 text-left font-medium">Field</th>
            <th scope="col" className="pb-1 pr-2 text-left font-medium">My contract</th>
            <th scope="col" className="pb-1 text-left font-medium">Current</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, then, now]) => (
            <tr key={label} className="border-t border-zinc-800 align-top">
              <th scope="row" className="py-1 pr-1 text-left font-normal text-gray-400">{label}</th>
              <td className="break-words py-1 pr-2">{then ?? "Not verified"}</td>
              <td className={`break-words py-1 ${then && now && then !== now ? "text-sky-300" : ""}`}>{now ?? "Not verified"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="leading-snug text-gray-400">
        <a className={linkClass} href={contract.source} target="_blank" rel="noopener noreferrer">Contract record</a>
        {" · "}
        <a className={linkClass} href={current.source} target="_blank" rel="noopener noreferrer">Current record</a>
        {" · Checked "}{auditCheckedOn}
      </p>
      {note && (
        <p className="leading-snug text-gray-400">
          {note}{noteSource && <>{" "}<a className={linkClass} href={noteSource} target="_blank" rel="noopener noreferrer">Source</a></>}
        </p>
      )}
    </section>
  );
}
