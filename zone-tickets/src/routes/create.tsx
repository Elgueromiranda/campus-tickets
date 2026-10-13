import React from 'react';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { CreateTicketForm } from './create-ticket-form';

export const Route = createFileRoute('/create')({
  component: CreateTicketPage,
});

function CreateTicketPage() {
  const navigate = useNavigate();

  const handleSuccess = () => {
    // Optionally navigate back to home or list view after successful creation
    navigate({ to: '/' });
  };

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-[#0f2d4a]">
          New Campus Ticket
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Submit a new service ticket to the Rails backend API.
        </p>
      </header>

      <CreateTicketForm onTicketCreated={handleSuccess} />
    </main>
  );
}

export default CreateTicketPage;
