import React, { useState } from 'react'
import Papa from 'papaparse'
import { createFileRoute } from '@tanstack/react-router'
import { RecordsSection } from './records'
import { WorkloadSection } from './workload'
import { TicketsSection } from './tickets'

interface CsvRowData {
  [key: string]: string | undefined
}

export interface TicketRow {
  ticketId: string
  zone: string
  category: string
  priority: string
  openedOn: string
  closeOn: string
  estimatedHours: string
  summary: string
}

const mapTicketRows = (rows: string[][]): TicketRow[] =>
  rows.map((row) => ({
    ticketId: row[0] || '',
    zone: row[1] || '',
    category: row[2] || '',
    priority: row[3] || '',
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
  const [parsedRows, setParsedRows] = useState<CsvRowData[]>([])
  const [isTruncated, setIsTruncated] = useState<boolean>(false)
  const [statusMessage, setStatusMessage] = useState('Ready for a file. Start with verification.csv or campus-tickets.csv.')
  const [rejectedCount, setRejectedCount] = useState(0)
  const [isProcessing, setIsProcessing] = useState(false)

  const MAX_ROWS = 10000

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

    const rowsCollected: CsvRowData[] = []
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

        if (rowsCollected.length < MAX_ROWS) {
          rowsCollected.push(row)
        } else {
          truncatedFlag = true
          parser.abort()
        }
      },
    complete: function () {
        console.log('Raw parsed CSV rows before TicketRow mapping:', file)
        const mappedTickets: TicketRow[] = mapTicketRows(
          rowsCollected.map((row) => [
            row.ticket_id || '',
            row.zone || '',
            row.category || '',
            row.priority || '',
            row.opened_on || '',
            row.closed_on || '',
            row.estimated_hours || '',
            row.summary || '',
          ]),
        )
        //"North", "Central", "South"

        setRejectedCount(rejectedRows)
        setParsedRows(rowsCollected)
        setIsTruncated(truncatedFlag)
        setIsProcessing(false)
        setStatusMessage(
          `Loaded ${file.name}: ${rowsCollected.length.toLocaleString()} accepted, ${rejectedRows.toLocaleString()} rejected.`,
        )
        console.log('Mapped TicketRow data received:', mappedTickets)
        console.log(`Ingested ${rowsCollected.length} rows.`)
      },
      error: function (error: Error) {
        console.error('Error parsing CSV:', error)
        setIsProcessing(false)
      },
    })
  }

  const handleFormSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    alert('Form validated by HTML and submitted successfully!')
    console.log('Data to submit:', parsedRows)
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
        <form onSubmit={handleFormSubmit} className="space-y-5">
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
                      {parsedRows.length.toLocaleString()} accepted / {rejectedCount.toLocaleString()} rejected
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

          <button
            type="submit"
            className="inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            Submit CSV Data
          </button>
        </form>
      </section>

      <RecordsSection onFilterChange={setFilter} />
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


function setFilter() {
  console.log("Hello, World!");
} 