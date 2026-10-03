import { usePagination, Pagination } from './pagination';
import type { TicketRow } from './index'; 
interface TicketTableProps {
  records: TicketRow[]; // 👈 This tells TS exactly what records contains
}


export function TicketsSection({ records }: TicketTableProps) {
  const { currentPage, totalPages, currentItems, startIndex, goToPage } = usePagination(records, 50);
  return (
    <section className="space-y-3 pt-2">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900">Matching tickets</h2>
        <span className="text-xs text-slate-600 tabular-nums sm:text-sm">{currentPage}-{totalPages} of {records.length} records</span>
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
        
        {currentItems.map((record, index) => (
  <tr key={record.ticketId} className="hover:bg-slate-50">
    <td className="whitespace-nowrap px-3 py-3 font-semibold text-slate-900">
      {record.ticketId}
    </td>
    <td className="px-3 py-3 text-slate-700 capitalize">
      {record.zone}
    </td>
    <td className="px-3 py-3 text-slate-700">
      {record.category}
    </td>
    <td className="px-3 py-3 text-slate-700">
      {PRIORITY_MAP[record.priority] ?? record.priority}
    </td>
    <td className="px-3 py-3 tabular-nums text-slate-600">
      {record.openedOn}
    </td>
    <td className="px-3 py-3 font-semibold text-[#185387]">
      {record.closeOn ? record.closeOn : 'Open'}
    </td>
    <td className="px-3 py-3 tabular-nums text-slate-700">
      {record.estimatedHours?.trim() ? record.estimatedHours : 'Unknown'}
    </td>
    <td className="px-3 py-3 text-slate-700">
      {record.summary}
    </td>
  </tr>
))}
         
          </tbody>
        </table>
      </div>

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        itemsPerPage={50}
        onPageChange={goToPage}
      />
    </section>
  )
}


const PRIORITY_MAP: Record<number, string> = {
  1: 'High',
  2: 'Normal',
  3: 'Low',
};