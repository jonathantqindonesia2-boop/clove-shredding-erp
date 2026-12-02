'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Boxes,
  Calculator,
  Cpu,
  Download,
  Filter,
  MapPin,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShoppingBag,
  Sliders,
  Warehouse,
  X,
} from 'lucide-react';
import {
  InventoryCategory,
  InventoryItem,
  Machine,
  Order,
  StockMutation,
  WarehouseFormulaConfig,
} from '../lib/types';
import PeriodFilterBar, {
  DEFAULT_PERIOD_FILTER,
  PeriodFilterState,
  downloadCsv,
  matchesPeriodFilter,
} from './PeriodFilterBar';

interface InventoryModuleProps {
  inventory: InventoryItem[];
  mutations: StockMutation[];
  orders?: Order[];
  machines?: Machine[];
  onOpenAddMutation: () => void;
  onUpdateInventoryItem?: (updated: InventoryItem) => void;
  onBulkUpdateInventory?: (updatedList: InventoryItem[]) => void;
}

export default function InventoryModule({
  inventory,
  mutations,
  orders = [],
  machines = [],
  onOpenAddMutation,
  onUpdateInventoryItem,
  onBulkUpdateInventory,
}: InventoryModuleProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('Semua');
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'IN' | 'OUT'>('ALL');
  const [periodFilter, setPeriodFilter] = useState<PeriodFilterState>(DEFAULT_PERIOD_FILTER);

  // Konfigurasi Formulasi Min/Max & Kapasitas Gudang (Dapat Diedit)
  const [formulaConfig, setFormulaConfig] = useState<WarehouseFormulaConfig>({
    totalWarehouseCapacityKg: 120000, // 120 Ton total kapasitas gudang
    operatingHoursPerDay: 16, // 2 shift x 8 jam
    safetyStockDays: 3, // Cadangan aman 3 hari
    maxCoverDays: 10, // Maksimal cakupan 10 hari
    leadTimeDays: 2, // Rata-rata lead time petani 2 hari
  });
  const [isFormulaOpen, setIsFormulaOpen] = useState(true);

  // Modal Edit Locatoring & Min/Max per Item
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [draftLocatorCode, setDraftLocatorCode] = useState('');
  const [draftStorageBin, setDraftStorageBin] = useState('');
  const [draftMinKg, setDraftMinKg] = useState(0);
  const [draftMaxKg, setDraftMaxKg] = useState(0);
  const [draftIsManual, setDraftIsManual] = useState(false);

  // ==========================================
  // KALKULASI FORMULASI MIN & MAX DINAMIS
  // ==========================================
  const demandAndCapacity = useMemo(() => {
    const activeOrders = orders.filter((o) => o.status !== 'Selesai');
    const activeOrderDemandKg =
      activeOrders.length > 0
        ? activeOrders.reduce((sum, o) => sum + Math.max(0, o.quantityKg - o.processedKg), 0)
        : orders.reduce((sum, o) => sum + o.quantityKg, 0);

    const activeMachines = machines.filter((m) => m.status !== 'Maintenance');
    const effectiveMachineKgPerHour = activeMachines.reduce(
      (sum, m) => sum + m.capacityKgPerHour * (m.efficiencyPercent / 100),
      0
    );
    const dailyMachineCapacityKg = Math.round(
      effectiveMachineKgPerHour * formulaConfig.operatingHoursPerDay
    );

    const totalCurrentStockKg = inventory.reduce((sum, item) => sum + item.currentStockKg, 0);
    const warehouseUtilizationPct = Math.round(
      (totalCurrentStockKg / Math.max(1, formulaConfig.totalWarehouseCapacityKg)) * 100
    );

    return {
      activeOrdersCount: activeOrders.length,
      activeOrderDemandKg,
      activeMachinesCount: activeMachines.length,
      totalMachinesCount: machines.length,
      effectiveMachineKgPerHour: Math.round(effectiveMachineKgPerHour),
      dailyMachineCapacityKg,
      totalCurrentStockKg,
      warehouseUtilizationPct,
    };
  }, [orders, machines, inventory, formulaConfig]);

  // Hitung Rekomendasi Min & Max per Item berdasarkan Order, Kapasitas Mesin & Kapasitas Gudang
  const calculateItemFormula = (item: InventoryItem) => {
    const { activeOrderDemandKg, dailyMachineCapacityKg } = demandAndCapacity;
    const sameCategoryCount = Math.max(
      1,
      inventory.filter((i) => i.category === item.category).length
    );
    const shareWeight = 1 / sameCategoryCount;
    const baseDailyKg = dailyMachineCapacityKg > 0 ? dailyMachineCapacityKg : 3500;

    let recommendedMin = item.minBufferKg;
    let recommendedMax = item.maxCapacityKg || item.minBufferKg * 3;

    if (item.category === 'RAW_MATERIAL') {
      const rawDailyNeed = baseDailyKg / 0.89; // asumsi rendemen 89%
      recommendedMin = Math.round(
        (rawDailyNeed * (formulaConfig.leadTimeDays + formulaConfig.safetyStockDays) +
          activeOrderDemandKg * 0.15) *
          shareWeight
      );
      const warehouseCapLimit = Math.round(formulaConfig.totalWarehouseCapacityKg * 0.58 * shareWeight);
      const formulaMax = Math.round(
        rawDailyNeed * formulaConfig.maxCoverDays * shareWeight + activeOrderDemandKg * 0.25 * shareWeight
      );
      recommendedMax = Math.max(recommendedMin + 2000, Math.min(warehouseCapLimit, formulaMax));
    } else if (item.category === 'FINISHED_GOODS') {
      recommendedMin = Math.round(
        (baseDailyKg * formulaConfig.safetyStockDays * 0.5 + activeOrderDemandKg * 0.12) * shareWeight
      );
      const warehouseCapLimit = Math.round(formulaConfig.totalWarehouseCapacityKg * 0.26 * shareWeight);
      const formulaMax = Math.round(
        baseDailyKg * formulaConfig.maxCoverDays * 0.45 * shareWeight +
          activeOrderDemandKg * 0.35 * shareWeight
      );
      recommendedMax = Math.max(recommendedMin + 1500, Math.min(warehouseCapLimit, formulaMax));
    } else {
      // BYPRODUCT_DUST atau STEMS
      recommendedMin = Math.round(baseDailyKg * 0.06 * formulaConfig.safetyStockDays);
      const warehouseCapLimit = Math.round(formulaConfig.totalWarehouseCapacityKg * 0.08);
      recommendedMax = Math.max(recommendedMin * 3, Math.min(warehouseCapLimit, recommendedMin * 5));
    }

    return { recommendedMin, recommendedMax };
  };

  const handleApplyFormulaToAll = () => {
    if (!onBulkUpdateInventory) return;
    const updated = inventory.map((item) => {
      if (item.isManualMinMax) return item;
      const { recommendedMin, recommendedMax } = calculateItemFormula(item);
      return {
        ...item,
        minBufferKg: recommendedMin,
        maxCapacityKg: recommendedMax,
      };
    });
    onBulkUpdateInventory(updated);
  };

  const openEditModal = (item: InventoryItem) => {
    const { recommendedMin, recommendedMax } = calculateItemFormula(item);
    setEditingItem(item);
    setDraftLocatorCode(item.locatorCode || 'LOC-001');
    setDraftStorageBin(item.storageBin);
    setDraftIsManual(Boolean(item.isManualMinMax));
    setDraftMinKg(item.isManualMinMax ? item.minBufferKg : recommendedMin);
    setDraftMaxKg(item.isManualMinMax ? item.maxCapacityKg || recommendedMax : recommendedMax);
  };

  const handleSaveItemEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !onUpdateInventoryItem) return;
    const { recommendedMin, recommendedMax } = calculateItemFormula(editingItem);
    const finalMin = draftIsManual ? Math.max(0, draftMinKg) : recommendedMin;
    const finalMax = draftIsManual
      ? Math.max(finalMin + 100, draftMaxKg)
      : Math.max(finalMin + 100, recommendedMax);

    onUpdateInventoryItem({
      ...editingItem,
      locatorCode: draftLocatorCode.trim() || 'LOC-001',
      storageBin: draftStorageBin.trim() || editingItem.storageBin,
      minBufferKg: finalMin,
      maxCapacityKg: finalMax,
      isManualMinMax: draftIsManual,
    });
    setEditingItem(null);
  };

  const filteredItems = inventory.filter((item) => {
    const matchesCategory = categoryFilter === 'Semua' ? true : item.category === categoryFilter;
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      item.name.toLowerCase().includes(q) ||
      item.sku.toLowerCase().includes(q) ||
      item.storageBin.toLowerCase().includes(q) ||
      (item.locatorCode && item.locatorCode.toLowerCase().includes(q));
    return matchesCategory && matchesSearch;
  });

  const filteredMutations = mutations.filter((m) => {
    const matchesType = typeFilter === 'ALL' ? true : m.type === typeFilter;
    const matchesSearch =
      m.itemName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.refDocument.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.partner.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPeriod = matchesPeriodFilter(m.date, periodFilter);
    return matchesType && matchesSearch && matchesPeriod;
  });

  const handleExportMutationsCsv = () => {
    downloadCsv(
      `mutasi-gudang-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Tanggal', 'Tipe', 'Item', 'Jumlah (Kg)', 'Dokumen Ref', 'Partner'],
      filteredMutations.map((m) => [m.date, m.type, m.itemName, m.quantityKg, m.refDocument, m.partner])
    );
  };

  const getCategoryLabel = (cat: InventoryCategory) => {
    switch (cat) {
      case 'RAW_MATERIAL':
        return { label: 'Bahan Baku', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
      case 'FINISHED_GOODS':
        return { label: 'Barang Jadi (Rajang)', color: 'bg-blue-50 text-blue-700 border-blue-200' };
      case 'BYPRODUCT_DUST':
        return { label: 'Debu Siklon (Byproduct)', color: 'bg-amber-50 text-amber-700 border-amber-200' };
      case 'STEMS':
        return { label: 'Gagang Cengkeh', color: 'bg-orange-50 text-orange-700 border-orange-200' };
    }
  };

  return (
    <div className="space-y-6">
      <PeriodFilterBar
        value={periodFilter}
        onChange={setPeriodFilter}
        totalCount={mutations.length}
        filteredCount={filteredMutations.length}
        label="Periode Mutasi Gudang"
        onExportCsv={handleExportMutationsCsv}
        exportLabel="Tarik Data Mutasi (CSV)"
      />

      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <Boxes className="h-5 w-5 text-emerald-600" />
            <h2 className="text-base font-bold text-slate-900">
              Monitoring Stock In / Out, Locatoring &amp; Min-Max Inventori Terpadu
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Pelacakan stok real-time, kode area locatoring gudang, serta formulasi Min/Max dinamis berbasis order,
            kapasitas mesin &amp; kapasitas gudang.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsFormulaOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold px-3.5 py-2.5 rounded-xl transition"
          >
            <Calculator className="h-4 w-4 text-blue-600" />
            <span>{isFormulaOpen ? 'Tutup Formulasi Min/Max' : 'Buka Formulasi Min/Max'}</span>
          </button>

          <button
            onClick={onOpenAddMutation}
            className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition shadow-xs whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>Catat Mutasi Stok (In / Out)</span>
          </button>
        </div>
      </div>

      {/* PANEL FORMULASI MIN / MAX STOCK DINAMIS */}
      {isFormulaOpen && (
        <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white rounded-2xl p-5 sm:p-6 shadow-md border border-slate-700 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                <Sliders className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold">
                  Engine Formulasi Minimum &amp; Maksimum Stok (Order + Mesin + Kapasitas Gudang)
                </h3>
                <p className="text-[11px] text-slate-300">
                  Otomatis menyesuaikan rekomendasi batas aman stok saat terjadi penambahan order, penambahan mesin,
                  atau perubahan kapasitas gudang.
                </p>
              </div>
            </div>

            {onBulkUpdateInventory && (
              <button
                onClick={handleApplyFormulaToAll}
                className="inline-flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs px-4 py-2 rounded-xl transition shadow-sm active:scale-95 self-start lg:self-auto"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Sinkronkan Formula ke Semua Item</span>
              </button>
            )}
          </div>

          {/* 3 Driver Cards: Orders, Machines, Warehouse */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="bg-white/10 backdrop-blur-xs rounded-xl p-4 border border-white/10 space-y-1">
              <div className="flex items-center justify-between text-slate-300">
                <span className="font-semibold">Rekapan Permintaan / Order Aktif</span>
                <ShoppingBag className="h-4 w-4 text-amber-300" />
              </div>
              <div className="text-xl font-extrabold text-white">
                {demandAndCapacity.activeOrderDemandKg.toLocaleString('id-ID')} kg
              </div>
              <p className="text-[11px] text-slate-300">
                Dari {demandAndCapacity.activeOrdersCount || orders.length} order terdaftar (terupdate otomatis)
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-xs rounded-xl p-4 border border-white/10 space-y-1">
              <div className="flex items-center justify-between text-slate-300">
                <span className="font-semibold">Kapasitas Mesin Terpasang</span>
                <Cpu className="h-4 w-4 text-cyan-300" />
              </div>
              <div className="text-xl font-extrabold text-white">
                {demandAndCapacity.dailyMachineCapacityKg.toLocaleString('id-ID')} kg/hari
              </div>
              <p className="text-[11px] text-slate-300">
                {demandAndCapacity.activeMachinesCount}/{demandAndCapacity.totalMachinesCount} mesin aktif (
                {demandAndCapacity.effectiveMachineKgPerHour.toLocaleString('id-ID')} kg/jam &times;{' '}
                {formulaConfig.operatingHoursPerDay} jam)
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-xs rounded-xl p-4 border border-white/10 space-y-1.5">
              <div className="flex items-center justify-between text-slate-300">
                <span className="font-semibold">Kapasitas Total Gudang</span>
                <Warehouse className="h-4 w-4 text-emerald-300" />
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-xl font-extrabold text-white">
                  {demandAndCapacity.totalCurrentStockKg.toLocaleString('id-ID')}
                </span>
                <span className="text-[11px] text-slate-300">
                  / {formulaConfig.totalWarehouseCapacityKg.toLocaleString('id-ID')} kg (
                  {demandAndCapacity.warehouseUtilizationPct}%)
                </span>
              </div>
              <div className="w-full bg-slate-900/60 h-1.5 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    demandAndCapacity.warehouseUtilizationPct > 90
                      ? 'bg-rose-400'
                      : demandAndCapacity.warehouseUtilizationPct > 75
                      ? 'bg-amber-400'
                      : 'bg-emerald-400'
                  }`}
                  style={{ width: `${Math.min(100, demandAndCapacity.warehouseUtilizationPct)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Editable Formula Parameters */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs pt-1">
            <div>
              <label className="text-[11px] text-slate-300 block mb-1">Kapasitas Gudang (Kg)</label>
              <input
                type="number"
                min={10000}
                step={5000}
                value={formulaConfig.totalWarehouseCapacityKg}
                onChange={(e) =>
                  setFormulaConfig((prev) => ({
                    ...prev,
                    totalWarehouseCapacityKg: Number(e.target.value) || 0,
                  }))
                }
                className="w-full px-3 py-1.5 rounded-xl bg-slate-900/70 border border-white/20 text-white font-bold focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>

            <div>
              <label className="text-[11px] text-slate-300 block mb-1">Jam Operasi / Hari</label>
              <input
                type="number"
                min={1}
                max={24}
                value={formulaConfig.operatingHoursPerDay}
                onChange={(e) =>
                  setFormulaConfig((prev) => ({
                    ...prev,
                    operatingHoursPerDay: Number(e.target.value) || 1,
                  }))
                }
                className="w-full px-3 py-1.5 rounded-xl bg-slate-900/70 border border-white/20 text-white font-bold focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>

            <div>
              <label className="text-[11px] text-slate-300 block mb-1">Lead Time Supplier (Hari)</label>
              <input
                type="number"
                min={1}
                max={30}
                value={formulaConfig.leadTimeDays}
                onChange={(e) =>
                  setFormulaConfig((prev) => ({
                    ...prev,
                    leadTimeDays: Number(e.target.value) || 1,
                  }))
                }
                className="w-full px-3 py-1.5 rounded-xl bg-slate-900/70 border border-white/20 text-white font-bold focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>

            <div>
              <label className="text-[11px] text-slate-300 block mb-1">Safety Stock (Hari)</label>
              <input
                type="number"
                min={1}
                max={30}
                value={formulaConfig.safetyStockDays}
                onChange={(e) =>
                  setFormulaConfig((prev) => ({
                    ...prev,
                    safetyStockDays: Number(e.target.value) || 1,
                  }))
                }
                className="w-full px-3 py-1.5 rounded-xl bg-slate-900/70 border border-white/20 text-white font-bold focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>

            <div>
              <label className="text-[11px] text-slate-300 block mb-1">Max Cover (Hari)</label>
              <input
                type="number"
                min={2}
                max={60}
                value={formulaConfig.maxCoverDays}
                onChange={(e) =>
                  setFormulaConfig((prev) => ({
                    ...prev,
                    maxCoverDays: Number(e.target.value) || 2,
                  }))
                }
                className="w-full px-3 py-1.5 rounded-xl bg-slate-900/70 border border-white/20 text-white font-bold focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>
          </div>
        </div>
      )}

      {/* Search & Category Filter */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Cari Komoditas, SKU, Kode Locator (LOC-...), atau Nama Area Gudang..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="py-2 px-3 rounded-xl border border-slate-200 text-xs text-slate-700 bg-white focus:ring-2 focus:ring-emerald-500/20"
        >
          <option value="Semua">Semua Kategori Gudang</option>
          <option value="RAW_MATERIAL">Bahan Baku</option>
          <option value="FINISHED_GOODS">Barang Jadi (Rajang)</option>
          <option value="BYPRODUCT_DUST">Debu Siklon (Byproduct)</option>
          <option value="STEMS">Gagang Cengkeh</option>
        </select>
      </div>

      {/* Stock Balance Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredItems.map((item) => {
          const catInfo = getCategoryLabel(item.category);
          const { recommendedMin, recommendedMax } = calculateItemFormula(item);
          const activeMin = item.minBufferKg;
          const activeMax = item.maxCapacityKg || recommendedMax;
          const isLowStock = item.currentStockKg < activeMin;
          const isOverMax = item.currentStockKg > activeMax;
          const fillPct = Math.min(100, Math.round((item.currentStockKg / Math.max(1, activeMax)) * 100));

          return (
            <div
              key={item.id}
              className={`bg-white border rounded-2xl p-5 shadow-xs transition hover:shadow-md flex flex-col justify-between ${
                isOverMax
                  ? 'border-rose-400 bg-rose-50/20'
                  : isLowStock
                  ? 'border-amber-400 bg-amber-50/20'
                  : 'border-slate-200'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${catInfo.color}`}
                  >
                    {catInfo.label}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[11px] text-slate-400 font-semibold">
                      {item.sku}
                    </span>
                    {onUpdateInventoryItem && (
                      <button
                        onClick={() => openEditModal(item)}
                        title="Edit Lokasi Locatoring & Min/Max Stok"
                        className="p-1 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <h3 className="text-sm font-bold text-slate-900 mt-2">{item.name}</h3>

                {/* Locatoring Badge */}
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-900 text-emerald-300">
                    <MapPin className="h-3 w-3" />
                    {item.locatorCode || 'LOC-000'}
                  </span>
                  <span className="text-[11px] font-medium text-slate-600">{item.storageBin}</span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 space-y-2.5">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-slate-500">Stok Tersedia:</span>
                  <div className="text-right">
                    <span className="text-xl font-bold text-slate-900">
                      {item.currentStockKg.toLocaleString('id-ID')}
                    </span>
                    <span className="text-xs text-slate-500 ml-1">kg</span>
                  </div>
                </div>

                {/* Progress Bar Min/Max */}
                <div className="space-y-1">
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        isOverMax
                          ? 'bg-rose-500'
                          : isLowStock
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                      }`}
                      style={{ width: `${fillPct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">
                      Min: <strong>{activeMin.toLocaleString('id-ID')}</strong> kg
                    </span>
                    <span className="text-slate-500">
                      Maks: <strong>{activeMax.toLocaleString('id-ID')}</strong> kg
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[10px] pt-1 border-t border-slate-100/80">
                  <span className="text-slate-400">
                    Formula: {recommendedMin.toLocaleString('id-ID')} –{' '}
                    {recommendedMax.toLocaleString('id-ID')} kg (
                    {item.isManualMinMax ? 'Manual' : 'Auto'})
                  </span>
                  <span
                    className={`font-bold ${
                      isOverMax
                        ? 'text-rose-600'
                        : isLowStock
                        ? 'text-amber-600'
                        : 'text-emerald-600'
                    }`}
                  >
                    {isOverMax ? 'Melebihi Maks!' : isLowStock ? 'Perlu Restock!' : 'Aman'}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Mutation History Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Buku Mutasi Barang (Stock In / Stock Out Ledger)
            </h3>
            <p className="text-xs text-slate-500">
              Log keluar masuk stok dengan nomor dokumen referensi
            </p>
          </div>

          <div className="flex items-center gap-1.5 text-xs">
            {(['ALL', 'IN', 'OUT'] as const).map((type) => (
              <button
                key={type}
                onClick={() => setTypeFilter(type)}
                className={`px-3 py-1 rounded-lg font-medium transition ${
                  typeFilter === type
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {type === 'ALL' ? 'Semua' : type === 'IN' ? 'Stok Masuk (IN)' : 'Stok Keluar (OUT)'}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-4 py-3 font-semibold">Waktu &amp; ID</th>
                <th className="px-4 py-3 font-semibold">Tipe</th>
                <th className="px-4 py-3 font-semibold">Nama Komoditas</th>
                <th className="px-4 py-3 font-semibold text-right">Jumlah (kg)</th>
                <th className="px-4 py-3 font-semibold">Dokumen Referensi</th>
                <th className="px-4 py-3 font-semibold">Mitra / Asal / Tujuan</th>
                <th className="px-4 py-3 font-semibold">Petugas Logistik</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredMutations.map((mut) => (
                <tr key={mut.id} className="hover:bg-slate-50/70 transition">
                  <td className="px-4 py-3.5">
                    <span className="font-mono font-bold text-slate-800 block">{mut.id}</span>
                    <span className="text-[11px] text-slate-500">{mut.date}</span>
                  </td>
                  <td className="px-4 py-3.5">
                    {mut.type === 'IN' ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        <ArrowDownLeft className="h-3 w-3" />
                        MASUK (IN)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                        <ArrowUpRight className="h-3 w-3" />
                        KELUAR (OUT)
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 font-medium text-slate-800">{mut.itemName}</td>
                  <td className="px-4 py-3.5 text-right font-mono font-bold text-slate-900">
                    {mut.type === 'IN' ? '+' : '-'}
                    {mut.quantityKg.toLocaleString('id-ID')}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-slate-600">{mut.refDocument}</td>
                  <td className="px-4 py-3.5 text-slate-600">{mut.partner}</td>
                  <td className="px-4 py-3.5 text-slate-500">{mut.operator}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL EDIT LOCATORING & MIN/MAX STOK */}
      {editingItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-100 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Edit Locatoring &amp; Batas Min/Max Stok
                  </h3>
                  <p className="text-xs text-slate-500">{editingItem.name}</p>
                </div>
              </div>
              <button
                onClick={() => setEditingItem(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveItemEdit} className="space-y-4 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Kode Area Locator *</label>
                  <input
                    type="text"
                    required
                    placeholder="mis. LOC-A01"
                    value={draftLocatorCode}
                    onChange={(e) => setDraftLocatorCode(e.target.value.toUpperCase())}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div className="col-span-2">
                  <label className="font-semibold text-slate-700 block mb-1">Nama Area / Zona Gudang *</label>
                  <input
                    type="text"
                    required
                    placeholder="mis. Silo Bahan Baku A-1"
                    value={draftStorageBin}
                    onChange={(e) => setDraftStorageBin(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Mode Perhitungan Min/Max */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800">Mode Penentuan Min / Max Stok</span>
                  <div className="inline-flex rounded-xl bg-slate-200 p-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setDraftIsManual(false);
                        const { recommendedMin, recommendedMax } = calculateItemFormula(editingItem);
                        setDraftMinKg(recommendedMin);
                        setDraftMaxKg(recommendedMax);
                      }}
                      className={`px-3 py-1 rounded-lg font-semibold transition ${
                        !draftIsManual ? 'bg-white text-emerald-700 shadow-2xs' : 'text-slate-600'
                      }`}
                    >
                      Auto Formula
                    </button>
                    <button
                      type="button"
                      onClick={() => setDraftIsManual(true)}
                      className={`px-3 py-1 rounded-lg font-semibold transition ${
                        draftIsManual ? 'bg-white text-blue-700 shadow-2xs' : 'text-slate-600'
                      }`}
                    >
                      Edit Manual
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Minimum Stock (Kg)</label>
                    <input
                      type="number"
                      min={0}
                      disabled={!draftIsManual}
                      value={draftMinKg}
                      onChange={(e) => setDraftMinKg(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 disabled:bg-slate-100 disabled:text-slate-500 font-bold"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Maksimum Stock (Kg)</label>
                    <input
                      type="number"
                      min={100}
                      disabled={!draftIsManual}
                      value={draftMaxKg}
                      onChange={(e) => setDraftMaxKg(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 disabled:bg-slate-100 disabled:text-slate-500 font-bold"
                    />
                  </div>
                </div>

                <p className="text-[11px] text-slate-500">
                  {draftIsManual
                    ? 'Mode Manual: Anda bebas menentukan batas Min & Maks sesuai kebijakan gudang.'
                    : 'Mode Auto Formula: Nilai otomatis mengikuti rekapan order aktif, kapasitas mesin, dan kapasitas gudang.'}
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-4 py-2 font-semibold rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-md"
                >
                  Simpan Pengaturan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
