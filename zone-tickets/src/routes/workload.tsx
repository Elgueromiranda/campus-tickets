import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/workload')({
  component: WorkloadPage,
})

export function WorkloadSection({records}) {
  const open = records.filter(record => !record.closeOn);

  const targetDate = new Date("2026-03-19");
  const overdue = open.filter(item => new Date(item.openedOn).getTime() < targetDate.getTime());
  const estimatedTickets = open.filter(record => record.estimatedHours);
  let estimatedHours = 0;

  for (const obj of estimatedTickets) {
    estimatedHours += parseFloat(obj.estimatedHours) || 0;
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
                <td className="px-4 py-3 tabular-nums">120</td>
                <td className="px-4 py-3 tabular-nums">69</td>
                <td className="px-4 py-3 tabular-nums">52</td>
                <td className="px-4 py-3 tabular-nums">362</td>
                <td className="px-4 py-3 text-slate-600">64 of 69 open tickets estimated; 5 unknown.</td>
              </tr>
              <tr className="hover:bg-slate-50">
                <td className="px-4 py-3 font-semibold text-slate-900">Central</td>
                <td className="px-4 py-3 tabular-nums">80</td>
                <td className="px-4 py-3 tabular-nums">31</td>
                <td className="px-4 py-3 tabular-nums">18</td>
                <td className="px-4 py-3 tabular-nums">123.5</td>
                <td className="px-4 py-3 text-slate-600">23 of 31 open tickets estimated; 8 unknown.</td>
              </tr>
              <tr className="hover:bg-slate-50">
                <td className="px-4 py-3 font-semibold text-slate-900">South</td>
                <td className="px-4 py-3 tabular-nums">40</td>
                <td className="px-4 py-3 tabular-nums">33</td>
                <td className="px-4 py-3 tabular-nums">23</td>
                <td className="px-4 py-3 tabular-nums">72</td>
                <td className="px-4 py-3 text-slate-600">14 of 33 open tickets estimated; 19 unknown.</td>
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

function WorkloadPage() {
  return <WorkloadSection />
}
