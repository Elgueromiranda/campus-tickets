import React, { useState, useEffect } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { 
  listTickets, 
  getSummary, 
  createTicket,
  updateTicket,
  checkHealth,
  toApiError,
  type SummaryResponse,
  type TicketListResponse
} from '../api/client';
import { Filter } from './filter'
import { WorkloadSection } from './workload'
import { TicketsSection } from './tickets'

export const Route = createFileRoute('/')({
  loader: async () => {
    try {
      const data = await checkHealth();
      return { data, requestId: crypto.randomUUID() };
    } catch (err) {
      return { data: null, requestId: crypto.randomUUID() };
    }
  },
  component: HomePage,
});

function HomePage() {
  const [filter, setFilter] = useState({
    search: '',
    zone: '',
    status: '',
    sort: ''
  });
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [actionError, setActionError] = useState<string | null>(null);

  // Server-driven API states
  const [ticketList, setTicketList] = useState<TicketListResponse | null>(null);
  const [summary, setSummary] = useState<SummaryResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Fetch data in useEffect with AbortController
  useEffect(() => {
    const controller = new AbortController();

    async function initializeAndLoad() {
      setIsLoading(true);
      setErrorMessage(null);

      try {
        // 1. Trigger the POST request with empty body so the Rails backend seeds from campus-tickets.csv
        await createTicket({}, controller.signal);

        // 2. Then fetch the list and summary right after
        const queryParams: Record<string, any> = { page };
        if (filter.search && filter.search.trim().length > 0) {
          queryParams.search = filter.search.trim();
        }
        if (filter.zone && filter.zone !== '') {
          queryParams.zone = filter.zone;
        }
        if (filter.status && filter.status !== '') {
          queryParams.status = filter.status;
        }
        if (filter.sort && filter.sort !== '') {
          queryParams.sort = filter.sort;
        }

        const [ticketsRes, summaryRes] = await Promise.all([
          listTickets(queryParams, controller.signal),
          getSummary(queryParams, controller.signal),
        ]);

        setTicketList(ticketsRes);
        setSummary(summaryRes);
      } catch (err) {
        const apiError = toApiError(err);
        if (apiError.kind !== 'canceled') {
          setErrorMessage(apiError.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    initializeAndLoad();

    return () => {
      controller.abort();
    };
  }, [filter, page, refreshKey]);

  const handleFilterChange = (key: string, value: string): void => {
    const isReset = key === 'reset' || value === 'reset';
    
    if (isReset) {
      setFilter({
        search: '',
        zone: '',
        status: '',
        sort: filter.sort
      });
      setPage(1);
      return;
    }

    setFilter(prev => ({
      ...prev,
      [key]: value
    }));
    setPage(1);
  };

  const handleTicketCreated = () => {
    setRefreshKey(k => k + 1);
  };

  const handleCloseTicket = async (ticketId: string | number) => {
    setActionError(null);
    try {
      const todayStr = new Date().toISOString().split('T')[0];
      await updateTicket(ticketId, { closed_on: todayStr });
      setRefreshKey(k => k + 1);
    } catch (err) {
      const apiError = toApiError(err);
      if (apiError.kind !== 'canceled') {
        setActionError(apiError.message);
      }
    }
  };

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-4 pb-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0f2d4a]">
            Evidence before action
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Campus service review / API mode
          </p>
        </div>

        <nav className="flex items-center space-x-4">
          <Link to="/" className="text-sm font-medium text-slate-700 hover:text-slate-900">
            Dashboard
          </Link>
          <Link
            to="/create"
            className="inline-flex items-center rounded-md bg-[#0f2d4a] px-3 py-1.5 text-sm font-medium text-white hover:bg-[#1b4b76]"
          >
            New Ticket
          </Link>
        </nav>
      </header>

      {errorMessage && (
        <div className="rounded-md bg-red-50 p-4 text-sm text-red-700 border border-red-200">
          <span className="font-semibold">Error:</span> {errorMessage}
        </div>
      )}

      <Filter handleFilterChange={handleFilterChange} />
      
      <WorkloadSection 
        records={ticketList?.items || []} 
        summary={summary} 
        isLoading={isLoading} 
      />

      {actionError && (
        <div className="rounded-md bg-red-50 p-3 text-sm text-red-700 border border-red-200">
          <span className="font-semibold">Action Error:</span> {actionError}
        </div>
      )}

      <TicketsSection 
        records={ticketList?.items || []} 
        matchingCount={ticketList?.matchingCount}
        onCloseTicket={handleCloseTicket}
      />

      <footer className="space-y-1 border-t border-slate-200 pt-4 text-xs text-slate-600 sm:text-sm">
        <p>
          <span className="font-bold text-slate-800">API Mode Active.</span> Data is served dynamically from the Rails backend.
        </p>
      </footer>
    </main>
  );
}