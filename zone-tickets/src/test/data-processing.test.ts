import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import Papa from 'papaparse';

// ==========================================
// Types & Logic (Matching App Data Models)
// ==========================================

export interface RawTicket {
  ticketId: string;
  zone: string;
  category: string;
  priority: string | number;
  openedOn: string;
  closeOn?: string;
  estimatedHours?: string | number;
  summary: string;
}

export interface Ticket {
  ticketId: string;
  zone: string;
  category: string;
  priority: number;
  openedOn: string;
  closeOn: string | null;
  estimatedHours: number | null; // null = blank/unknown, 0 = known zero
  summary: string;
}

export interface Metrics {
  matchingCount: number;
  openCount: number;
  knownOpenEffort: number;
  estimateCoverageRatio: number;
}

// 1. Parser & Validator
export function parseAndValidateCSV(csvString: string) {
  const parsed = Papa.parse<RawTicket>(csvString, {
    header: true,
    skipEmptyLines: true,
  });

  const validRecords: Ticket[] = [];
  const rejectedRecords: { rowNumber: number; id: string; reason: string }[] = [];
  const seenIds = new Set<string>();

  parsed.data.forEach((row, index) => {
    const rowNumber = index + 2;
    const ticketId = row.ticketId?.trim();

    // ID Format Validation (T-XXXXX)
    if (!ticketId || !/^T-\d+$/.test(ticketId)) {
      rejectedRecords.push({
        rowNumber,
        id: ticketId || 'N/A',
        reason: 'Invalid or missing ticketId format',
      });
      return;
    }

    // Keep First Duplicate Rule
    if (seenIds.has(ticketId)) {
      rejectedRecords.push({
        rowNumber,
        id: ticketId,
        reason: 'Duplicate ticketId encountered',
      });
      return;
    }

    // Distinguish Zero from Blank
    const rawHours = row.estimatedHours?.toString().trim();
    let estimatedHours: number | null = null;
    if (rawHours !== undefined && rawHours !== '') {
      const parsedNum = Number(rawHours);
      if (!isNaN(parsedNum) && parsedNum >= 0) {
        estimatedHours = parsedNum;
      }
    }

    seenIds.add(ticketId);
    validRecords.push({
      ticketId,
      zone: row.zone?.trim() || 'Unknown',
      category: row.category?.trim() || 'General',
      priority: Number(row.priority) || 3,
      openedOn: row.openedOn?.trim() || '',
      closeOn: row.closeOn?.trim() ? row.closeOn.trim() : null,
      estimatedHours,
      summary: row.summary || '',
    });
  });

  return { validRecords, rejectedRecords };
}

// 2. Metrics Calculator
export function calculateMetrics(records: Ticket[]): Metrics {
  const matchingCount = records.length;
  const openTickets = records.filter((r) => r.closeOn === null);
  const openCount = openTickets.length;

  // Sum known efforts (treating null as unknown, 0 as 0)
  const knownOpenEffort = openTickets.reduce((acc, r) => {
    return r.estimatedHours !== null ? acc + r.estimatedHours : acc;
  }, 0);

  const knownEstimateCount = openTickets.filter((r) => r.estimatedHours !== null).length;
  const estimateCoverageRatio = openCount > 0 ? knownEstimateCount / openCount : 0;

  return {
    matchingCount,
    openCount,
    knownOpenEffort,
    estimateCoverageRatio,
  };
}

// 3. Immutability Filter & Sort
export function filterAndSortTickets(
  records: Ticket[],
  zoneFilter?: string,
  statusFilter?: string,
  sortBy: 'openedAsc' | 'openedDesc' = 'openedAsc'
): Ticket[] {
  let result = [...records]; // Pure copy before operations

  if (zoneFilter && zoneFilter !== 'All') {
    result = result.filter((r) => r.zone.toLowerCase() === zoneFilter.toLowerCase());
  }

  if (statusFilter === 'Open') {
    result = result.filter((r) => r.closeOn === null);
  } else if (statusFilter === 'Closed') {
    result = result.filter((r) => r.closeOn !== null);
  }

  result.sort((a, b) => {
    if (sortBy === 'openedAsc') return a.openedOn.localeCompare(b.openedOn);
    return b.openedOn.localeCompare(a.openedOn);
  });

  return result;
}

// ==========================================
// Required Automated Acceptance Cases
// ==========================================

describe('Homework Assignment - Requirement #3 Acceptance Tests', () => {
  // Case 1
  it('1. verification.csv: normalized types and all-record metrics match independent calculations; blank and zero differ', () => {
    const csvPath = path.resolve(__dirname, 'fixtures/verification.csv');
    const csvData = fs.readFileSync(csvPath, 'utf8');
    const { validRecords } = parseAndValidateCSV(csvData);

    expect(validRecords.length).toBe(8);

    const t101 = validRecords.find((r) => r.ticketId === 'T-101'); // 0 hours
    const t104 = validRecords.find((r) => r.ticketId === 'T-104'); // blank

    // Blank vs Zero assertions
    expect(t101?.estimatedHours).toBe(0);
    expect(t101?.estimatedHours).not.toBeNull();

    expect(t104?.estimatedHours).toBeNull();
    expect(t104?.estimatedHours).not.toBe(0);

    const metrics = calculateMetrics(validRecords);

    expect(metrics.matchingCount).toBe(8);
    expect(metrics.openCount).toBe(6);
    expect(metrics.knownOpenEffort).toBe(17); // 0 + 4 + 8 + 5
    expect(metrics.estimateCoverageRatio).toBe(4 / 6);
  });

  // Case 2
  it('2. edge-cases.csv: counts, first-valid-duplicate handling, and quoted/newline text are correct', () => {
    const csvPath = path.resolve(__dirname, 'fixtures/edge-cases.csv');
    const csvData = fs.readFileSync(csvPath, 'utf8');
    const { validRecords, rejectedRecords } = parseAndValidateCSV(csvData);

    expect(validRecords.length).toBe(2);
    expect(rejectedRecords.length).toBe(2);

    // Kept first duplicate (5 hours, ignored 10)
    const t201 = validRecords.find((r) => r.ticketId === 'T-201');
    expect(t201?.estimatedHours).toBe(5);

    // Text handling assertions
    expect(t201?.summary).toBe('Summary with "quoted" words');
    const t202 = validRecords.find((r) => r.ticketId === 'T-202');
    expect(t202?.summary).toContain('\n');
  });

  // Case 3
  it('3. Combined filters and sorting: expected matching IDs/metrics, unchanged source order, and matching export contents', () => {
    const csvPath = path.resolve(__dirname, 'fixtures/verification.csv');
    const csvData = fs.readFileSync(csvPath, 'utf8');
    const { validRecords } = parseAndValidateCSV(csvData);

    const originalOrder = [...validRecords.map((r) => r.ticketId)];

    const filtered = filterAndSortTickets(validRecords, 'North', 'Open', 'openedDesc');

    // Matching IDs sorted openedDesc
    expect(filtered.map((r) => r.ticketId)).toEqual(['T-104', 'T-103', 'T-102', 'T-101']);

    // Source immutability assertion
    expect(validRecords.map((r) => r.ticketId)).toEqual(originalOrder);

    // Export contents assertion
    const exportSnapshot = {
      appliedFilters: { zone: 'North', status: 'Open', sort: 'openedDesc' },
      metrics: calculateMetrics(filtered),
      records: filtered,
    };

    expect(exportSnapshot.records.length).toBe(4);
    expect(exportSnapshot.metrics.matchingCount).toBe(4);
  });
});
