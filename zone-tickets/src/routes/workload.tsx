export function WorkloadSection({records, filter}) {
  const open = records.filter(record => !record.closeOn);

  const targetDate = new Date("2026-03-19");
  const overdue = open.filter(item => new Date(item.openedOn).getTime() < targetDate.getTime());

  const estimatedTickets = open.filter(record => record.estimatedHours);

  let estimatedHours = 0;

  for (const obj of estimatedTickets) {
    estimatedHours += parseFloat(obj.estimatedHours) || 0;
  }

  const north = open.filter(record => record.zone === "north")
  const central = open.filter(record => record.zone === "central")
  const south = open.filter(record => record.zone === "south")
  console.log(north)
  console.log(central)
  console.log(south)
  const defaultRow = {
  matching: "0",
  open: "0",
  overdue: "0",
  known: "0",
  estimate: "No open tickets; coverage N/A"
};

let row1 = { ...defaultRow };
let row2 = { ...defaultRow };
let row3 = { ...defaultRow };
const rowDate = new Date("2026-03-19");

switch (filter) {
  case 'north':
    row1.matching = north.length;
    row1.open = north.filter(record => !record.closeOn).length;
    row1.overdue = north.filter(item => new Date(item.openedOn).getTime() < rowDate.getTime()).length;
    row1.known = north.filter(record => record.estimatedHours).length;
    row1.estimate = `${north.filter(record => !record.closeOn && record.estimatedHours).length} of ${row1.open} open tickets estimated; ${row1.open} unknown.`;
    break;
  case 'central':
    row2.matching = central.length;
    row2.open = central.filter(record => !record.closeOn).length;
    row2.overdue = central.filter(item => new Date(item.openedOn).getTime() < rowDate.getTime()).length;
    row2.known = central.filter(record => record.estimatedHours).length;
    row2.estimate =  `${central.filter(record => !record.closeOn && record.estimatedHours).length} of ${row2.open} open tickets estimated; ${row1.open} unknown.`
    break;
  case 'south':
    row3.matching = south.length;
    row3.open = south.filter(record => !record.closeOn).length;
    row3.overdue = south.filter(item => new Date(item.openedOn).getTime() < rowDate.getTime()).length;
    row3.known = south.filter(record => record.estimatedHours).length;
    row3.estimate = `${south.filter(record => !record.closeOn && record.estimatedHours).length} of ${row3.open} open tickets estimated; ${row1.open} unknown.`
    break;
  default:
    row1.matching = north.length;
    row1.open = north.filter(record => !record.closeOn).length;
    row1.overdue = north.filter(item => new Date(item.openedOn).getTime() < rowDate.getTime()).length;

    row2.matching = central.length;
    row2.open = central.filter(record => !record.closeOn).length;
    row2.overdue = central.filter(item => new Date(item.openedOn).getTime() < rowDate.getTime()).length;
    
    row3.matching = south.length;
    row3.open = south.filter(record => !record.closeOn).length;
    row3.overdue = south.filter(item => new Date(item.openedOn).getTime() < rowDate.getTime()).length;


    row1.known = north.filter(record => record.estimatedHours && !record.closeOn).reduce((sum, item) => sum + parseFloat(item.estimatedHours), 0)
    row2.known = central.filter(record => record.estimatedHours && !record.closeOn).reduce((sum, item) => sum + parseFloat(item.estimatedHours), 0)
    row3.known = south.filter(record => record.estimatedHours && !record.closeOn).reduce((sum, item) => sum + parseFloat(item.estimatedHours), 0)
   

     const getEstimate = (list, total) => {
      const count = list.filter(record => record.closeOn === "" && record.estimatedHours !== null && record.estimatedHours !== "").length;
      return `${count} of ${total} open tickets estimated; ${total - count} unknown.`;
    };
    row1.estimate = getEstimate(north, row1.open);
    row2.estimate = getEstimate(central, row2.open);
    row3.estimate = getEstimate(south, row3.open);

}

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-base font-bold text-slate-900">Matching workload</h2>
        <p className="mt-0.5 text-xs text-slate-500">
          All matching records, not just the displayed page. Reference date: 2026-04-01 (UTC).
        </p>
      </div>

      <div className="grid grid-cols-2 gap-6 pt-1 md:grid-cols-4">
        <div>
          <p className="text-xs font-medium text-slate-600">Matching tickets</p>
          <p className="mt-1 text-3xl font-bold text-[#0f2d4a] tabular-nums">{records.length}</p>
        </div>
        <div>
          <p className="text-xs font-medium text-slate-600">Open tickets</p>
          <p className="mt-1 text-3xl font-bold text-[#0f2d4a] tabular-nums">{open.length}</p>
        </div>
        <div>
          <p className="text-xs font-medium text-slate-600">Overdue open</p>
          <p className="mt-1 text-3xl font-bold text-[#0f2d4a] tabular-nums">{overdue.length}</p>
        </div>
        <div>
          <p className="text-xs font-medium text-slate-600">Known open hours</p>
          <p className="mt-1 text-3xl font-bold text-[#0f2d4a] tabular-nums">{estimatedHours}</p>
        </div>
      </div>

      <div className="rounded border border-sky-100 bg-[#e8f1f8] px-4 py-2.5 text-xs font-normal text-slate-800 sm:text-sm">
        {estimatedTickets.length} of {open.length} open tickets estimated; {open.length - estimatedTickets.length} unknown.
      </div>

      <div className="space-y-2 pt-2">
        <h3 className="text-xs font-medium text-slate-700 sm:text-sm">
          Compare zones within the current filters
        </h3>
        <div className="overflow-x-auto border-b border-slate-200">
          <table className="min-w-full text-left text-xs text-slate-700 sm:text-sm">
            <thead className="border-b border-slate-200 bg-[#eef3f8] text-slate-900">
              <tr>
                <th className="px-4 py-2.5 font-semibold" scope="col">Zone</th>
                <th className="px-4 py-2.5 font-semibold" scope="col">Matching</th>
                <th className="px-4 py-2.5 font-semibold" scope="col">Open</th>
                <th className="px-4 py-2.5 font-semibold" scope="col">Overdue open</th>
                <th className="px-4 py-2.5 font-semibold" scope="col">Known hours</th>
                <th className="px-4 py-2.5 font-semibold" scope="col">Estimate coverage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              <tr className="hover:bg-slate-50">
                <td className="px-4 py-3 font-semibold text-slate-900">North</td>
                <td className="px-4 py-3 tabular-nums">{row1.matching}</td>
                <td className="px-4 py-3 tabular-nums">{row1.open}</td>
                <td className="px-4 py-3 tabular-nums">{row1.overdue}</td>
                <td className="px-4 py-3 tabular-nums">{row1.known}</td>
                <td className="px-4 py-3 text-slate-600">{row1.estimate}</td>
              </tr>
              <tr className="hover:bg-slate-50">
                <td className="px-4 py-3 font-semibold text-slate-900">Central</td>
                <td className="px-4 py-3 tabular-nums">{row2.matching}</td>
                <td className="px-4 py-3 tabular-nums">{row2.open}</td>
                <td className="px-4 py-3 tabular-nums">{row2.overdue}</td>
                <td className="px-4 py-3 tabular-nums">{row2.known}</td>
                <td className="px-4 py-3 text-slate-600">{row2.estimate}</td>
              </tr>
              <tr className="hover:bg-slate-50">
                <td className="px-4 py-3 font-semibold text-slate-900">South</td>
                <td className="px-4 py-3 tabular-nums">{row3.matching}</td>
                <td className="px-4 py-3 tabular-nums">{row3.open}</td>
                <td className="px-4 py-3 tabular-nums">{row3.overdue}</td>
                <td className="px-4 py-3 tabular-nums">{row3.known}</td>
                <td className="px-4 py-3 text-slate-600">{row3.estimate}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="pt-1 text-xs text-slate-500">
          Overdue means open for at least 14 days. Ticket counts are not population-adjusted incident rates.
        </p>
      </div>
    </section>
  )
}

