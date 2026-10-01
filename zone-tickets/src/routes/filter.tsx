
export function Filter({handleFilterChange}) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900">Explore the records</h2>
        <button
          type="button"
          className="rounded border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 shadow-sm transition hover:bg-slate-50"
          onClick={(e) => handleFilterChange({reset: "reset"})}
        >
          Reset filters
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="search-input" className="mb-1 block text-xs font-medium text-slate-600">
            Search ID or summary
          </label>
          <div className="relative rounded-md shadow-sm">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <svg className="h-4 w-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
            <input
              id="search-input"
              type="text"
              placeholder="e.g. inspection"
              className="block w-full rounded-md border-slate-300 bg-white py-2 pl-9 text-sm placeholder-slate-400 focus:border-slate-500 focus:ring-slate-500"
              onChange={(e) => handleFilterChange({search: e.target.value})}

            />
          </div>
        </div>

        <div>
          <label htmlFor="zone-select" className="mb-1 block text-xs font-medium text-slate-600">
            Zone
          </label>
          <select
            id="zone-select"
            className="block w-full rounded-md border-slate-300 bg-white py-2 text-sm text-slate-700 focus:border-slate-500 focus:ring-slate-500"
            onChange={(e) => handleFilterChange({zone: e.target.value})}
          >
            <option value="">All zones</option>
            <option value="north">North</option>
            <option value="central">Central</option>
            <option value="south">South</option>
          </select>
        </div>

        <div>
          <label htmlFor="status-select" className="mb-1 block text-xs font-medium text-slate-600">
            Status
          </label>
          <select
            id="status-select"
            className="block w-full rounded-md border-slate-300 bg-white py-2 text-sm text-slate-700 focus:border-slate-500 focus:ring-slate-500"
            onChange={(e) => handleFilterChange({status: e.target.value})}
          >
            <option value="">All statuses</option>
            <option value="open">Open</option>
            <option value="closed">Closed</option>
          </select>
        </div>

        <div>
          <label htmlFor="sort-select" className="mb-1 block text-xs font-medium text-slate-600">
            Sort by
          </label>
          <select
            id="sort-select"
            className="block w-full rounded-md border-slate-300 bg-white py-2 text-sm text-slate-700 focus:border-slate-500 focus:ring-slate-500"
            onChange={(e) => handleFilterChange({sort: e.target.value})}
          >
            <option value="">Oldest opening first</option>
            <option value="newest">Newest opening first</option>
            <option value="estimate-high">Estimate (highest first)</option>
            <option value="priority">Priority</option>
          </select>
        </div>
      </div>
       <div>
       </div>
          {/*   <ul>
        records.map((record) => (
          <tr key={record.ticket_id}>
         <td className="ticket_id">{record.ticket_id}</td>
         <td className="zone">{record.zone}</td>
         <td className="category">{record.category}</td>
         <td className="priority">{record.priority}</td>
         <td className="openedOn">{record.openedOn}</td>
         <td className="closeOn">{record.closeOn}</td>
         <td className="estimatedHours">{record.estimatedHours}</td>
         <td className="summary">{record.summary}</td>
          </tr>
      </ul>*/}
    </section>
  )
}


