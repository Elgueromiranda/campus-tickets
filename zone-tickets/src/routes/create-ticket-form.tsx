import React, { useState } from 'react';
import { createTicket, toApiError, type Ticket } from '../api/client';

interface CreateTicketFormProps {
  onTicketCreated: () => void;
}

export function CreateTicketForm({ onTicketCreated }: CreateTicketFormProps) {
  // Form state (preserved on failure)
  const [formData, setFormData] = useState({
    ticket_id: '',
    zone: 'North',
    category: 'Technology',
    priority: 'Normal',
    opened_on: new Date().toISOString().split('T')[0],
    estimated_hours: '',
    summary: '',
  });

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [createdLocation, setCreatedLocation] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear specific field error on change
    if (fieldErrors[name]) {
      setFieldErrors(prev => {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFieldErrors({});
    setBannerError(null);
    setCreatedLocation(null);

    try {
      const payload: Partial<Ticket> = {
        ticket_id: formData.ticket_id.trim(),
        zone: formData.zone,
        category: formData.category,
        priority: formData.priority,
        opened_on: formData.opened_on,
        closed_on: null,
        estimated_hours: formData.estimated_hours ? Number(formData.estimated_hours) : null,
        summary: formData.summary.trim(),
      };

      const { location } = await createTicket(payload);
      if (location) {
        setCreatedLocation(location);
      }

      // Reset form on success
      setFormData({
        ticket_id: '',
        zone: 'North',
        category: 'Technology',
        priority: 'Normal',
        opened_on: new Date().toISOString().split('T')[0],
        estimated_hours: '',
        summary: '',
      });

      onTicketCreated();
    } catch (err) {
      const apiError = toApiError(err);

      // Canceled requests: do nothing at all
      if (apiError.kind === 'canceled') {
        return;
      }

      // Handle 400 Bad Request field-level errors
      if (apiError.status === 400 && apiError.details) {
        const errorsMap: Record<string, string> = {};
        if (Array.isArray(apiError.details)) {
          apiError.details.forEach((errObj: any) => {
            if (errObj.field && errObj.reason) {
              errorsMap[errObj.field] = errObj.reason;
            } else if (errObj.reason) {
              setBannerError(errObj.reason);
            }
          });
        } else if (typeof apiError.details === 'object') {
          for (const [field, reasons] of Object.entries(apiError.details)) {
            errorsMap[field] = Array.isArray(reasons) ? reasons[0] : (reasons as any);
          }
        }
        setFieldErrors(errorsMap);
      }
      // Handle 403 / 409 Conflict or other HTTP server messages
      else if (apiError.status === 403 || apiError.status === 409 || apiError.status === 400) {
        setBannerError(apiError.message);
      }
      // Handle Network, Timeout, or generic errors based on exact specifications
      else {
        setBannerError(apiError.message);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-[#0f2d4a] mb-4">Create New Ticket</h2>

      {bannerError && (
        <div className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700 border border-red-200">
          <span className="font-semibold">Error:</span> {bannerError}
        </div>
      )}

      {createdLocation && (
        <div className="mb-4 rounded-md bg-green-50 p-3 text-sm text-green-700 border border-green-200">
          <span className="font-semibold">Success!</span> Ticket created. Location header: <code className="font-mono">{createdLocation}</code>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-700">Ticket ID (e.g., T-12345)</label>
            <input
              type="text"
              name="ticket_id"
              value={formData.ticket_id}
              onChange={handleChange}
              placeholder="T-00000"
              className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none"
              required
            />
            {fieldErrors.ticket_id && <p className="mt-1 text-xs text-red-600">{fieldErrors.ticket_id}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">Zone</label>
            <select
              name="zone"
              value={formData.zone}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none"
            >
              <option value="North">North</option>
              <option value="Central">Central</option>
              <option value="South">South</option>
            </select>
            {fieldErrors.zone && <p className="mt-1 text-xs text-red-600">{fieldErrors.zone}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">Category</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none"
            >
              <option value="Access">Access</option>
              <option value="Technology">Technology</option>
              <option value="Comfort">Comfort</option>
            </select>
            {fieldErrors.category && <p className="mt-1 text-xs text-red-600">{fieldErrors.category}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">Priority</label>
            <select
              name="priority"
              value={formData.priority}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none"
            >
              <option value="High">High</option>
              <option value="Normal">Normal</option>
              <option value="Low">Low</option>
            </select>
            {fieldErrors.priority && <p className="mt-1 text-xs text-red-600">{fieldErrors.priority}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">Opened On</label>
            <input
              type="date"
              name="opened_on"
              value={formData.opened_on}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none"
              required
            />
            {fieldErrors.opened_on && <p className="mt-1 text-xs text-red-600">{fieldErrors.opened_on}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">Estimated Hours (Optional)</label>
            <input
              type="number"
              step="0.1"
              name="estimated_hours"
              value={formData.estimated_hours}
              onChange={handleChange}
              placeholder="e.g., 4.5"
              className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none"
            />
            {fieldErrors.estimated_hours && <p className="mt-1 text-xs text-red-600">{fieldErrors.estimated_hours}</p>}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700">Summary / Description</label>
          <textarea
            name="summary"
            value={formData.summary}
            onChange={handleChange}
            rows={3}
            placeholder="Describe the issue..."
            className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none"
            required
          />
          {fieldErrors.summary && <p className="mt-1 text-xs text-red-600">{fieldErrors.summary}</p>}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex justify-center rounded-md border border-transparent bg-[#0f2d4a] px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-[#1b4b76] focus:outline-none disabled:opacity-50"
        >
          {isSubmitting ? 'Creating...' : 'Create Ticket'}
        </button>
      </form>
    </div>
  );
}

export default CreateTicketForm;
