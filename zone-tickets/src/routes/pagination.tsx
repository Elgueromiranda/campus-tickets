import { useState } from 'react';

interface PaginationProps {
  currentPage: number
  totalPages: number
  itemsPerPage?: number
  onPageChange: (page: number) => void
}

export function Pagination({ currentPage, totalPages, itemsPerPage = 50, onPageChange } : PaginationProps) {
  const isFirstPage = currentPage <= 1;
  const isLastPage = currentPage >= totalPages;

  return (
    <div className="flex items-center justify-between pt-2">
      <button
        type="button"
        disabled={isFirstPage}
        onClick={() => onPageChange(currentPage - 1)}
        className={
          isFirstPage
            ? "cursor-not-allowed rounded border border-slate-200 bg-white px-3 py-1.5 text-xs font-normal text-slate-400 sm:text-sm"
            : "rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-normal text-slate-700 shadow-sm transition hover:bg-slate-50 sm:text-sm"
        }
      >
        Previous
      </button>

      <span className="text-xs text-slate-600 sm:text-sm">
        Page {currentPage} of {totalPages} / {itemsPerPage} per page
      </span>

      <button
        type="button"
        disabled={isLastPage}
        onClick={() => {
  onPageChange(currentPage + 1)}}
        className={
          isLastPage
            ? "cursor-not-allowed rounded border border-slate-200 bg-white px-3 py-1.5 text-xs font-normal text-slate-400 sm:text-sm"
            : "rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-normal text-slate-700 shadow-sm transition hover:bg-slate-50 sm:text-sm"
        }
      >
        Next
      </button>
    </div>
  );
}

export function usePagination<T>(items: T[] = [], itemsPerPage = 50) {
  const [currentPage, setCurrentPage] = useState(1);

  // Compute page count dynamically based on the incoming items array
  const totalPages = Math.max(1, Math.ceil(items.length / itemsPerPage));

  // Ensure currentPage doesn't exceed totalPages if items array shrinks
  const validPage = Math.min(currentPage, totalPages);

  // Calculate slice boundaries dynamically on every render
  const startIndex = (validPage - 1) * itemsPerPage;
  const currentItems = items.slice(startIndex, startIndex + itemsPerPage);

  const goToPage = (page: number) => {
    const targetPage = Math.max(1, Math.min(page, totalPages));
    setCurrentPage(targetPage);
  };

  return {
    currentPage: validPage,
    totalPages,
    currentItems,
    startIndex,
    goToPage,
  };
}
