import React, { useEffect, useRef, useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { 
  listTickets, 
  getSummary, 
  createTicket,
  updateTicket,
  checkHealth,
  toApiError,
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
  const queryClient = useQueryClient();
  const hasStartedSeeding = useRef(false);
  const [filter, setFilter] = useState({
    search: '',
    zone: '',
    status: '',
    sort: ''
  });
  const [page, setPage] = useState(1);
  const seedMutation = useMutation({
    mutationFn: () => createTicket({}),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['tickets'] }),
        queryClient.invalidateQueries({ queryKey: ['summary'] }),
      ]);
    },
  });

  useEffect(() => {
    if (!hasStartedSeeding.current) {
      hasStartedSeeding.current = true;
      seedMutation.mutate();
    }
  }, [seedMutation.mutate]);

  const getQueryParams = (includePage: boolean): Record<string, string | number> => {
    const queryParams: Record<string, string | number> = {};
    const search = filter.search.trim();
    if (includePage) queryParams.page = page;
    if (search) queryParams.search = search;
    if (filter.zone) queryParams.zone = filter.zone;
    if (filter.status) queryParams.status = filter.status;
    if (filter.sort) queryParams.sort = filter.sort;
    return queryParams;
  };

  const ticketsQuery = useQuery({
    queryKey: ['tickets', page, filter],
    queryFn: ({ signal }) => listTickets(getQueryParams(true), signal),
    enabled: seedMutation.isSuccess,
  });

  const summaryQuery = useQuery({
    queryKey: ['summary', filter],
    queryFn: ({ signal }) => getSummary(getQueryParams(false), signal),
    enabled: seedMutation.isSuccess,
  });

  const closeTicketMutation = useMutation({
    mutationFn: ({ ticketId, closedOn }: { ticketId: string | number; closedOn: string }) =>
      updateTicket(ticketId, { closed_on: closedOn }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['tickets'] }),
        queryClient.invalidateQueries({ queryKey: ['summary'] }),
      ]);
    },
  });

  const handleTicketCreated = () => {
    void Promise.all([
      queryClient.invalidateQueries({ queryKey: ['tickets'] }),
      queryClient.invalidateQueries({ queryKey: ['summary'] }),
    ]);
  };

  const handleCloseTicket = (ticketId: string | number) => {
    const closedOn = new Date().toISOString().split('T')[0];
    if (closedOn) closeTicketMutation.mutate({ ticketId, closedOn });
  };

  const ticketList = ticketsQuery.data;
  const summary = summaryQuery.data;
  const isLoading = seedMutation.isPending || ticketsQuery.isLoading || summaryQuery.isLoading;
  const rawError = seedMutation.error || ticketsQuery.error || summaryQuery.error || closeTicketMutation.error;
  const errorMessage = rawError ? toApiError(rawError).message : null;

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