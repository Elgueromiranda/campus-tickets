import { usePagination, Pagination } from './pagination';
import type { Ticket } from '../api/client';

interface TicketTableProps {
  records?: Ticket[];
  matchingCount?: number;
  onCloseTicket?: (id: string | number) => void;
}

export function TicketsSection({ records = [], matchingCount, onCloseTicket }: TicketTableProps) {
  const safeRecords = records || [];
  const { currentPage, totalPages, currentItems, goToPage } = usePagination(safeRecords, 50);
  const totalRecords = matchingCount !== undefined ? matchingCount : safeRecords.length;

  return (
    <section className="space-y-3 pt-2">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900">Matching tickets</h2>
        <span className="text-xs text-slate-600 tabular-nums sm:text-sm">
          Page {currentPage} of {totalPages} ({totalRecords} total records)
        </span>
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
              <th className="px-3 py-2.5 font-semibold" scope="col">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {currentItems.map((record) => {
              const ticketId = record.ticket_id || record.id;
              const isClosed = Boolean(record.closed_on);

              return (
                <tr key={ticketId} className="hover:bg-slate-50">
                  <td className="whitespace-nowrap px-3 py-3 font-semibold text-slate-900">
                    {ticketId}
                  </td>
                  <td className="px-3 py-3 text-slate-700 capitalize">
                    {record.zone}
                  </td>
                  <td className="px-3 py-3 text-slate-700">
                    {record.category}
                  </td>
                  <td className="px-3 py-3 text-slate-700">
                    {record.priority}
                  </td>
                  <td className="px-3 py-3 tabular-nums text-slate-600">
                    {record.opened_on}
                  </td>
                  <td className="px-3 py-3 font-semibold text-[#185387]">
                    {isClosed ? record.closed_on : 'Open'}
                  </td>
                  <td className="px-3 py-3 tabular-nums text-slate-700">
                    {record.estimated_hours !== null && record.estimated_hours !== undefined 
                      ? record.estimated_hours 
                      : 'Unknown'}
                  </td>
                  <td className="px-3 py-3 text-slate-700">
                    {record.summary}
                  </td>
                  <td className="px-3 py-3 text-slate-700">
                    {!isClosed && onCloseTicket && (
                      <button
                        type="button"
                        onClick={() => onCloseTicket(ticketId!)}
                        className="rounded bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200"
                      >
                        Close
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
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
  );
}