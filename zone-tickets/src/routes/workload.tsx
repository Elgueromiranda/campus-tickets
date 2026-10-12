export function WorkloadSection({ records, matching, filter }) {
  const open = records.filter(record => !record.closeOn);

  const targetDate = new Date("2026-03-19");
  const overdue = open.filter(item => new Date(item.openedOn).getTime() < targetDate.getTime());

  const estimatedTickets = open.filter(record => record.estimatedHours);

  let estimatedHours = 0;
  for (const obj of estimatedTickets) {
    estimatedHours += parseFloat(obj.estimatedHours) || 0;
  }

  const matchingSource = matching ?? records;

  const rowDate = new Date("2026-03-19");

  const defaultRow = {
    matching: "0",
    open: "0",
    overdue: "0",
    known: "0",
    estimate: "No open tickets; coverage N/A",
  };

  // Build a fully-computed row for one zone.
  const buildRow = (zoneKey) => {
    const zoneMatching = matchingSource.filter(r => r.zone === zoneKey);
    const zoneOpen = open.filter(r => r.zone === zoneKey);
    const zoneOverdue = zoneOpen.filter(
      r => new Date(r.openedOn).getTime() < rowDate.getTime()
    );
    const zoneKnownHours = zoneOpen
      .filter(r => r.estimatedHours)
      .reduce((sum, r) => sum + (parseFloat(r.estimatedHours) || 0), 0);
    const zoneEstimatedCount = zoneOpen.filter(r => r.estimatedHours).length;

    return {
      matching: zoneMatching.length,
      open: zoneOpen.length,
      overdue: zoneOverdue.length,
      known: zoneKnownHours,
      estimate:
        zoneOpen.length === 0
          ? "No open tickets; coverage N/A"
          : `${zoneEstimatedCount} of ${zoneOpen.length} open tickets estimated; ${zoneOpen.length - zoneEstimatedCount} unknown.`,
    };
  };

  let row1 = { ...defaultRow };
  let row2 = { ...defaultRow };
  let row3 = { ...defaultRow };

  switch (filter) {
    case 'north':
      row1 = buildRow('north');
      break;
    case 'central':
      row2 = buildRow('central');
      break;
    case 'south':
      row3 = buildRow('south');
      break;
    default:
      row1 = buildRow('north');
      row2 = buildRow('central');
      row3 = buildRow('south');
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
          <p className="mt-1 text-3xl font-bold text-[#0f2d4a] tabular-nums">{matchingSource.length}</p>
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