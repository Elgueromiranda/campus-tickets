import React, { useState } from 'react'
import Papa from 'papaparse'
import { createFileRoute } from '@tanstack/react-router'
import { Filter } from './filter'
import { WorkloadSection } from './workload'
import { TicketsSection } from './tickets'
import { Temporal } from 'temporal-polyfill';
import DOMPurify from 'dompurify';
// import { sourceMapsEnabled } from 'process'
// import { SourceTextModule } from 'vm'

function isValidDate(date) {
  return date instanceof Date && !Number.isNaN(date.valueOf());
}


export interface CsvRowData {
  [key: string]: string | string
}

export interface TicketRow {
  ticketId: string
  zone: string
  category: string
  priority: number
  openedOn: string
  closeOn: string
  estimatedHours: string
  summary: string
}
export const Priority = {
  HIGH: 1,
  NORMAL: 2,
  LOW: 3,
} as const 

const parsePriority = (priorityStr: string): number => {
  switch (priorityStr.trim().toLowerCase()) {
    case 'high':
      return Priority.HIGH  
    case 'normal':
      return Priority.NORMAL  
    case 'low':
      return Priority.LOW    
    default:
      return Priority.LOW    // Fallback if missing or unexpected
  }
}


const mapTicketRows = (rows: string[][]): TicketRow[] =>
  rows.map((row) => ({
    ticketId: row[0] || '',
    zone: row[1]?.toLowerCase() || '',
    category: row[2] || '',
    priority: parsePriority(row[3] || ''),
    openedOn: row[4] || '',
    closeOn: row[5] || '',
    estimatedHours: row[6] || '',
    summary: row[7] || '',
  }))

export const Route = createFileRoute('/')({
  component: HomePage,
})

function HomePage() {
  const [file, setFile] = useState<File | null>(null)
  const [csvRecords, setCsvRecords] = useState<TicketRow[]>([])
  const [filteredRecords, setFilteredRecords] = useState<TicketRow[]>([])
  const [isTruncated, setIsTruncated] = useState<boolean>(false)
  const [statusMessage, setStatusMessage] = useState('Ready for a file. Start with verification.csv or campus-tickets.csv.')
  const [rejectedCount, setRejectedCount] = useState(0)
  const [isProcessing, setIsProcessing] = useState(false)
  const [filter, setFilter] = useState({
    search: '',
    zone: 'all',
    status: 'all',
    sort: "oldest"
  });
  const MAX_ROWS = 10000

    const handleFilterChange = (key: string, value:string):void => {
     const updatedFilter = {
        ...filter,
          [key]: value
      }

    if (updatedFilter.hasOwnProperty("reset") || (updatedFilter.search === '' && updatedFilter.zone === 'all' && updatedFilter.status === 'all' && updatedFilter.sort === 'oldest')) {
      setFilteredRecords(csvRecords);
      setFilter({
        search: '',
        zone: 'all',
        status: 'all',
        sort: "oldest"
      });
    } else {
 
let result = [...csvRecords];

  if (["north", "central", "south"].includes(updatedFilter.zone)) {
    result = result.filter(record => record.zone === updatedFilter.zone);
  }

  if (updatedFilter.status === "open") {
    result = result.filter(record => !record.closeOn);
  } else if (updatedFilter.status === "closed") {
    result = result.filter(record => !!record.closeOn);
  }

  if (updatedFilter.search && updatedFilter.search.trim().length > 0) {
  const query = updatedFilter.search.trim();
  const queryUpper = query.toUpperCase();
  const queryLower = query.toLowerCase();

  let matches = result.filter(item => 
    item.ticketId && item.ticketId.toUpperCase().includes(queryUpper)
  );

  if (matches.length === 0) {
    matches = result.filter(item => 
      item.summary && item.summary.toLowerCase().includes(queryLower)
    );
  }

  result = matches;
}
  if (updatedFilter.sort === "priority") {
    result.sort((a, b) => a.priority - b.priority);
  }
  setFilteredRecords(result);
  console.log(result)
    }


};

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = event.target.files
    if (!fileList || fileList.length === 0) return

    const file = fileList[0]

    if (!file.name.endsWith('.csv')) {
      alert('Please select a valid .csv file.')
      event.target.value = ''
      return
    }

    if (file.size > 5242880) {
      alert(`File is too large. Maximum allowed size is 5 MiB.`)
      event.target.value = ''
      return
    }

    setFile(file)
    setIsProcessing(true)

    const records: CsvRowData[] = []
    let truncatedFlag = false
    let rejectedRows = 0
    const knownHeaders = [
        "ticket_id",
        "zone",
        "category",
        "priority",
        "opened_on",
        "closed_on",
        "estimated_hours",
        "summary"
      ];
    Papa.parse<CsvRowData>(file, {
      encoding: 'UTF-8',
      header: false,
      skipEmptyLines: 'greedy',
      step: function (results: Papa.ParseStepResult<CsvRowData>, parser: Papa.Parser) {
        if (JSON.stringify(knownHeaders) === JSON.stringify(results.data)) {
          return;
        }

        if (Number(results.data.length) != 8) {
          rejectedRows += 1
           return;
        }

        if (results.errors.length > 0) {
          alert("Invalid csv. Invalid format.")
          return;
        }
        const row = results.data as CsvRowData
        const ticketRegex: RegExp = /^T-\d{5}$/;
        const decimalRegex = /^(-?\d+(\.\d)?)?$/;
        const priority = ["High", "Normal", "Low"]
        const category = ["Access", "Technology", "Comfort"]
        const zone = ["North", "Central", "South"]
        const today = new Date("2026-04-01");
        const csvInjValidation = /^\s*[=+\-@]/;
        if (records.length < MAX_ROWS) {
          if (records.length < 1 || !records.some(record => record[0] === row[0])) {
            if (!ticketRegex.test(row[0]) || 
              !Number.isFinite(Number(row[6])) || 
              Number(row[6]) < 0 || 
              Number(row[6]) > 80 ||
              !decimalRegex.test(row[6]) ||
              !zone.includes(row[1]) ||
              !category.includes(row[2]) ||
              !priority.includes(row[3]) ||
              new Date(row[4]) > today ||
              csvInjValidation.test(row[7]) ||
              row[7].length === 0) {
                rejectedRows += 1
                return;
           }
          try {
            Temporal.PlainDate.from(row[4], { overflow: 'reject' });
          } catch {
            rejectedRows += 1
            return;
          }
          const d1 = new Date(row[4]);
          const d2 = new Date(row[5]);
           if (isValidDate(d1) && isValidDate(d2)) {
              if (d1 > d2) {
                rejectedRows += 1
                return;
              }              
           }
          row[7] = DOMPurify.sanitize(row[7], { ALLOWED_TAGS: [] });
          records.push(row)
          } else {
            rejectedRows += 1
          }
        } else {
          rejectedRows += 1
          truncatedFlag = true
          parser.abort()
        }
      },
    complete: function () {
        console.log(records)
        console.log('Raw parsed CSV rows before TicketRow mapping:', file)
        const mappedTickets: TicketRow[] = mapTicketRows(
           records.map((record) => [
            record.ticket_id || '',
            record.zone || '',
            record.category || '',
            record.priority || '',
            record.opened_on || '',
            record.closed_on || '',
            record.estimated_hours || '',
            record.summary || ''])
        ).filter((ticket) => Boolean(ticket.openedOn))
         .sort((a, b) => a.openedOn.localeCompare(b.openedOn));
         console.log(mappedTickets)
        setRejectedCount(rejectedRows)
        setIsTruncated(truncatedFlag)
        setCsvRecords(mappedTickets)
        setFilteredRecords(mappedTickets)
        setIsProcessing(false)
        setStatusMessage(
          `Loaded ${file.name}: ${records.length.toLocaleString()} accepted, ${rejectedRows.toLocaleString()} rejected.`,
        )
        console.log(`Ingested ${records.length} rows.`)
      },
      error: function (error: Error) {
        console.error('Error parsing CSV:', error)
        setIsProcessing(false)
      },
    })
  }



  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-4 pb-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0f2d4a]">
            Evidence before action
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Campus service review / synthetic coursework data
          </p>
        </div>
        <div className="flex items-center">
          <button
            type="button"
            className="inline-flex items-center justify-center rounded-md bg-[#0f2d4a] px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors duration-150 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2"
          >
            Download analysis
          </button>
        </div>
      </header>

      <section className="space-y-5 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Load a local dataset</h2>
              <p className="mt-1 text-sm text-slate-600">
                Use a supplied CSV. Records are read in this tab, never uploaded.
              </p>
            </div>

            <div className="space-y-1.5 md:pl-4">
              <label className="block text-sm font-medium text-slate-700">Choose CSV file</label>
              <div className="flex items-center space-x-3">
                <label className="inline-flex cursor-pointer items-center justify-center rounded bg-slate-700 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-slate-800">
                  <span>Choose File</span>
                  <input
                    id="csv-upload"
                    type="file"
                    accept=".csv, text/csv"
                    onChange={handleFileChange}
                    required
                    className="sr-only"
                  />
                </label>
                <span className="text-sm text-slate-600">
                  {file ? file.name : 'No file chosen'}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                UTF-8 CSV, up to 5 MiB and 10,000 records.
              </p>
            </div>
          </div>


          {!file && (
            <div className="space-y-1.5 text-sm">
              <p className="text-slate-600">{statusMessage}</p>
            </div>
          )}

          {file && !isProcessing && (
            <div className="space-y-1.5 text-sm">
              {file && !isProcessing ? (
                <>
                  <p className="text-slate-600">{statusMessage}</p>
                  <hr className="border-t border-slate-200" />
                  <div className="text-slate-900">
                    <span className="font-semibold">Active dataset:</span>{' '}
                    {file.name}
                    <div className="font-medium text-slate-800">
                      {csvRecords.length.toLocaleString()} accepted / {rejectedCount.toLocaleString()} rejected
                    </div>
                  </div>

                  {isTruncated && (
                    <p className="mt-2 font-medium text-amber-600">
                      ⚠️ File exceeded 10,000 rows. The extra rows were automatically discarded.
                    </p>
                  )}
                </>
              ) : (
                <p className="text-slate-600">{statusMessage}</p>
              )}
            </div>
          )}


      </section>

      <Filter handleFilterChange={handleFilterChange} />
      <WorkloadSection  records={filteredRecords} filter={filter.zone} />
      <TicketsSection records={filteredRecords} />

      <footer className="space-y-1 border-t border-slate-200 pt-4 text-xs text-slate-600 sm:text-sm">
        <p>
          <span className="font-bold text-slate-800">This session is temporary.</span> Reloading closes the analysis. Download first to keep its evidence; the JSON is not a restorable session backup.
        </p>
        <p className="text-slate-500">
          Files and settings stay in memory. No data upload, account, or saved browser storage.
        </p>
      </footer>
    </main>
  )
}


