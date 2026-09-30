import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/tickets')({
  component: TicketsPage,
})

export function TicketsSection() {
  return (
    <section className="space-y-3 pt-2">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900">Matching tickets</h2>
        <span className="text-xs text-slate-600 tabular-nums sm:text-sm">1-6 of 240 records</span>
      </div>
      <p className="text-xs text-slate-500">
        Source values. Unknown estimates stay unknown; closed-ticket hours do not enter open-workload totals.
      </p>

      <div className="overflow-x-auto border-b border-slate-200">
        <table className="min-w-full text-left text-xs text-slate-700 sm:text-sm">
          <thead className="border-b border-slate-200 bg-[#eef3f8] text-slate-900">
            <tr>
              <th className="px-3 py-2.5 font-semibold" scope="col">Ticket ID</th>
              <th className="px-3 py-2.5 font-semibold" scope="col">Zone</th>
              <th className="px-3 py-2.5 font-semibold" scope="col">Category</th>
              <th className="px-3 py-2.5 font-semibold" scope="col">Priority</th>
              <th className="px-3 py-2.5 font-semibold" scope="col">Opened</th>
              <th className="px-3 py-2.5 font-semibold" scope="col">Closed</th>
              <th className="px-3 py-2.5 font-semibold" scope="col">Estimate (h)</th>
              <th className="px-3 py-2.5 font-semibold" scope="col">Summary</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            <tr className="hover:bg-slate-50">
              <td className="whitespace-nowrap px-3 py-3 font-semibold text-slate-900">T-00990</td>
              <td className="px-3 py-3 text-slate-700">North</td>
              <td className="px-3 py-3 text-slate-700">Access</td>
              <td className="px-3 py-3 text-slate-700">High</td>
              <td className="px-3 py-3 tabular-nums text-slate-600">2026-03-01</td>
              <td className="px-3 py-3 font-semibold text-[#185387]">Open</td>
              <td className="px-3 py-3 tabular-nums text-slate-700">4</td>
              <td className="px-3 py-3 text-slate-700">Valid row after invalid ID</td>
            </tr>
            <tr className="hover:bg-slate-50">
              <td className="whitespace-nowrap px-3 py-3 font-semibold text-slate-900">T-01000</td>
              <td className="px-3 py-3 text-slate-700">Central</td>
              <td className="px-3 py-3 text-slate-700">Technology</td>
              <td className="px-3 py-3 text-slate-700">Low</td>
              <td className="px-3 py-3 tabular-nums text-slate-600">2026-03-18</td>
              <td className="px-3 py-3 font-semibold text-[#185387]">Open</td>
              <td className="px-3 py-3 text-slate-700">Unknown</td>
              <td className="px-3 py-3 font-mono text-xs text-slate-700">&lt;b&gt;Inspect me&lt;/b&gt;</td>
            </tr>
            <tr className="hover:bg-slate-50">
              <td className="whitespace-nowrap px-3 py-3 font-semibold text-slate-900">T-01001</td>
              <td className="px-3 py-3 text-slate-700">Central</td>
              <td className="px-3 py-3 text-slate-700">Comfort</td>
              <td className="px-3 py-3 text-slate-700">Normal</td>
              <td className="px-3 py-3 tabular-nums text-slate-600">2026-03-19</td>
              <td className="px-3 py-3 tabular-nums text-slate-600">2026-03-20</td>
              <td className="px-3 py-3 text-slate-700">Unknown</td>
              <td className="px-3 py-3 font-mono text-xs text-slate-700">=1+1</td>
            </tr>
            <tr className="hover:bg-slate-50">
              <td className="whitespace-nowrap px-3 py-3 font-semibold text-slate-900">T-00991</td>
              <td className="px-3 py-3 text-slate-700">South</td>
              <td className="px-3 py-3 text-slate-700">Technology</td>
              <td className="px-3 py-3 text-slate-700">Normal</td>
              <td className="px-3 py-3 tabular-nums text-slate-600">2026-03-31</td>
              <td className="px-3 py-3 font-semibold text-[#185387]">Open</td>
              <td className="px-3 py-3 tabular-nums text-slate-700">0</td>
              <td className="px-3 py-3 text-slate-700 leading-snug">
                Monitor, "A" needs inspection
                <br />
                <span className="text-slate-500">Second line</span>
              </td>
            </tr>
            <tr className="hover:bg-slate-50">
              <td className="whitespace-nowrap px-3 py-3 font-semibold text-slate-900">T-01009</td>
              <td className="px-3 py-3 text-slate-700">North</td>
              <td className="px-3 py-3 text-slate-700">Comfort</td>
              <td className="px-3 py-3 text-slate-700">Low</td>
              <td className="px-3 py-3 tabular-nums text-slate-600">2026-03-31</td>
              <td className="px-3 py-3 font-semibold text-[#185387]">Open</td>
              <td className="px-3 py-3 tabular-nums text-slate-700">2.5</td>
              <td className="px-3 py-3 text-slate-700">Trim outside; preserve inside</td>
            </tr>
            <tr className="hover:bg-slate-50">
              <td className="whitespace-nowrap px-3 py-3 font-semibold text-slate-900">T-00202</td>
              <td className="px-3 py-3 text-slate-700">South</td>
              <td className="px-3 py-3 text-slate-700">Access</td>
              <td className="px-3 py-3 text-slate-700">High</td>
              <td className="px-3 py-3 tabular-nums text-slate-600">2026-03-13</td>
              <td className="px-3 py-3 font-semibold text-[#185387]">Open</td>
              <td className="px-3 py-3 tabular-nums text-slate-700">16</td>
              <td className="px-3 py-3 text-slate-700">Inspect an entrance or lift - synthetic ticket 202</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          className="cursor-not-allowed rounded border border-slate-200 bg-white px-3 py-1.5 text-xs font-normal text-slate-400 sm:text-sm"
          disabled
        >
          Previous
        </button>
        <span className="text-xs text-slate-600 sm:text-sm">Page 1 of 1 / 50 per page</span>
        <button
          type="button"
          className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-normal text-slate-700 shadow-sm transition hover:bg-slate-50 sm:text-sm"
        >
          Next
        </button>
      </div>
    </section>
  )
}

function TicketsPage() {
  return <TicketsSection />
}
