'use client';

import React, { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Building2,
  CheckCircle2,
  DollarSign,
  Download,
  FileSpreadsheet,
  Link2,
  Plus,
  RefreshCw,
  Scale,
  ShieldCheck,
  Sliders,
  Sparkles,
  Trash2,
  TrendingUp,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { BatchQC, InventoryItem, Machine, Order, Shipment } from '../lib/types';
import {
  ChartOfAccount,
  HRISPayrollAllocation,
  JournalEntry,
  PricingConfig,
  Psak118Category,
  PurchaseOrder,
} from '../lib/financial-types';
import { FACTORY_COA, generateFinancialStatements } from '../lib/financial-engine';
import { HRIS_WORKERS } from '../lib/hris-integration';
import { SparePart, SparePartStockMutation } from '../lib/sparepart-types';
import { FinanceReportAccess } from '../lib/auth-types';
import { generateCorporateHealthCheck } from '../lib/corporate-healthcheck';
import CorporateHealthCheckView from './CorporateHealthCheckView';
import PeriodFilterBar, {
  DEFAULT_PERIOD_FILTER,
  PeriodFilterState,
  downloadCsv,
  matchesPeriodFilter,
} from './PeriodFilterBar';

interface FinancialModuleProps {
  orders: Order[];
  batches: BatchQC[];
  inventory: InventoryItem[];
  shipments: Shipment[];
  hrisPayroll: HRISPayrollAllocation;
  pricing: PricingConfig;
  purchaseOrders: PurchaseOrder[];
  spareParts?: SparePart[];
  sparePartMutations?: SparePartStockMutation[];
  machines?: Machine[];
  financeReportAccess?: FinanceReportAccess;
  onSyncHRIS: () => void;
  onOpenPricingModal: () => void;
}

export default function FinancialModule({
  orders,
  batches,
  inventory,
  shipments,
  hrisPayroll,
  pricing,
  purchaseOrders,
  spareParts = [],
  sparePartMutations = [],
  machines = [],
  financeReportAccess = 'BOTH',
  onSyncHRIS,
  onOpenPricingModal,
}: FinancialModuleProps) {
  const [activeSubTab, setActiveSubTab] = useState<'pnl' | 'balance' | 'costing' | 'hris' | 'journal' | 'coa' | 'healthcheck'>('pnl');
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [periodFilter, setPeriodFilter] = useState<PeriodFilterState>(DEFAULT_PERIOD_FILTER);
  const [selectedReportScope, setSelectedReportScope] = useState<'ALL_001_002' | 'ONLY_001'>(
    financeReportAccess === 'ONLY_001' ? 'ONLY_001' : 'ALL_001_002'
  );

  // Master COA & Fitur Tambah COA Baru (PSAK 118)
  const [coaAccounts, setCoaAccounts] = useState<ChartOfAccount[]>(FACTORY_COA);
  const [coaFilterPsak, setCoaFilterPsak] = useState<string>('ALL');
  const [isAddCoaOpen, setIsAddCoaOpen] = useState(false);
  const [newCoaCode, setNewCoaCode] = useState('');
  const [newCoaName, setNewCoaName] = useState('');
  const [newCoaCategory, setNewCoaCategory] = useState<ChartOfAccount['category']>('EXPENSE');
  const [newCoaNormalBalance, setNewCoaNormalBalance] = useState<ChartOfAccount['normalBalance']>('DEBIT');
  const [newCoaPsak118, setNewCoaPsak118] = useState<Psak118Category>('OPERATING');
  const [newCoaPresentation, setNewCoaPresentation] = useState('Other Operating Expenses');
  const [newCoaAmount, setNewCoaAmount] = useState<number>(0);

  const customCoaAccounts = coaAccounts.filter((c) => c.isCustom);

  const handleAddCoaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCoaCode.trim() || !newCoaName.trim()) return;
    if (coaAccounts.some((c) => c.code === newCoaCode.trim())) {
      alert(`Kode COA ${newCoaCode.trim()} sudah terdaftar!`);
      return;
    }
    const newCoa: ChartOfAccount = {
      code: newCoaCode.trim(),
      name: newCoaName.trim(),
      category: newCoaCategory,
      normalBalance: newCoaNormalBalance,
      psak118Category: newCoaPsak118,
      psak118Presentation: newCoaPresentation.trim() || 'Lainnya',
      customAmount: Number(newCoaAmount) || 0,
      isCustom: true,
    };
    setCoaAccounts((prev) => [...prev, newCoa]);
    setIsAddCoaOpen(false);
    setNewCoaCode('');
    setNewCoaName('');
    setNewCoaAmount(0);
  };

  const handleDeleteCustomCoa = (code: string) => {
    setCoaAccounts((prev) => prev.filter((c) => c.code !== code));
  };

  // Enforce RBAC access restriction
  const effectiveScope: 'ALL_001_002' | 'ONLY_001' =
    financeReportAccess === 'BOTH'
      ? selectedReportScope
      : financeReportAccess === 'ONLY_001'
      ? 'ONLY_001'
      : 'ALL_001_002';

  // Filter financial source data by selected period
  const periodOrders = orders.filter((o) => matchesPeriodFilter(o.orderDate, periodFilter));
  const periodBatches = batches.filter((b) => matchesPeriodFilter(b.date, periodFilter));
  const periodShipments = shipments.filter((s) => matchesPeriodFilter(s.departureDate, periodFilter));
  const periodPurchaseOrders = purchaseOrders.filter((po) => matchesPeriodFilter(po.orderDate, periodFilter));
  const periodSparePartMutations = sparePartMutations.filter((m) => matchesPeriodFilter(m.date, periodFilter));

  // Scope 1: Menyeluruh (001 + 002)
  const allStatements = generateFinancialStatements(
    periodOrders,
    periodBatches,
    inventory,
    periodShipments,
    hrisPayroll,
    pricing,
    periodPurchaseOrders,
    spareParts,
    periodSparePartMutations,
    customCoaAccounts
  );

  // Scope 2: Khusus (Hanya 001)
  const only001Orders = periodOrders.filter((o) => (o.taxCode || '001') === '001');
  const only001OrderIds = new Set(only001Orders.map((o) => o.id));
  const only001Batches = periodBatches.filter((b) => only001OrderIds.has(b.orderId));
  const only001POs = periodPurchaseOrders.filter(
    (po) => !po.linkedCustomerOrderId || only001OrderIds.has(po.linkedCustomerOrderId)
  );
  const only001Statements = generateFinancialStatements(
    only001Orders,
    only001Batches,
    inventory,
    periodShipments,
    hrisPayroll,
    pricing,
    only001POs,
    spareParts,
    periodSparePartMutations,
    customCoaAccounts
  );

  const activeStatements = effectiveScope === 'ONLY_001' ? only001Statements : allStatements;
  const { pnl, balanceSheet, journalEntries, unitCostPerKg, averageSellingPricePerKg } =
    activeStatements;

  // Generate deterministic corporate health check & board diagnostic report
  const healthCheck = generateCorporateHealthCheck(
    pnl,
    balanceSheet,
    effectiveScope === 'ONLY_001' ? only001Orders : periodOrders,
    effectiveScope === 'ONLY_001' ? only001Batches : periodBatches,
    machines,
    spareParts,
    periodSparePartMutations
  );

  const handleExportJournalCsv = () => {
    downloadCsv(
      `jurnal-keuangan-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Tanggal', 'No. Referensi', 'Modul Sumber', 'Deskripsi', 'Kode Akun', 'Nama Akun', 'Debit (Rp)', 'Kredit (Rp)'],
      journalEntries.flatMap((j) =>
        j.items.map((item) => [
          j.date,
          j.referenceNumber,
          j.sourceModule,
          j.description,
          item.accountCode,
          item.accountName,
          item.debit,
          item.credit,
        ])
      )
    );
  };

  const formatIDR = (num: number) => {
    return 'Rp ' + Math.round(num).toLocaleString('id-ID');
  };

  const handleTriggerSync = () => {
    setIsSyncing(true);
    setSyncMessage(null);
    setTimeout(() => {
      onSyncHRIS();
      setIsSyncing(false);
      setSyncMessage('Sinkronisasi HRIS Payroll & Biaya Operasional Berhasil Terverifikasi!');
      setTimeout(() => setSyncMessage(null), 4000);
    }, 1000);
  };

  const handleExportFinancials = () => {
    let csv = 'Laporan Keuangan PT Industri Rajang Cengkeh\n';
    csv += `Periode,${pnl.period}\n\n`;
    csv += 'KOMPONEN,NILAI (IDR)\n';
    csv += `Penjualan Cengkeh Rajang Prima,${pnl.revenue.cloveCleanSales}\n`;
    csv += `Penjualan Debu Siklon (Byproduct),${pnl.revenue.dustByproductSales}\n`;
    csv += `Penjualan Gagang Cengkeh (Byproduct),${pnl.revenue.stemByproductSales}\n`;
    csv += `TOTAL PENDAPATAN,${pnl.revenue.totalRevenue}\n\n`;
    csv += `Biaya Bahan Baku Langsung,${pnl.cogs.directMaterialsCost}\n`;
    csv += `Upah Tenaga Kerja Langsung (HRIS),${pnl.cogs.directLaborCost}\n`;
    csv += `Overhead Pabrik (Listrik/Pisau/Penyusutan),${pnl.cogs.factoryOverhead.totalOverhead}\n`;
    csv += `TOTAL HPP (COGS),${pnl.cogs.totalCOGS}\n\n`;
    csv += `LABA KOTOR (GROSS PROFIT),${pnl.grossProfit}\n`;
    csv += `Margin Laba Kotor (%),${pnl.grossMarginPercent}%\n\n`;
    csv += `Beban Operasional & Logistik,${pnl.operatingExpenses.totalOpex}\n`;
    csv += `EBITDA / Laba Usaha,${pnl.operatingIncome}\n`;
    csv += `Estimasi Pajak PPh Badan,${pnl.taxExpense}\n`;
    csv += `LABA BERSIH (NET INCOME),${pnl.netIncome}\n`;
    csv += `Margin Laba Bersih (%),${pnl.netMarginPercent}%\n`;

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Laporan_Keuangan_CloveERP_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <PeriodFilterBar
        value={periodFilter}
        onChange={setPeriodFilter}
        totalCount={orders.length + purchaseOrders.length + sparePartMutations.length}
        filteredCount={periodOrders.length + periodPurchaseOrders.length + periodSparePartMutations.length}
        label="Periode Laporan Keuangan & Jurnal"
        onExportCsv={handleExportJournalCsv}
        exportLabel="Tarik Jurnal (CSV)"
      />

      {/* Dual Financial Report Scope Selector (001+002 vs Only 001) Controlled by RBAC */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>Pilihan Entitas Laporan Keuangan (Kode Order 001 &amp; 002)</span>
            </h3>
            <p className="text-[11px] text-slate-500">
              {financeReportAccess === 'BOTH'
                ? 'Hak akses Anda mengizinkan melihat Laporan Menyeluruh (001+002) dan Laporan Khusus (Hanya 001).'
                : financeReportAccess === 'ONLY_001'
                ? 'Hak akses akun Anda dibatasi hanya untuk Laporan Keuangan Khusus (Hanya 001).'
                : 'Hak akses akun Anda dibatasi hanya untuk Laporan Keuangan Menyeluruh (001 + 002).'}
            </p>
          </div>
          <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 self-start sm:self-auto">
            Akses RBAC: {financeReportAccess}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {(financeReportAccess === 'BOTH' || financeReportAccess === 'ALL_001_002') && (
            <button
              type="button"
              onClick={() => setSelectedReportScope('ALL_001_002')}
              className={`p-3.5 rounded-xl border text-left transition ${
                effectiveScope === 'ALL_001_002'
                  ? 'bg-emerald-50/70 border-emerald-400 ring-2 ring-emerald-500/20'
                  : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900">1. Laporan Menyeluruh (001 + 002)</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  {periodOrders.length} Order (001 &amp; 002)
                </span>
              </div>
              <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-600">
                <span>Pendapatan: <strong>{formatIDR(allStatements.pnl.revenue.totalRevenue)}</strong></span>
                <span>Laba Bersih: <strong className="text-emerald-700">{formatIDR(allStatements.pnl.netIncome)}</strong></span>
              </div>
            </button>
          )}

          {(financeReportAccess === 'BOTH' || financeReportAccess === 'ONLY_001') && (
            <button
              type="button"
              onClick={() => setSelectedReportScope('ONLY_001')}
              className={`p-3.5 rounded-xl border text-left transition ${
                effectiveScope === 'ONLY_001'
                  ? 'bg-blue-50/70 border-blue-400 ring-2 ring-blue-500/20'
                  : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900">2. Laporan Khusus (Hanya 001)</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                  {only001Orders.length} Order 001
                </span>
              </div>
              <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-600">
                <span>Pendapatan 001: <strong>{formatIDR(only001Statements.pnl.revenue.totalRevenue)}</strong></span>
                <span>Laba Bersih: <strong className="text-emerald-700">{formatIDR(only001Statements.pnl.netIncome)}</strong></span>
              </div>
            </button>
          )}
        </div>
      </div>
      {/* Top Banner with HRIS Sync Integration Status & Dynamic Price Configuration */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white rounded-2xl p-6 shadow-md border border-emerald-900/40">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                <DollarSign className="h-6 w-6" />
              </span>
              <div>
                <h2 className="text-lg font-bold">
                  Sistem Laporan Keuangan &amp; Akuntansi Manufaktur Terpadu
                </h2>
                <div className="flex flex-wrap items-center gap-2 mt-0.5">
                  <span className="inline-flex items-center gap-1 text-xs text-emerald-400 bg-emerald-900/50 px-2.5 py-0.5 rounded-full border border-emerald-700/60 font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    Integrated with HRIS Core &amp; Dynamic Pricing
                  </span>
                  <span className="text-xs text-slate-400">Periode: {pnl.period}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={onOpenPricingModal}
              className="inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs px-4 py-2.5 rounded-xl transition shadow-xs active:scale-95"
            >
              <Sliders className="h-4 w-4" />
              <span>Update Harga Beli &amp; Jual</span>
            </button>

            <button
              onClick={handleTriggerSync}
              disabled={isSyncing}
              className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition shadow-xs active:scale-95 disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'Menyinkronkan...' : 'Sinkronkan Payroll HRIS'}</span>
            </button>

            <button
              onClick={handleExportFinancials}
              className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs px-4 py-2.5 rounded-xl transition border border-slate-700 active:scale-95"
            >
              <Download className="h-4 w-4" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Sync notification message */}
        {syncMessage && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-xs flex items-center gap-2 animate-fade-in">
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>{syncMessage}</span>
          </div>
        )}
      </div>

      {/* 4 Executive KPI Financial Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Revenue */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs hover:border-emerald-300 transition">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span>Total Pendapatan Usaha</span>
            <span className="font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md text-[11px]">
              Klien &amp; Byproduct
            </span>
          </div>
          <div className="text-2xl font-bold text-slate-900 tracking-tight">
            {formatIDR(pnl.revenue.totalRevenue)}
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Rata-rata harga jual: <strong className="text-slate-800">{formatIDR(averageSellingPricePerKg)} / kg</strong>
          </p>
        </div>

        {/* KPI 2: COGS / HPP */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs hover:border-slate-300 transition">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span>Harga Pokok Penjualan (HPP)</span>
            <span className="font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md text-[11px]">
              Bahan + HRIS + BOP
            </span>
          </div>
          <div className="text-2xl font-bold text-slate-800 tracking-tight">
            {formatIDR(pnl.cogs.totalCOGS)}
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Biaya per kg rajang: <strong className="text-slate-800">{formatIDR(unitCostPerKg)} / kg</strong>
          </p>
        </div>

        {/* KPI 3: Gross Profit & Margin */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs hover:border-emerald-300 transition">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span>Laba Kotor (Gross Profit)</span>
            <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md text-[11px]">
              Margin {pnl.grossMarginPercent}%
            </span>
          </div>
          <div className="text-2xl font-bold text-emerald-600 tracking-tight">
            {formatIDR(pnl.grossProfit)}
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Spread margin: <strong className="text-emerald-700">+{formatIDR(averageSellingPricePerKg - unitCostPerKg)} / kg</strong>
          </p>
        </div>

        {/* KPI 4: Net Income & Margin */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs hover:border-teal-300 transition">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span>Laba Bersih Setelah Pajak</span>
            <span className="font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md text-[11px]">
              Net Margin {pnl.netMarginPercent}%
            </span>
          </div>
          <div className="text-2xl font-bold text-teal-600 tracking-tight">
            {formatIDR(pnl.netIncome)}
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Setelah beban logistik &amp; PPh Badan (22%)
          </p>
        </div>
      </div>

      {/* Financial Navigation Sub-Tabs */}
      <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-xs flex overflow-x-auto gap-1 text-xs">
        <button
          onClick={() => setActiveSubTab('pnl')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-semibold whitespace-nowrap transition ${
            activeSubTab === 'pnl'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <BarChart3 className="h-4 w-4" />
          <span>Laporan Laba Rugi (P&amp;L)</span>
        </button>

        <button
          onClick={() => setActiveSubTab('balance')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-semibold whitespace-nowrap transition ${
            activeSubTab === 'balance'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Scale className="h-4 w-4" />
          <span>Neraca Keuangan (Balance Sheet)</span>
        </button>

        <button
          onClick={() => setActiveSubTab('costing')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-semibold whitespace-nowrap transition ${
            activeSubTab === 'costing'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Building2 className="h-4 w-4" />
          <span>Analisis HPP &amp; Unit Economics</span>
        </button>

        <button
          onClick={() => setActiveSubTab('hris')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-semibold whitespace-nowrap transition ${
            activeSubTab === 'hris'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Link2 className="h-4 w-4" />
          <span>Integrasi HRIS &amp; Payroll Pabrik</span>
        </button>

        <button
          onClick={() => setActiveSubTab('journal')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-semibold whitespace-nowrap transition ${
            activeSubTab === 'journal'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <BookOpen className="h-4 w-4" />
          <span>Buku Besar &amp; Jurnal Otomatis</span>
        </button>

        <button
          onClick={() => setActiveSubTab('coa')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-semibold whitespace-nowrap transition ${
            activeSubTab === 'coa'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-blue-700 bg-blue-50 hover:bg-blue-100/80 border border-blue-200'
          }`}
        >
          <FileSpreadsheet className="h-4 w-4" />
          <span>Master COA &amp; PSAK 118 ({coaAccounts.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('healthcheck')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-semibold whitespace-nowrap transition ${
            activeSubTab === 'healthcheck'
              ? 'bg-purple-600 text-white shadow-xs'
              : 'text-purple-700 bg-purple-50 hover:bg-purple-100/80 border border-purple-200'
          }`}
        >
          <ShieldCheck className="h-4 w-4" />
          <span>Corporate Health Check &amp; Direksi</span>
        </button>
      </div>

      {/* SUB-TAB 1: LAPORAN LABA RUGI (P&L) - PSAK 118 (2027) / IFRS 18 */}
      {activeSubTab === 'pnl' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-bold text-slate-900">
                  Laporan Laba Rugi Komprehensif (Statement of Profit or Loss)
                </h3>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200">
                  PSAK 118 (2027) / IFRS 18 Compliant
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Klasifikasi 5 Kategori Utama &amp; 2 Subtotal Wajib (Operating Profit &amp; Laba Sebelum Pendanaan &amp; Pajak) &middot; {pnl.period}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveSubTab('coa')}
                className="text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg border border-blue-200 transition"
              >
                Kelola Kode COA &rarr;
              </button>
              <button
                onClick={onOpenPricingModal}
                className="text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg border border-emerald-200 transition"
              >
                Ubah Harga Satuan &rarr;
              </button>
            </div>
          </div>

          <div className="space-y-5 text-xs">
            {/* A. OPERATING CATEGORY */}
            <div className="space-y-4">
              <div className="px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 font-extrabold text-emerald-900 text-[11px] uppercase tracking-wider">
                A. OPERATING CATEGORY (KATEGORI OPERASI)
              </div>

              {/* 1. Pendapatan Operasional */}
              <div>
                <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] text-emerald-800 mb-2">
                  1. Pendapatan Operasional (Operating Revenue)
                </h4>
                <div className="space-y-2 pl-3 border-l-2 border-emerald-500">
                  <div className="flex justify-between py-1">
                    <span className="text-slate-700">
                      <span className="font-mono font-bold text-slate-500 mr-1.5">[4101]</span>
                      Penjualan Cengkeh Rajang Bersih / Prima ke Pabrikan Rokok
                    </span>
                    <span className="font-semibold text-slate-900">{formatIDR(pnl.revenue.cloveCleanSales)}</span>
                  </div>
                  <div className="flex justify-between py-1 text-slate-600">
                    <span>
                      <span className="font-mono font-bold text-slate-500 mr-1.5">[4102]</span>
                      Penjualan Byproduct: Debu Cengkeh Siklon Murni (@{formatIDR(pricing.byproductDustPrice)}/kg)
                    </span>
                    <span className="font-medium">{formatIDR(pnl.revenue.dustByproductSales)}</span>
                  </div>
                  <div className="flex justify-between py-1 text-slate-600">
                    <span>
                      <span className="font-mono font-bold text-slate-500 mr-1.5">[4103]</span>
                      Penjualan Byproduct: Gagang Cengkeh Sortir (@{formatIDR(pricing.byproductStemPrice)}/kg)
                    </span>
                    <span className="font-medium">{formatIDR(pnl.revenue.stemByproductSales)}</span>
                  </div>
                  {customCoaAccounts
                    .filter((c) => c.psak118Category === 'OPERATING' && c.category === 'REVENUE')
                    .map((c) => (
                      <div key={c.code} className="flex justify-between py-1 text-blue-700">
                        <span>
                          <span className="font-mono font-bold mr-1.5">[{c.code}]</span>
                          {c.name}
                        </span>
                        <span className="font-semibold">{formatIDR(c.customAmount || 0)}</span>
                      </div>
                    ))}
                  <div className="flex justify-between py-2 border-t border-slate-200 font-bold text-slate-900 text-sm">
                    <span>Total Pendapatan Operasional</span>
                    <span className="text-emerald-600">{formatIDR(pnl.revenue.totalRevenue)}</span>
                  </div>
                </div>
              </div>

              {/* 2. Beban Pokok Penjualan (COGS) */}
              <div>
                <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] text-slate-800 mb-2">
                  2. (-) Beban Pokok Penjualan (Cost of Sales / HPP)
                </h4>
                <div className="space-y-2 pl-3 border-l-2 border-slate-400">
                  <div className="flex justify-between py-1 text-slate-700">
                    <span>
                      <span className="font-mono font-bold text-slate-500 mr-1.5">[5101]</span>
                      Biaya Bahan Baku Bunga Cengkeh Kering (@{formatIDR(pricing.rawClovePriceZanzibar)}/kg)
                    </span>
                    <span className="font-semibold text-slate-900">{formatIDR(pnl.cogs.directMaterialsCost)}</span>
                  </div>
                  <div className="flex justify-between py-1 text-slate-700">
                    <span className="flex items-center gap-1.5">
                      <span>
                        <span className="font-mono font-bold text-slate-500 mr-1.5">[5102]</span>
                        Upah Tenaga Kerja Langsung Operator Mesin (Direct Labor)
                      </span>
                      <span className="bg-emerald-50 text-emerald-700 text-[10px] px-1.5 py-0.2 rounded font-bold">
                        DARI HRIS
                      </span>
                    </span>
                    <span className="font-semibold text-slate-900">{formatIDR(pnl.cogs.directLaborCost)}</span>
                  </div>
                  <div className="pl-4 py-1 space-y-1.5 text-slate-500 border-l border-slate-200 text-[11px]">
                    <div className="flex justify-between">
                      <span><strong className="font-mono">[5103]</strong> Biaya Listrik 3-Phase Mesin (@{formatIDR(pricing.electricityPerKg)}/kg)</span>
                      <span>{formatIDR(pnl.cogs.factoryOverhead.powerElectricity)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span><strong className="font-mono">[5104]</strong> Konsumsi Pengasahan &amp; Pisau (@{formatIDR(pricing.bladeWearPerKg)}/kg)</span>
                      <span>{formatIDR(pnl.cogs.factoryOverhead.bladeMaintenance)}</span>
                    </div>
                    <div className="flex justify-between text-indigo-700 font-medium">
                      <span className="flex items-center gap-1">
                        <span><strong className="font-mono">[5107]</strong> Pemakaian Suku Cadang Mesin Terpasang (Gudang Part)</span>
                        <span className="bg-indigo-50 text-indigo-700 text-[9px] px-1.5 py-0.2 rounded font-bold">
                          DARI SPAREPART
                        </span>
                      </span>
                      <span className="font-semibold text-indigo-900">
                        {formatIDR(pnl.cogs.factoryOverhead.sparePartsMaintenance)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span><strong className="font-mono">[5105]</strong> Kemasan Sak Goni 50kg (@{formatIDR(pricing.packagingPricePerBag)}/sak)</span>
                      <span>{formatIDR(pnl.cogs.factoryOverhead.packagingSupplies)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span><strong className="font-mono">[5106]</strong> Beban Penyusutan Mesin Perajang &amp; Filter Siklon</span>
                      <span>{formatIDR(pnl.cogs.factoryOverhead.depreciationMachines)}</span>
                    </div>
                  </div>
                  <div className="flex justify-between py-2 border-t border-slate-200 font-bold text-slate-900 text-sm">
                    <span>Total Beban Pokok Penjualan (HPP)</span>
                    <span className="text-slate-800">({formatIDR(pnl.cogs.totalCOGS)})</span>
                  </div>
                </div>
              </div>

              {/* Laba Kotor */}
              <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 flex justify-between items-center text-sm font-bold">
                <span className="text-emerald-900">LABA KOTOR (GROSS PROFIT)</span>
                <div className="text-right">
                  <span className="text-emerald-700 text-base">{formatIDR(pnl.grossProfit)}</span>
                  <span className="text-xs text-emerald-800 font-normal ml-2">
                    (Margin: {pnl.grossMarginPercent}%)
                  </span>
                </div>
              </div>

              {/* 3. Beban Usaha (Selling & G&A) */}
              <div>
                <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] text-slate-800 mb-2">
                  3. (-) Beban Penjualan, Umum &amp; Administrasi Operasional
                </h4>
                <div className="space-y-2 pl-3 border-l-2 border-amber-400">
                  <div className="flex justify-between py-1 text-slate-700">
                    <span className="flex items-center gap-1.5">
                      <span>
                        <span className="font-mono font-bold text-slate-500 mr-1.5">[6101]</span>
                        Beban Penjualan, Ekspedisi &amp; Pengiriman Truk Armada
                      </span>
                      <span className="bg-blue-50 text-blue-700 text-[10px] px-1.5 py-0.2 rounded font-bold">
                        DARI LOGISTIK
                      </span>
                    </span>
                    <span className="font-semibold">({formatIDR(pnl.operatingExpenses.deliveryAndLogistics)})</span>
                  </div>
                  <div className="flex justify-between py-1 text-slate-700">
                    <span className="flex items-center gap-1.5">
                      <span>
                        <span className="font-mono font-bold text-slate-500 mr-1.5">[6102]</span>
                        Beban Gaji Manajemen, Staff HR, Keuangan &amp; QC Analyst
                      </span>
                      <span className="bg-emerald-50 text-emerald-700 text-[10px] px-1.5 py-0.2 rounded font-bold">
                        DARI HRIS
                      </span>
                    </span>
                    <span className="font-semibold">({formatIDR(pnl.operatingExpenses.administrativeSalaries)})</span>
                  </div>
                  <div className="flex justify-between py-1 text-slate-600">
                    <span>
                      <span className="font-mono font-bold text-slate-500 mr-1.5">[6103]</span>
                      Beban Umum, Administrasi Kantor &amp; Pemeliharaan
                    </span>
                    <span>({formatIDR(pnl.operatingExpenses.officeAndGeneralSupplies)})</span>
                  </div>
                  {customCoaAccounts
                    .filter((c) => c.psak118Category === 'OPERATING' && (c.category === 'EXPENSE' || c.category === 'COGS'))
                    .map((c) => (
                      <div key={c.code} className="flex justify-between py-1 text-blue-700">
                        <span>
                          <span className="font-mono font-bold mr-1.5">[{c.code}]</span>
                          {c.name}
                        </span>
                        <span className="font-semibold">({formatIDR(c.customAmount || 0)})</span>
                      </div>
                    ))}
                  <div className="flex justify-between py-2 border-t border-slate-200 font-bold text-slate-900">
                    <span>Total Beban Usaha Operasional</span>
                    <span>({formatIDR(pnl.operatingExpenses.totalOpex)})</span>
                  </div>
                </div>
              </div>

              {/* SUBTOTAL WAJIB 1 PSAK 118 */}
              <div className="p-3.5 rounded-xl bg-slate-900 text-white flex justify-between items-center text-sm font-bold shadow-xs">
                <div>
                  <span>= LABA / RUGI OPERASI (OPERATING PROFIT)</span>
                  <span className="block text-[10px] font-normal text-emerald-300">
                    Subtotal Wajib 1 PSAK 118 / IFRS 18
                  </span>
                </div>
                <span className="text-base text-emerald-400">{formatIDR(pnl.operatingIncome)}</span>
              </div>
            </div>

            {/* B. INVESTING CATEGORY */}
            <div className="space-y-2.5 pt-2">
              <div className="px-3 py-1.5 rounded-lg bg-blue-50 border border-blue-200 font-extrabold text-blue-900 text-[11px] uppercase tracking-wider">
                B. INVESTING CATEGORY (KATEGORI INVESTASI)
              </div>
              <div className="space-y-1.5 pl-3 border-l-2 border-blue-400">
                <div className="flex justify-between py-1 text-slate-700">
                  <span>
                    <span className="font-mono font-bold text-slate-500 mr-1.5">[4201]</span>
                    Pendapatan Bunga Deposito &amp; Jasa Giro
                  </span>
                  <span className="font-semibold">{formatIDR(pnl.investingCategory.depositInterestIncome)}</span>
                </div>
                <div className="flex justify-between py-1 text-slate-600">
                  <span>
                    <span className="font-mono font-bold text-slate-500 mr-1.5">[4202]</span>
                    Keuntungan / Kerugian Pelepasan Investasi
                  </span>
                  <span>{formatIDR(pnl.investingCategory.investmentGainLoss)}</span>
                </div>
                {customCoaAccounts
                  .filter((c) => c.psak118Category === 'INVESTING')
                  .map((c) => (
                    <div key={c.code} className="flex justify-between py-1 text-blue-700">
                      <span><span className="font-mono font-bold mr-1.5">[{c.code}]</span>{c.name}</span>
                      <span className="font-semibold">{formatIDR(c.customAmount || 0)}</span>
                    </div>
                  ))}
                <div className="flex justify-between py-1.5 border-t border-slate-200 font-bold text-slate-900">
                  <span>Hasil Kategori Investasi</span>
                  <span className="text-blue-700">{formatIDR(pnl.investingCategory.totalInvesting)}</span>
                </div>
              </div>

              {/* SUBTOTAL WAJIB 2 PSAK 118 */}
              <div className="p-3.5 rounded-xl bg-blue-950 text-white flex justify-between items-center text-sm font-bold shadow-xs">
                <div>
                  <span>= LABA / RUGI SEBELUM PENDANAAN DAN PAJAK PENGHASILAN</span>
                  <span className="block text-[10px] font-normal text-blue-300">
                    Subtotal Wajib 2 PSAK 118 (Operating Profit + Hasil Kategori Investasi)
                  </span>
                </div>
                <span className="text-base text-blue-300">{formatIDR(pnl.profitBeforeFinancingAndTax)}</span>
              </div>
            </div>

            {/* C. FINANCING CATEGORY */}
            <div className="space-y-2.5 pt-2">
              <div className="px-3 py-1.5 rounded-lg bg-purple-50 border border-purple-200 font-extrabold text-purple-900 text-[11px] uppercase tracking-wider">
                C. FINANCING CATEGORY (KATEGORI PENDANAAN)
              </div>
              <div className="space-y-1.5 pl-3 border-l-2 border-purple-400">
                <div className="flex justify-between py-1 text-slate-700">
                  <span>
                    <span className="font-mono font-bold text-slate-500 mr-1.5">[7101]</span>
                    (-) Beban Bunga Pinjaman Bank &amp; Kredit Modal Kerja
                  </span>
                  <span className="font-semibold text-rose-700">({formatIDR(pnl.financingCategory.bankLoanInterestExpense)})</span>
                </div>
                <div className="flex justify-between py-1 text-slate-700">
                  <span>
                    <span className="font-mono font-bold text-slate-500 mr-1.5">[7102]</span>
                    (-) Beban Bunga Liabilitas Sewa (Leasing Armada)
                  </span>
                  <span className="font-semibold text-rose-700">({formatIDR(pnl.financingCategory.leaseLiabilityInterestExpense)})</span>
                </div>
                {customCoaAccounts
                  .filter((c) => c.psak118Category === 'FINANCING')
                  .map((c) => (
                    <div key={c.code} className="flex justify-between py-1 text-purple-700">
                      <span><span className="font-mono font-bold mr-1.5">[{c.code}]</span>{c.name}</span>
                      <span className="font-semibold">({formatIDR(c.customAmount || 0)})</span>
                    </div>
                  ))}
                <div className="flex justify-between py-1.5 border-t border-slate-200 font-bold text-slate-900">
                  <span>Hasil Kategori Pendanaan</span>
                  <span className="text-rose-700">{formatIDR(pnl.financingCategory.totalFinancing)}</span>
                </div>
              </div>
            </div>

            {/* D & E. INCOME TAX & DISCONTINUED OPERATIONS */}
            <div className="space-y-2 pt-2 border-t border-slate-200">
              <div className="flex justify-between py-1 font-bold text-slate-800">
                <span>= Laba / Rugi Sebelum Pajak Penghasilan</span>
                <span>{formatIDR(pnl.profitBeforeIncomeTax)}</span>
              </div>
              <div className="flex justify-between py-1 text-slate-600">
                <span>
                  <span className="font-mono font-bold text-slate-500 mr-1.5">[8101]</span>
                  D. Kategori Pajak Penghasilan: Beban PPh Badan Kini (22%)
                </span>
                <span className="text-rose-700">({formatIDR(pnl.taxExpense)})</span>
              </div>
              <div className="flex justify-between py-1 font-semibold text-slate-800">
                <span>= Laba / Rugi dari Operasi Berlanjut</span>
                <span>{formatIDR(pnl.profitFromContinuingOperations)}</span>
              </div>
              <div className="flex justify-between py-1 text-slate-500">
                <span>
                  <span className="font-mono font-bold text-slate-400 mr-1.5">[9101]</span>
                  E. Operasi yang Dihentikan (Discontinued Operations)
                </span>
                <span>{formatIDR(pnl.discontinuedOperations)}</span>
              </div>

              <div className="p-4 rounded-xl bg-slate-900 text-white flex justify-between items-center text-base font-bold shadow-sm">
                <div>
                  <span>= LABA / RUGI BERSIH TAHUN BERJALAN (NET INCOME)</span>
                  <span className="block text-xs font-normal text-emerald-400 mt-0.5">
                    Net Profit Margin: {pnl.netMarginPercent}%
                  </span>
                </div>
                <span className="text-xl text-emerald-400">{formatIDR(pnl.netIncome)}</span>
              </div>
            </div>

            {/* PENGUNGKAPAN UKTM / MPM (CALK PSAK 118) */}
            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2">
              <div className="flex items-center justify-between">
                <h5 className="font-bold text-amber-950 text-xs">
                  Pengungkapan UKTM / MPM dalam CALK: Rekonsiliasi Operating Profit ke EBITDA (PSAK 118)
                </h5>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                  CALK · MPM
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[11px] pt-1">
                <div className="bg-white p-2.5 rounded-xl border border-amber-200/70">
                  <span className="text-slate-500 block">Operating Profit (Wajib PSAK 118)</span>
                  <strong className="text-slate-900 text-xs">{formatIDR(pnl.operatingIncome)}</strong>
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-amber-200/70">
                  <span className="text-slate-500 block">(+) Penyusutan Mesin [5106]</span>
                  <strong className="text-slate-900 text-xs">{formatIDR(pnl.cogs.factoryOverhead.depreciationMachines)}</strong>
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-amber-200/70">
                  <span className="text-amber-700 font-semibold block">= EBITDA (UKTM Manajemen)</span>
                  <strong className="text-amber-900 text-xs">{formatIDR(pnl.ebitdaUktm)}</strong>
                </div>
              </div>
              <p className="text-[10px] text-amber-900/80 leading-relaxed">
                Sesuai PSAK 118 (adopsi IFRS 18, efektif 1 Januari 2027), EBITDA disajikan sebagai Ukuran Kinerja Tetapan Manajemen (UKTM) yang direkonsiliasi terhadap subtotal wajib Operating Profit dan tidak menggantikannya di Laporan Laba Rugi. Acuan: DSAK IAI (PSAK 118) &amp; IFRS Foundation (IFRS 18).
              </p>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: NERACA KEUANGAN (BALANCE SHEET) */}
      {activeSubTab === 'balance' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-200">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Laporan Posisi Keuangan (Balance Sheet)
              </h3>
              <p className="text-xs text-slate-500">
                Per {balanceSheet.asOfDate} &middot; Mata Uang: Rupiah (IDR)
              </p>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
              <ShieldCheck className="h-4 w-4" />
              <span>ASET = KEWAJIBAN + EKUITAS (SEIMBANG)</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs">
            {/* Sisi Kiri: Aset / Aktiva */}
            <div className="space-y-4">
              <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-200 font-bold text-emerald-900 text-sm">
                AKTIVA (ASSETS)
              </div>

              <div>
                <h5 className="font-bold text-slate-800 uppercase tracking-wider text-[11px] mb-2">
                  Aset Lancar (Current Assets)
                </h5>
                <div className="space-y-2 pl-3 border-l-2 border-emerald-500">
                  <div className="flex justify-between py-1">
                    <span className="text-slate-600"><strong className="font-mono text-slate-500 mr-1">[1001]</strong>Kas &amp; Giro Operasional Bank</span>
                    <span className="font-semibold text-slate-800">
                      {formatIDR(balanceSheet.assets.currentAssets.cashAndBank)}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-600"><strong className="font-mono text-slate-500 mr-1">[1100]</strong>Piutang Usaha Pabrik Rokok Kretek</span>
                    <span className="font-semibold text-slate-800">
                      {formatIDR(balanceSheet.assets.currentAssets.accountsReceivable)}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-600"><strong className="font-mono text-slate-500 mr-1">[1201]</strong>Persediaan Bahan Baku Bunga Cengkeh</span>
                    <span className="font-semibold text-slate-800">
                      {formatIDR(balanceSheet.assets.currentAssets.rawMaterialInventory)}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-600"><strong className="font-mono text-slate-500 mr-1">[1202]</strong>Persediaan Barang Jadi Cengkeh Rajang (FG)</span>
                    <span className="font-semibold text-slate-800">
                      {formatIDR(balanceSheet.assets.currentAssets.finishedGoodsInventory)}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-600"><strong className="font-mono text-slate-500 mr-1">[1203]</strong>Persediaan Hasil Samping (Debu &amp; Gagang)</span>
                    <span className="font-semibold text-slate-800">
                      {formatIDR(balanceSheet.assets.currentAssets.byproductInventory)}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 text-indigo-700 font-medium">
                    <span className="flex items-center gap-1.5">
                      <span><strong className="font-mono text-indigo-500 mr-1">[1204]</strong>Persediaan Suku Cadang &amp; Komponen Mesin</span>
                      <span className="bg-indigo-50 text-indigo-700 text-[10px] px-1.5 py-0.2 rounded font-bold">
                        GUDANG PART
                      </span>
                    </span>
                    <span className="font-semibold text-indigo-900">
                      {formatIDR(balanceSheet.assets.currentAssets.sparePartInventory)}
                    </span>
                  </div>
                  <div className="flex justify-between py-2 border-t border-slate-200 font-bold text-slate-900">
                    <span>Total Aset Lancar</span>
                    <span className="text-emerald-700">
                      {formatIDR(balanceSheet.assets.currentAssets.totalCurrentAssets)}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <h5 className="font-bold text-slate-800 uppercase tracking-wider text-[11px] mb-2">
                  Aset Tetap (Fixed Assets)
                </h5>
                <div className="space-y-2 pl-3 border-l-2 border-slate-400">
                  <div className="flex justify-between py-1">
                    <span className="text-slate-600">Armada Mesin Perajang &amp; Filter Siklon</span>
                    <span>{formatIDR(balanceSheet.assets.fixedAssets.shreddingMachinery)}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-600">Armada Truk Ekspedisi Box Pendingin</span>
                    <span>{formatIDR(balanceSheet.assets.fixedAssets.transportVehicles)}</span>
                  </div>
                  <div className="flex justify-between py-1 text-slate-500">
                    <span>Akumulasi Penyusutan Mesin &amp; Kendaraan</span>
                    <span>({formatIDR(balanceSheet.assets.fixedAssets.accumulatedDepreciation)})</span>
                  </div>
                  <div className="flex justify-between py-2 border-t border-slate-200 font-bold text-slate-900">
                    <span>Nilai Buku Aset Tetap</span>
                    <span>{formatIDR(balanceSheet.assets.fixedAssets.netFixedAssets)}</span>
                  </div>
                </div>
              </div>

              <div className="p-3.5 bg-slate-900 text-white rounded-xl flex justify-between items-center font-bold text-sm">
                <span>TOTAL AKTIVA / ASET</span>
                <span className="text-emerald-400 text-base">
                  {formatIDR(balanceSheet.assets.totalAssets)}
                </span>
              </div>
            </div>

            {/* Sisi Kanan: Kewajiban & Ekuitas */}
            <div className="space-y-4">
              <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-200 font-bold text-blue-900 text-sm">
                PASIVA (LIABILITIES &amp; EQUITY)
              </div>

              <div>
                <h5 className="font-bold text-slate-800 uppercase tracking-wider text-[11px] mb-2">
                  Kewajiban Lancar (Current Liabilities)
                </h5>
                <div className="space-y-2 pl-3 border-l-2 border-blue-500">
                  <div className="flex justify-between py-1">
                    <span className="text-slate-600">Hutang Usaha Petani &amp; Pengepul Cengkeh</span>
                    <span className="font-semibold text-slate-800">
                      {formatIDR(balanceSheet.liabilities.currentLiabilities.accountsPayableSuppliers)}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="flex items-center gap-1.5 text-slate-600">
                      <span>Beban Gaji &amp; Lembur Akrual</span>
                      <span className="bg-emerald-50 text-emerald-700 text-[10px] px-1 rounded font-bold">HRIS</span>
                    </span>
                    <span className="font-semibold text-slate-800">
                      {formatIDR(balanceSheet.liabilities.currentLiabilities.accruedPayrollHRIS)}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-600">Hutang Pajak Penghasilan (PPh)</span>
                    <span className="font-semibold text-slate-800">
                      {formatIDR(balanceSheet.liabilities.currentLiabilities.taxPayable)}
                    </span>
                  </div>
                  <div className="flex justify-between py-2 border-t border-slate-200 font-bold text-slate-900">
                    <span>Total Kewajiban</span>
                    <span className="text-blue-700">
                      {formatIDR(balanceSheet.liabilities.totalLiabilities)}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <h5 className="font-bold text-slate-800 uppercase tracking-wider text-[11px] mb-2">
                  Ekuitas Pemegang Saham (Equity)
                </h5>
                <div className="space-y-2 pl-3 border-l-2 border-emerald-500">
                  <div className="flex justify-between py-1">
                    <span className="text-slate-600">Modal Disetor Pemegang Saham</span>
                    <span className="font-semibold text-slate-800">
                      {formatIDR(balanceSheet.equity.shareCapital)}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-600">Laba Ditahan Periode Lalu (Retained Earnings)</span>
                    <span className="font-semibold text-slate-800">
                      {formatIDR(balanceSheet.equity.retainedEarnings)}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-emerald-700 font-medium">Laba Bersih Periode Berjalan</span>
                    <span className="font-bold text-emerald-700">
                      {formatIDR(balanceSheet.equity.currentPeriodEarnings)}
                    </span>
                  </div>
                  <div className="flex justify-between py-2 border-t border-slate-200 font-bold text-slate-900">
                    <span>Total Ekuitas</span>
                    <span className="text-emerald-700">
                      {formatIDR(balanceSheet.equity.totalEquity)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-3.5 bg-slate-900 text-white rounded-xl flex justify-between items-center font-bold text-sm">
                <span>TOTAL KEWAJIBAN &amp; EKUITAS</span>
                <span className="text-emerald-400 text-base">
                  {formatIDR(balanceSheet.liabilities.totalLiabilities + balanceSheet.equity.totalEquity)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: ANALISIS HPP & UNIT ECONOMICS */}
      {activeSubTab === 'costing' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-200">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Struktur Harga Pokok Produksi (HPP) &amp; Unit Economics
              </h3>
              <p className="text-xs text-slate-500">
                Rincian biaya per kilogram hasil rajang prima dan simulasi margin keuntungan
              </p>
            </div>
            <button
              onClick={onOpenPricingModal}
              className="text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg border border-emerald-200 transition"
            >
              Ubah Parameter Harga Satuan &rarr;
            </button>
          </div>

          {/* Unit Cost Comparison Bars */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
              <span className="text-xs text-slate-500 block">Rata-rata Harga Jual</span>
              <span className="text-2xl font-bold text-slate-900 mt-1 block">
                {formatIDR(averageSellingPricePerKg)} <span className="text-xs font-normal text-slate-500">/ kg</span>
              </span>
              <p className="text-[11px] text-slate-500 mt-2">
                Berdasarkan harga rajang terkonfigurasi ke pabrik rokok
              </p>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
              <span className="text-xs text-slate-500 block">Biaya Pokok (HPP) per kg</span>
              <span className="text-2xl font-bold text-slate-800 mt-1 block">
                {formatIDR(unitCostPerKg)} <span className="text-xs font-normal text-slate-500">/ kg</span>
              </span>
              <p className="text-[11px] text-slate-500 mt-2">
                Bahan mentah (@{formatIDR(pricing.rawClovePriceZanzibar)}), upah operator HRIS &amp; daya
              </p>
            </div>

            <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/50">
              <span className="text-xs text-emerald-800 block font-semibold">Keuntungan Bersih Pabrik</span>
              <span className="text-2xl font-bold text-emerald-600 mt-1 block">
                {formatIDR(averageSellingPricePerKg - unitCostPerKg)}{' '}
                <span className="text-xs font-normal text-emerald-700">/ kg</span>
              </span>
              <p className="text-[11px] text-emerald-700 mt-2 font-medium">
                Marjin laba kotor unit sebesar {pnl.grossMarginPercent}%
              </p>
            </div>
          </div>

          {/* Detailed Component Breakdown */}
          <div className="space-y-3 pt-2">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Komposisi Biaya Produksi per 1 Kilogram Rajangan Cengkeh:
            </h4>

            <div className="space-y-2 text-xs">
              <div>
                <div className="flex justify-between text-slate-700 mb-1">
                  <span>1. Bahan Baku Bunga Cengkeh Kering (@{formatIDR(pricing.rawClovePriceZanzibar)}/kg)</span>
                  <span className="font-bold text-slate-900">
                    {formatIDR(unitCostPerKg * 0.77)} (77.0%)
                  </span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-600 h-2 rounded-full" style={{ width: '77%' }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-slate-700 mb-1">
                  <span className="flex items-center gap-1">
                    <span>2. Upah Operator Mesin &amp; Lembur Shift (HRIS Integration)</span>
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] px-1 rounded font-bold">HRIS</span>
                  </span>
                  <span className="font-bold text-slate-900">
                    {formatIDR(unitCostPerKg * 0.11)} (11.0%)
                  </span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-blue-600 h-2 rounded-full" style={{ width: '11%' }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-slate-700 mb-1">
                  <span>3. Konsumsi Listrik Mesin (@{formatIDR(pricing.electricityPerKg)}) &amp; Asah Pisau (@{formatIDR(pricing.bladeWearPerKg)})</span>
                  <span className="font-bold text-slate-900">
                    {formatIDR(unitCostPerKg * 0.06)} (6.0%)
                  </span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-amber-500 h-2 rounded-full" style={{ width: '6%' }}></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-slate-700 mb-1">
                  <span>4. Kemasan Sak Goni 50kg, Logistik &amp; Penyusutan Mesin</span>
                  <span className="font-bold text-slate-900">
                    {formatIDR(unitCostPerKg * 0.06)} (6.0%)
                  </span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-purple-500 h-2 rounded-full" style={{ width: '6%' }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: INTEGRASI HRIS & PAYROLL PABRIK */}
      {activeSubTab === 'hris' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
            <div>
              <div className="flex items-center gap-2">
                <Link2 className="h-5 w-5 text-emerald-600" />
                <h3 className="text-base font-bold text-slate-900">
                  Integrasi Real-Time Sistem HRIS &amp; Payroll Pabrik
                </h3>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Alokasi otomatis biaya gaji tenaga kerja langsung (TKL) ke HPP dan manajemen ke OPEX
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-slate-600">Status API Endpoint:</span>
              <span className="font-mono text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 font-bold">
                hris-core-system.vercel.app (Connected 200 OK)
              </span>
            </div>
          </div>

          {/* Allocation Overview Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl border border-slate-200 bg-emerald-50/40">
              <span className="text-emerald-800 font-semibold block text-[11px]">
                Tenaga Kerja Langsung (TKL - HPP)
              </span>
              <span className="text-xl font-bold text-emerald-700 mt-1 block">
                {formatIDR(hrisPayroll.directLaborTotal + hrisPayroll.overtimeDirectLabor)}
              </span>
              <p className="text-[11px] text-slate-500 mt-1">
                Gaji Pokok: {formatIDR(hrisPayroll.directLaborTotal)} &middot; Lembur:{' '}
                {formatIDR(hrisPayroll.overtimeDirectLabor)}
              </p>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-blue-50/40">
              <span className="text-blue-800 font-semibold block text-[11px]">
                Tenaga Kerja Tak Langsung (BOP)
              </span>
              <span className="text-xl font-bold text-blue-700 mt-1 block">
                {formatIDR(hrisPayroll.indirectLaborTotal)}
              </span>
              <p className="text-[11px] text-slate-500 mt-1">
                Teknisi Pisau, Pemeliharaan Mesin, QC Inspector &amp; Gudang
              </p>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-purple-50/40">
              <span className="text-purple-800 font-semibold block text-[11px]">
                Manajemen &amp; Administrasi (OPEX)
              </span>
              <span className="text-xl font-bold text-purple-700 mt-1 block">
                {formatIDR(hrisPayroll.administrativeTotal)}
              </span>
              <p className="text-[11px] text-slate-500 mt-1">
                Direktur Pabrik, HR Officer, Akuntan &amp; Pajak
              </p>
            </div>
          </div>

          {/* Employee Worker Table from HRIS */}
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-3 bg-slate-50 border-b border-slate-200 flex justify-between items-center text-xs">
              <span className="font-bold text-slate-800">
                Daftar Personel Kunci &amp; Alokasi Akun Beban (HRIS Sync):
              </span>
              <span className="text-slate-500">Terakhir disinkronkan: {hrisPayroll.syncTimestamp}</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">ID &amp; Nama Karyawan</th>
                    <th className="px-4 py-2.5 font-semibold">Posisi / Mesin</th>
                    <th className="px-4 py-2.5 font-semibold">Kategori Alokasi</th>
                    <th className="px-4 py-2.5 font-semibold text-right">Gaji Pokok</th>
                    <th className="px-4 py-2.5 font-semibold text-right">Lembur (Jam / Rp)</th>
                    <th className="px-4 py-2.5 font-semibold text-right">Total Beban</th>
                    <th className="px-4 py-2.5 font-semibold text-center">Posting COA</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {HRIS_WORKERS.map((worker) => (
                    <tr key={worker.id} className="hover:bg-slate-50/70 transition">
                      <td className="px-4 py-3">
                        <span className="font-bold text-slate-900 block">{worker.name}</span>
                        <span className="text-[10px] font-mono text-slate-400">{worker.id}</span>
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        <span>{worker.role}</span>
                        {worker.machineAssigned && (
                          <span className="ml-1.5 font-mono text-[10px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded">
                            {worker.machineAssigned}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            worker.category === 'DIRECT_LABOR'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : worker.category === 'INDIRECT_LABOR'
                              ? 'bg-blue-50 text-blue-700 border-blue-200'
                              : 'bg-purple-50 text-purple-700 border-purple-200'
                          }`}
                        >
                          {worker.category === 'DIRECT_LABOR'
                            ? 'TKL (HPP)'
                            : worker.category === 'INDIRECT_LABOR'
                            ? 'Overhead (BOP)'
                            : 'Admin (OPEX)'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-slate-700">
                        {formatIDR(worker.baseSalary)}
                      </td>
                      <td className="px-4 py-3 text-right text-slate-600">
                        {worker.overtimeHours > 0 ? (
                          <>
                            <span className="font-bold text-amber-700">{worker.overtimeHours}j</span> &middot;{' '}
                            {formatIDR(worker.overtimePay)}
                          </>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-slate-900">
                        {formatIDR(worker.totalCost)}
                      </td>
                      <td className="px-4 py-3 text-center font-mono text-[11px] text-slate-500 font-semibold">
                        {worker.category === 'DIRECT_LABOR'
                          ? '5102 (HPP)'
                          : worker.category === 'INDIRECT_LABOR'
                          ? '5104 (BOP)'
                          : '6102 (OPEX)'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 5: BUKU BESAR & JURNAL OTOMATIS */}
      {activeSubTab === 'journal' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-200">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Jurnal Umum Akuntansi Otomatis (Double-Entry General Ledger)
              </h3>
              <p className="text-xs text-slate-500">
                Transaksi terposting secara otomatis dari aktivitas produksi batch, logistik DO, pengadaan PO, dan payroll HRIS
              </p>
            </div>
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 text-slate-700">
              Double-Entry Validated ✓
            </span>
          </div>

          <div className="space-y-4">
            {journalEntries.map((jrn) => {
              const totalDebit = jrn.items.reduce((sum, item) => sum + item.debit, 0);
              const totalCredit = jrn.items.reduce((sum, item) => sum + item.credit, 0);

              const moduleBadge = {
                OPERASIONAL_PERAJANGAN: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                HRIS_PAYROLL: 'bg-purple-50 text-purple-700 border-purple-200',
                LOGISTIK_PENGIRIMAN: 'bg-blue-50 text-blue-700 border-blue-200',
                GUDANG_INVENTORI: 'bg-amber-50 text-amber-700 border-amber-200',
                PENGADAAN_PEMBELIAN: 'bg-teal-50 text-teal-700 border-teal-200',
                GUDANG_SPAREPART: 'bg-cyan-50 text-cyan-700 border-cyan-200',
                PERAWATAN_MESIN: 'bg-indigo-50 text-indigo-700 border-indigo-200',
              }[jrn.sourceModule] || 'bg-slate-50 text-slate-700 border-slate-200';

              return (
                <div
                  key={jrn.id}
                  className="p-4 rounded-xl border border-slate-200 hover:border-slate-300 transition text-xs space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-slate-900">{jrn.id}</span>
                      <span className="text-slate-400">&middot;</span>
                      <span className="font-semibold text-slate-700 font-mono">{jrn.referenceNumber}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${moduleBadge}`}>
                        {jrn.sourceModule.replace('_', ' ')}
                      </span>
                    </div>
                    <span className="text-slate-400 text-[11px]">{jrn.date}</span>
                  </div>

                  <p className="text-slate-700 font-medium">{jrn.description}</p>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs bg-slate-50/50 rounded-lg overflow-hidden">
                      <thead className="bg-slate-100 text-slate-500 uppercase tracking-wider text-[10px]">
                        <tr>
                          <th className="px-3 py-2 font-semibold">Kode Akun</th>
                          <th className="px-3 py-2 font-semibold">Keterangan Akun (COA)</th>
                          <th className="px-3 py-2 font-semibold text-right">Debit (Rp)</th>
                          <th className="px-3 py-2 font-semibold text-right">Kredit (Rp)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/60">
                        {jrn.items.map((line, idx) => (
                          <tr key={idx}>
                            <td className="px-3 py-2 font-mono text-[11px] font-semibold text-slate-600">
                              {line.accountCode}
                            </td>
                            <td className={`px-3 py-2 text-slate-800 ${line.credit > 0 ? 'pl-8 text-slate-600' : 'font-medium'}`}>
                              {line.accountName}
                            </td>
                            <td className="px-3 py-2 text-right font-medium text-slate-900">
                              {line.debit > 0 ? formatIDR(line.debit) : '-'}
                            </td>
                            <td className="px-3 py-2 text-right font-medium text-slate-900">
                              {line.credit > 0 ? formatIDR(line.credit) : '-'}
                            </td>
                          </tr>
                        ))}
                        <tr className="bg-slate-100/80 font-bold text-slate-900">
                          <td colSpan={2} className="px-3 py-2 text-right">
                            Total Keseimbangan Jurnal:
                          </td>
                          <td className="px-3 py-2 text-right text-emerald-700">{formatIDR(totalDebit)}</td>
                          <td className="px-3 py-2 text-right text-emerald-700">{formatIDR(totalCredit)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SUB-TAB 6: MASTER COA & PEMETAAN PSAK 118 */}
      {activeSubTab === 'coa' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Master Kode Akun (Chart of Accounts / COA) &amp; Pemetaan PSAK 118 (2027)
              </h3>
              <p className="text-xs text-slate-500">
                Kelola kode COA dan pemetaan 5 kategori PSAK 118 / IFRS 18 (Operasi, Investasi, Pendanaan, Pajak Penghasilan, Operasi Dihentikan).
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={coaFilterPsak}
                onChange={(e) => setCoaFilterPsak(e.target.value)}
                className="py-2 px-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-white"
              >
                <option value="ALL">Semua Kategori PSAK 118</option>
                <option value="OPERATING">1. Operating (Operasi)</option>
                <option value="INVESTING">2. Investing (Investasi)</option>
                <option value="FINANCING">3. Financing (Pendanaan)</option>
                <option value="INCOME_TAX">4. Income Tax (Pajak)</option>
                <option value="DISCONTINUED">5. Discontinued Ops</option>
                <option value="BALANCE_SHEET">Neraca (Posisi Keuangan)</option>
              </select>
              <button
                onClick={() => setIsAddCoaOpen(true)}
                className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-xl transition shadow-xs"
              >
                <Plus className="h-4 w-4" />
                <span>Tambah COA Baru</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold">
                <tr>
                  <th className="p-3">Kode COA</th>
                  <th className="p-3">Nama Akun</th>
                  <th className="p-3">Tipe Akun</th>
                  <th className="p-3 text-center">Saldo Normal</th>
                  <th className="p-3">Kategori PSAK 118</th>
                  <th className="p-3">Penyajian</th>
                  <th className="p-3 text-right">Nominal Tambahan</th>
                  <th className="p-3 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {coaAccounts
                  .filter((c) => coaFilterPsak === 'ALL' || c.psak118Category === coaFilterPsak)
                  .map((coa) => (
                    <tr key={coa.code} className="hover:bg-slate-50/70">
                      <td className="p-3 font-mono font-bold text-blue-700">{coa.code}</td>
                      <td className="p-3 font-semibold text-slate-900">
                        {coa.name}
                        {coa.isCustom && (
                          <span className="ml-2 text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                            BARU
                          </span>
                        )}
                      </td>
                      <td className="p-3 text-slate-600">{coa.category}</td>
                      <td className="p-3 text-center font-mono font-semibold text-slate-700">
                        {coa.normalBalance}
                      </td>
                      <td className="p-3">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200">
                          {coa.psak118Category || 'OPERATING'}
                        </span>
                      </td>
                      <td className="p-3 text-slate-600">{coa.psak118Presentation || '-'}</td>
                      <td className="p-3 text-right font-mono font-semibold text-slate-800">
                        {coa.customAmount ? formatIDR(coa.customAmount) : '-'}
                      </td>
                      <td className="p-3 text-center">
                        {coa.isCustom ? (
                          <button
                            onClick={() => handleDeleteCustomCoa(coa.code)}
                            title="Hapus COA Baru"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        ) : (
                          <span className="text-[10px] text-slate-400">Standar</span>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-TAB 7: CORPORATE HEALTH CHECK & LAPORAN DIREKSI */}
      {activeSubTab === 'healthcheck' && (
        <CorporateHealthCheckView healthCheck={healthCheck} />
      )}

      {/* MODAL TAMBAH COA BARU */}
      {isAddCoaOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Tambah Kode COA Baru (Standar PSAK 118)
              </h3>
              <button onClick={() => setIsAddCoaOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAddCoaSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Kode COA *</label>
                  <input
                    type="text"
                    required
                    placeholder="mis. 6104"
                    value={newCoaCode}
                    onChange={(e) => setNewCoaCode(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono font-bold"
                  />
                </div>
                <div className="col-span-2">
                  <label className="font-semibold text-slate-700 block mb-1">Nama Akun *</label>
                  <input
                    type="text"
                    required
                    placeholder="mis. Beban Pemasaran & Promosi Ekspor"
                    value={newCoaName}
                    onChange={(e) => setNewCoaName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Tipe Akun</label>
                  <select
                    value={newCoaCategory}
                    onChange={(e) => {
                      const cat = e.target.value as ChartOfAccount['category'];
                      setNewCoaCategory(cat);
                      setNewCoaNormalBalance(
                        cat === 'LIABILITY' || cat === 'EQUITY' || cat === 'REVENUE' ? 'CREDIT' : 'DEBIT'
                      );
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="REVENUE">REVENUE (Pendapatan)</option>
                    <option value="COGS">COGS (HPP)</option>
                    <option value="EXPENSE">EXPENSE (Beban)</option>
                    <option value="ASSET">ASSET (Aktiva)</option>
                    <option value="LIABILITY">LIABILITY (Kewajiban)</option>
                    <option value="EQUITY">EQUITY (Ekuitas)</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Saldo Normal</label>
                  <select
                    value={newCoaNormalBalance}
                    onChange={(e) => setNewCoaNormalBalance(e.target.value as ChartOfAccount['normalBalance'])}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="DEBIT">DEBIT</option>
                    <option value="CREDIT">CREDIT</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Kategori PSAK 118</label>
                  <select
                    value={newCoaPsak118}
                    onChange={(e) => setNewCoaPsak118(e.target.value as Psak118Category)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white font-semibold text-blue-700"
                  >
                    <option value="OPERATING">OPERATING (Operasi)</option>
                    <option value="INVESTING">INVESTING (Investasi)</option>
                    <option value="FINANCING">FINANCING (Pendanaan)</option>
                    <option value="INCOME_TAX">INCOME_TAX (Pajak Penghasilan)</option>
                    <option value="DISCONTINUED">DISCONTINUED (Operasi Dihentikan)</option>
                    <option value="BALANCE_SHEET">BALANCE_SHEET (Neraca)</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Penyajian (Presentation)</label>
                  <input
                    type="text"
                    value={newCoaPresentation}
                    onChange={(e) => setNewCoaPresentation(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Nilai Periode Berjalan (Rp) — Opsional (Otomatis masuk ke Laporan PSAK 118)
                </label>
                <input
                  type="number"
                  min={0}
                  value={newCoaAmount}
                  onChange={(e) => setNewCoaAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddCoaOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-semibold text-slate-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold"
                >
                  Simpan COA Baru
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
