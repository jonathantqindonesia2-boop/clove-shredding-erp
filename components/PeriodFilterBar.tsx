'use client';

import React from 'react';
import { Calendar, Download, RotateCcw } from 'lucide-react';

export type PeriodFilterMode = 'ALL' | 'MONTH' | 'RANGE';

export interface PeriodFilterState {
  mode: PeriodFilterMode;
  month: string; // YYYY-MM
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
}

export const DEFAULT_PERIOD_FILTER: PeriodFilterState = {
  mode: 'ALL',
  month: new Date().toISOString().slice(0, 7),
  startDate: '',
  endDate: '',
};

/**
 * Mencocokkan string tanggal (YYYY-MM-DD atau YYYY-MM-DD HH:mm:ss) dengan filter periode.
 */
export function matchesPeriodFilter(
  dateStr: string | undefined | null,
  filter: PeriodFilterState
): boolean {
  if (filter.mode === 'ALL') return true;
  if (!dateStr) return false;

  const cleanDate = dateStr.trim().slice(0, 10); // YYYY-MM-DD
  if (filter.mode === 'MONTH') {
    if (!filter.month) return true;
    return cleanDate.startsWith(filter.month);
  }

  if (filter.mode === 'RANGE') {
    if (filter.startDate && cleanDate < filter.startDate) return false;
    if (filter.endDate && cleanDate > filter.endDate) return false;
    return true;
  }

  return true;
}

/**
 * Helper untuk menarik/mengunduh data hasil filter ke format CSV.
 */
export function downloadCsv(
  filename: string,
  headers: string[],
  rows: (string | number | boolean | undefined | null)[][]
) {
  const escapeCell = (val: string | number | boolean | undefined | null) => {
    const str = val === undefined || val === null ? '' : String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvContent =
    '\uFEFF' +
    [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

interface PeriodFilterBarProps {
  value: PeriodFilterState;
  onChange: (next: PeriodFilterState) => void;
  totalCount?: number;
  filteredCount?: number;
  label?: string;
  onExportCsv?: () => void;
  exportLabel?: string;
}

export default function PeriodFilterBar({
  value,
  onChange,
  totalCount,
  filteredCount,
  label = 'Filter Periode',
  onExportCsv,
  exportLabel = 'Tarik Data (CSV)',
}: PeriodFilterBarProps) {
  const currentMonth = new Date().toISOString().slice(0, 7);

  const handleModeChange = (mode: PeriodFilterMode) => {
    onChange({
      ...value,
      mode,
      month: value.month || currentMonth,
    });
  };

  const handleReset = () => {
    onChange({
      mode: 'ALL',
      month: currentMonth,
      startDate: '',
      endDate: '',
    });
  };

  return (
    <div className="bg-white/95 backdrop-blur-xs border border-slate-200 rounded-2xl px-4 py-3 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5 text-slate-700 font-bold mr-1">
          <Calendar className="h-4 w-4 text-emerald-600" />
          <span>{label}:</span>
        </div>

        {/* Mode Selector */}
        <div className="inline-flex rounded-xl bg-slate-100 p-0.5 border border-slate-200">
          <button
            type="button"
            onClick={() => handleModeChange('ALL')}
            className={`px-2.5 py-1 rounded-lg font-semibold transition ${
              value.mode === 'ALL'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Semua
          </button>
          <button
            type="button"
            onClick={() => handleModeChange('MONTH')}
            className={`px-2.5 py-1 rounded-lg font-semibold transition ${
              value.mode === 'MONTH'
                ? 'bg-white text-emerald-700 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Per Bulan
          </button>
          <button
            type="button"
            onClick={() => handleModeChange('RANGE')}
            className={`px-2.5 py-1 rounded-lg font-semibold transition ${
              value.mode === 'RANGE'
                ? 'bg-white text-blue-700 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Rentang Tanggal
          </button>
        </div>

        {/* Month Picker */}
        {value.mode === 'MONTH' && (
          <input
            type="month"
            value={value.month}
            onChange={(e) => onChange({ ...value, month: e.target.value })}
            className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          />
        )}

        {/* Date Range Pickers */}
        {value.mode === 'RANGE' && (
          <div className="flex flex-wrap items-center gap-1.5">
            <input
              type="date"
              value={value.startDate}
              onChange={(e) => onChange({ ...value, startDate: e.target.value })}
              aria-label="Tanggal Mulai"
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
            <span className="text-slate-400 font-semibold">s/d</span>
            <input
              type="date"
              value={value.endDate}
              onChange={(e) => onChange({ ...value, endDate: e.target.value })}
              aria-label="Tanggal Selesai"
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
          </div>
        )}

        {/* Quick Preset */}
        <button
          type="button"
          onClick={() =>
            onChange({
              ...value,
              mode: 'MONTH',
              month: currentMonth,
            })
          }
          className="px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold border border-emerald-200 transition"
        >
          Bulan Ini
        </button>

        {value.mode !== 'ALL' && (
          <button
            type="button"
            onClick={handleReset}
            title="Reset Filter Periode"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 font-medium transition"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2.5">
        {typeof filteredCount === 'number' && typeof totalCount === 'number' && (
          <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
            Menampilkan <strong className="text-slate-800">{filteredCount}</strong> dari{' '}
            <strong className="text-slate-800">{totalCount}</strong> data
          </span>
        )}

        {onExportCsv && (
          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold transition shadow-2xs active:scale-95"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{exportLabel}</span>
          </button>
        )}
      </div>
    </div>
  );
}
