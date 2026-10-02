import React, {  useState } from 'react'
import Papa from 'papaparse'
import { createFileRoute } from '@tanstack/react-router'
import { Filter } from './filter'
import { WorkloadSection } from './workload'
import { TicketsSection } from './tickets'
// import { sourceMapsEnabled } from 'process'
// import { SourceTextModule } from 'vm'

export interface CsvRowData {
  [key: string]: string | undefined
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
    zone: row[1] || '',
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
     setFilter(updatedFilter)
    console.log(updatedFilter)
    console.log(filter)
    if (filter.hasOwnProperty("reset") || (filter.search === '' && filter.zone === 'all' && filter.status === 'all' && filter.sort === 'oldest')) {
      setFilteredRecords(csvRecords);
      setFilter({
        search: '',
        zone: 'all',
        status: 'all',
        sort: "oldest"
      });
      console.log("inside")
    } else {
      console.log(filter)
      console.log("outside")
      switch (filter.zone) {
        case "north":
              setFilteredRecords(filteredRecords?.filter(record => record.zone === "north"))
          break;
        case "central":
              setFilteredRecords(filteredRecords?.filter(record => record.zone === "central"))
          break;
        case "south":
              setFilteredRecords(filteredRecords?.filter(record => record.zone === "south"))
          break;

        default:

      }

      switch (filter.status) {
        case "open":
              setFilteredRecords(filteredRecords?.filter(record => !!record.closeOn))
          break;
        case "closed":
              setFilteredRecords(filteredRecords?.filter(record => !record.closeOn))
          break;
        default:

      }

      switch (filter.sort) {
        case 'priority':
          setFilteredRecords([...filteredRecords].sort((a, b) => a.priority - b.priority))
          console.log(filteredRecords)
          break
        default:
      }
      
      console.log(filteredRecords)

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

    Papa.parse<CsvRowData>(file, {
      encoding: 'UTF-8',
      header: true,
      skipEmptyLines: true,
      step: function (results: Papa.ParseStepResult<CsvRowData>, parser: Papa.Parser) {
        const row = results.data as CsvRowData
        const isEmptyRow = Object.values(row).every((value) => value === undefined || value === '')

        if (isEmptyRow) {
          rejectedRows += 1
          return
        }

        if (records.length < MAX_ROWS) {
          records.push(row)
        } else {
          truncatedFlag = true
          parser.abort()
        }
      },
    complete: function () {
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
            record.summary || '',
          ]),
        ).filter((ticket) => Boolean(ticket.openedOn))
         .sort((a, b) => a.openedOn.localeCompare(b.openedOn));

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
      <WorkloadSection />
      <TicketsSection />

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


