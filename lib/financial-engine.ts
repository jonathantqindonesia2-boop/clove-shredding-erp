import { BatchQC, InventoryItem, Machine, Order, Shipment } from './types';
import {
  BalanceSheetStatement,
  ChartOfAccount,
  HRISPayrollAllocation,
  JournalEntry,
  PricingConfig,
  ProfitAndLossStatement,
  PurchaseOrder,
} from './financial-types';
import { DEFAULT_PRICING_CONFIG } from './initial-data';
import { SparePart, SparePartStockMutation } from './sparepart-types';

export const FACTORY_COA: ChartOfAccount[] = [
  { code: '1001', name: 'Kas & Rekening Operasional Bank', category: 'ASSET', normalBalance: 'DEBIT', psak118Category: 'BALANCE_SHEET', psak118Presentation: 'Current Assets - Cash' },
  { code: '1100', name: 'Piutang Usaha Klien Rokok Kretek', category: 'ASSET', normalBalance: 'DEBIT', psak118Category: 'BALANCE_SHEET', psak118Presentation: 'Current Assets - Trade Receivables' },
  { code: '1201', name: 'Persediaan Bahan Baku Bunga Cengkeh', category: 'ASSET', normalBalance: 'DEBIT', psak118Category: 'BALANCE_SHEET', psak118Presentation: 'Current Assets - Inventories' },
  { code: '1202', name: 'Persediaan Cengkeh Rajang Jadi (FG)', category: 'ASSET', normalBalance: 'DEBIT', psak118Category: 'BALANCE_SHEET', psak118Presentation: 'Current Assets - Inventories' },
  { code: '1203', name: 'Persediaan Hasil Samping (Debu & Gagang)', category: 'ASSET', normalBalance: 'DEBIT', psak118Category: 'BALANCE_SHEET', psak118Presentation: 'Current Assets - Inventories' },
  { code: '1204', name: 'Persediaan Suku Cadang & Komponen Mesin', category: 'ASSET', normalBalance: 'DEBIT', psak118Category: 'BALANCE_SHEET', psak118Presentation: 'Current Assets - Spareparts' },
  { code: '1501', name: 'Mesin Perajang Rotary & Sistem Siklon', category: 'ASSET', normalBalance: 'DEBIT', psak118Category: 'BALANCE_SHEET', psak118Presentation: 'Non-Current Assets - PPE' },
  { code: '1502', name: 'Armada Truk Ekspedisi Pendingin', category: 'ASSET', normalBalance: 'DEBIT', psak118Category: 'BALANCE_SHEET', psak118Presentation: 'Non-Current Assets - PPE' },
  { code: '1599', name: 'Akumulasi Penyusutan Aset Tetap', category: 'ASSET', normalBalance: 'CREDIT', psak118Category: 'BALANCE_SHEET', psak118Presentation: 'Non-Current Assets - Acc. Depr.' },
  { code: '2101', name: 'Hutang Usaha Petani & Pengepul Cengkeh', category: 'LIABILITY', normalBalance: 'CREDIT', psak118Category: 'BALANCE_SHEET', psak118Presentation: 'Current Liabilities - Trade Payables' },
  { code: '2102', name: 'Hutang Gaji & Lembur Karyawan (HRIS)', category: 'LIABILITY', normalBalance: 'CREDIT', psak118Category: 'BALANCE_SHEET', psak118Presentation: 'Current Liabilities - Accrued Payroll' },
  { code: '2103', name: 'Hutang Pajak Badan & Kewajiban Pajak', category: 'LIABILITY', normalBalance: 'CREDIT', psak118Category: 'BALANCE_SHEET', psak118Presentation: 'Current Liabilities - Tax Payable' },
  { code: '2104', name: 'Hutang Usaha Supplier Suku Cadang & Teknik', category: 'LIABILITY', normalBalance: 'CREDIT', psak118Category: 'BALANCE_SHEET', psak118Presentation: 'Current Liabilities - Trade Payables' },
  { code: '3001', name: 'Modal Disetor Pemegang Saham', category: 'EQUITY', normalBalance: 'CREDIT', psak118Category: 'BALANCE_SHEET', psak118Presentation: 'Equity - Share Capital' },
  { code: '3101', name: 'Laba Ditahan (Retained Earnings)', category: 'EQUITY', normalBalance: 'CREDIT', psak118Category: 'BALANCE_SHEET', psak118Presentation: 'Equity - Retained Earnings' },
  { code: '4101', name: 'Pendapatan Penjualan Cengkeh Rajang Prima', category: 'REVENUE', normalBalance: 'CREDIT', psak118Category: 'OPERATING', psak118Presentation: 'Revenue' },
  { code: '4102', name: 'Pendapatan Penjualan Debu Siklon (Dupa)', category: 'REVENUE', normalBalance: 'CREDIT', psak118Category: 'OPERATING', psak118Presentation: 'Revenue (Byproduct)' },
  { code: '4103', name: 'Pendapatan Penjualan Gagang Sortir (Atsiri)', category: 'REVENUE', normalBalance: 'CREDIT', psak118Category: 'OPERATING', psak118Presentation: 'Revenue (Byproduct)' },
  { code: '5101', name: 'Beban Pokok: Pemakaian Bahan Baku Cengkeh', category: 'COGS', normalBalance: 'DEBIT', psak118Category: 'OPERATING', psak118Presentation: 'Cost of Sales' },
  { code: '5102', name: 'Beban Pokok: Upah Tenaga Kerja Langsung (HRIS)', category: 'COGS', normalBalance: 'DEBIT', psak118Category: 'OPERATING', psak118Presentation: 'Cost of Sales / Employee Expenses' },
  { code: '5103', name: 'Beban Pokok: Listrik & Daya Mesin Perajang', category: 'COGS', normalBalance: 'DEBIT', psak118Category: 'OPERATING', psak118Presentation: 'Factory Overhead' },
  { code: '5104', name: 'Beban Pokok: Asah & Penggantian Pisau', category: 'COGS', normalBalance: 'DEBIT', psak118Category: 'OPERATING', psak118Presentation: 'Factory Overhead' },
  { code: '5105', name: 'Beban Pokok: Kemasan Sak Goni & Plastik', category: 'COGS', normalBalance: 'DEBIT', psak118Category: 'OPERATING', psak118Presentation: 'Factory Overhead' },
  { code: '5106', name: 'Beban Pokok: Penyusutan Mesin Pabrik', category: 'COGS', normalBalance: 'DEBIT', psak118Category: 'OPERATING', psak118Presentation: 'Depreciation' },
  { code: '5107', name: 'Beban Pokok: Pemakaian Suku Cadang & Perawatan Mesin', category: 'COGS', normalBalance: 'DEBIT', psak118Category: 'OPERATING', psak118Presentation: 'Maintenance Overhead' },
  { code: '6101', name: 'Beban Logistik, Bahan Bakar Truk & Tol', category: 'EXPENSE', normalBalance: 'DEBIT', psak118Category: 'OPERATING', psak118Presentation: 'Selling & Distribution Expenses' },
  { code: '6102', name: 'Beban Gaji Manajemen & Administrasi (HRIS)', category: 'EXPENSE', normalBalance: 'DEBIT', psak118Category: 'OPERATING', psak118Presentation: 'General & Admin Expenses' },
  { code: '6103', name: 'Beban Operasional Kantor & Pemeliharaan', category: 'EXPENSE', normalBalance: 'DEBIT', psak118Category: 'OPERATING', psak118Presentation: 'Other Operating Expenses' },
  { code: '4201', name: 'Pendapatan Bunga Deposito & Jasa Giro', category: 'REVENUE', normalBalance: 'CREDIT', psak118Category: 'INVESTING', psak118Presentation: 'Investment Income' },
  { code: '4202', name: 'Keuntungan / Kerugian Pelepasan Investasi', category: 'REVENUE', normalBalance: 'CREDIT', psak118Category: 'INVESTING', psak118Presentation: 'Gain on Investment' },
  { code: '7101', name: 'Beban Bunga Pinjaman Bank & Kredit Modal', category: 'EXPENSE', normalBalance: 'DEBIT', psak118Category: 'FINANCING', psak118Presentation: 'Finance Expenses' },
  { code: '7102', name: 'Beban Bunga Liabilitas Sewa (Leasing)', category: 'EXPENSE', normalBalance: 'DEBIT', psak118Category: 'FINANCING', psak118Presentation: 'Finance Expenses' },
  { code: '8101', name: 'Beban Pajak Penghasilan Badan Kini (PPh 22%)', category: 'EXPENSE', normalBalance: 'DEBIT', psak118Category: 'INCOME_TAX', psak118Presentation: 'Income Tax Expenses' },
  { code: '9101', name: 'Laba / Rugi Operasi yang Dihentikan', category: 'REVENUE', normalBalance: 'CREDIT', psak118Category: 'DISCONTINUED', psak118Presentation: 'Discontinued Operations' },
];

export function generateFinancialStatements(
  orders: Order[],
  batches: BatchQC[],
  inventory: InventoryItem[],
  shipments: Shipment[],
  hrisPayroll: HRISPayrollAllocation,
  pricing: PricingConfig = DEFAULT_PRICING_CONFIG,
  purchaseOrders: PurchaseOrder[] = [],
  spareParts: SparePart[] = [],
  sparePartMutations: SparePartStockMutation[] = [],
  customCoaAccounts: ChartOfAccount[] = []
): {
  pnl: ProfitAndLossStatement;
  balanceSheet: BalanceSheetStatement;
  journalEntries: JournalEntry[];
  unitCostPerKg: number;
  averageSellingPricePerKg: number;
} {
  // 1. REVENUE CALCULATION MENGGUNAKAN HARGA JUAL DINAMIS
  const pricePerCutSize: Record<string, number> = {
    '0.4mm': pricing.sellingPrice04mm,
    '0.6mm': pricing.sellingPrice06mm,
    '0.8mm': pricing.sellingPrice08mm,
    '1.0mm': pricing.sellingPrice10mm,
    '1.2mm': pricing.sellingPrice12mm,
  };

  let cloveCleanSales = 0;
  let totalProcessedKg = 0;

  orders.forEach((o) => {
    const rate = pricePerCutSize[o.cutSize] || pricing.sellingPrice06mm;
    const billedKg = Math.max(o.processedKg, o.status === 'Selesai' ? o.quantityKg : 0);
    cloveCleanSales += billedKg * rate;
    totalProcessedKg += billedKg;
  });

  // Penjualan Byproduct menggunakan harga jual byproduct dinamis
  const totalDustKg = batches.reduce((sum, b) => sum + b.dustKg, 0);
  const totalStemKg = batches.reduce((sum, b) => sum + b.stemKg, 0);
  const dustByproductSales = totalDustKg * pricing.byproductDustPrice;
  const stemByproductSales = totalStemKg * pricing.byproductStemPrice;

  const totalRevenue = cloveCleanSales + dustByproductSales + stemByproductSales;

  // 2. COGS (HPP) CALCULATION MENGGUNAKAN HARGA BELI & OVERHEAD DINAMIS
  const totalRawInputKg = batches.reduce((sum, b) => sum + b.rawInputKg, 0);
  const rawMaterialPricePerKg = pricing.rawClovePriceZanzibar;
  const directMaterialsCost = totalRawInputKg * rawMaterialPricePerKg;

  // Direct Labor dari Integrasi HRIS
  const directLaborCost = hrisPayroll.directLaborTotal + hrisPayroll.overtimeDirectLabor;

  // Factory Overhead (BOP) dinamis
  const powerElectricity = Math.round(totalRawInputKg * pricing.electricityPerKg);
  const bladeMaintenance = Math.round(totalRawInputKg * pricing.bladeWearPerKg);
  // Biaya pemakaian suku cadang aktual dari mutasi OUT_MAINTENANCE mesin
  const sparePartsMaintenance = sparePartMutations
    .filter((m) => m.type === 'OUT_MAINTENANCE')
    .reduce((sum, m) => sum + m.totalAmount, 0);
  const packagingSupplies = Math.round((totalProcessedKg / 50) * pricing.packagingPricePerBag);
  const depreciationMachines = 12500000;
  const totalOverhead = powerElectricity + bladeMaintenance + sparePartsMaintenance + packagingSupplies + depreciationMachines;

  const totalCOGS = directMaterialsCost + directLaborCost + totalOverhead;
  const grossProfit = totalRevenue - totalCOGS;
  const grossMarginPercent = totalRevenue > 0 ? Number(((grossProfit / totalRevenue) * 100).toFixed(2)) : 0;

  // 3. OPERATING EXPENSES (OPEX) & PSAK 118 5-CATEGORY CLASSIFICATION
  const deliveryAndLogistics = shipments.length * 3750000;
  const administrativeSalaries = hrisPayroll.administrativeTotal + hrisPayroll.indirectLaborTotal;
  const officeAndGeneralSupplies = 8200000;

  // Agregasi akun COA tambahan (Custom COA) sesuai kategori PSAK 118
  const sumCustomByPsak = (cat: string, signMode: 'CREDIT_POS' | 'DEBIT_NEG') =>
    customCoaAccounts
      .filter((c) => c.psak118Category === cat && (c.customAmount || 0) !== 0)
      .reduce((sum, c) => {
        const amt = c.customAmount || 0;
        const isCredit = c.normalBalance === 'CREDIT';
        if (signMode === 'CREDIT_POS') return sum + (isCredit ? amt : -amt);
        return sum + (isCredit ? -amt : amt);
      }, 0);

  const customOperatingRev = customCoaAccounts
    .filter((c) => c.psak118Category === 'OPERATING' && c.category === 'REVENUE')
    .reduce((s, c) => s + (c.customAmount || 0), 0);
  const customOperatingExp = customCoaAccounts
    .filter((c) => c.psak118Category === 'OPERATING' && (c.category === 'EXPENSE' || c.category === 'COGS'))
    .reduce((s, c) => s + (c.customAmount || 0), 0);

  const totalOpex = deliveryAndLogistics + administrativeSalaries + officeAndGeneralSupplies + customOperatingExp;

  // Subtotal Wajib 1 PSAK 118: Laba/Rugi Operasi (Operating Profit)
  const operatingIncome = grossProfit + customOperatingRev - totalOpex;

  // B. Investing Category (PSAK 118)
  const depositInterestIncome = 4500000; // [4201] Pendapatan bunga deposito
  const investmentGainLoss = 0; // [4202]
  const otherInvestingNet = sumCustomByPsak('INVESTING', 'CREDIT_POS');
  const totalInvesting = depositInterestIncome + investmentGainLoss + otherInvestingNet;

  // Subtotal Wajib 2 PSAK 118: Laba/Rugi Sebelum Pendanaan dan Pajak Penghasilan
  const profitBeforeFinancingAndTax = operatingIncome + totalInvesting;

  // C. Financing Category (PSAK 118)
  const bankLoanInterestExpense = 6250000; // [7101] Beban bunga pinjaman modal kerja
  const leaseLiabilityInterestExpense = 1850000; // [7102] Beban bunga liabilitas sewa armada
  const otherFinancingNet = sumCustomByPsak('FINANCING', 'CREDIT_POS');
  const totalFinancing = -(bankLoanInterestExpense + leaseLiabilityInterestExpense) + otherFinancingNet;

  const profitBeforeIncomeTax = profitBeforeFinancingAndTax + totalFinancing;

  // D. Income Tax Category (PSAK 118)
  const customTax = sumCustomByPsak('INCOME_TAX', 'DEBIT_NEG');
  const taxExpense = (profitBeforeIncomeTax > 0 ? Math.round(profitBeforeIncomeTax * 0.22) : 0) + customTax;
  const profitFromContinuingOperations = profitBeforeIncomeTax - taxExpense;

  // E. Discontinued Operations (PSAK 118)
  const discontinuedOperations = sumCustomByPsak('DISCONTINUED', 'CREDIT_POS');

  const netIncome = profitFromContinuingOperations + discontinuedOperations;
  const netMarginPercent = totalRevenue > 0 ? Number(((netIncome / totalRevenue) * 100).toFixed(2)) : 0;

  // UKTM / MPM (CALK PSAK 118): Rekonsiliasi Operating Profit ke EBITDA
  const ebitdaUktm = operatingIncome + depreciationMachines;

  const pnl: ProfitAndLossStatement = {
    period: 'PSAK 118 (2027) · Live Dynamic',
    revenue: {
      cloveCleanSales,
      dustByproductSales,
      stemByproductSales,
      totalRevenue: totalRevenue + customOperatingRev,
    },
    cogs: {
      rawMaterialBeginning: 1850000000,
      rawMaterialPurchases: directMaterialsCost * 1.2,
      rawMaterialEnding: 1650000000,
      directMaterialsCost,
      directLaborCost,
      factoryOverhead: {
        powerElectricity,
        bladeMaintenance,
        sparePartsMaintenance,
        packagingSupplies,
        depreciationMachines,
        totalOverhead,
      },
      totalCOGS,
    },
    grossProfit: grossProfit + customOperatingRev,
    grossMarginPercent,
    operatingExpenses: {
      deliveryAndLogistics,
      administrativeSalaries,
      officeAndGeneralSupplies,
      totalOpex,
    },
    operatingIncome,
    investingCategory: {
      depositInterestIncome,
      investmentGainLoss,
      otherInvestingNet,
      totalInvesting,
    },
    profitBeforeFinancingAndTax,
    financingCategory: {
      bankLoanInterestExpense,
      leaseLiabilityInterestExpense,
      otherFinancingNet,
      totalFinancing,
    },
    profitBeforeIncomeTax,
    taxExpense,
    profitFromContinuingOperations,
    discontinuedOperations,
    ebitdaUktm,
    netIncome,
    netMarginPercent,
  };

  // 4. BALANCE SHEET
  const rawStock = inventory.find((i) => i.category === 'RAW_MATERIAL')?.currentStockKg || 25000;
  const fgStock = inventory.find((i) => i.category === 'FINISHED_GOODS')?.currentStockKg || 10000;
  const dustStock = inventory.find((i) => i.category === 'BYPRODUCT_DUST')?.currentStockKg || 2500;

  const rawMaterialInventory = rawStock * rawMaterialPricePerKg;
  const finishedGoodsInventory = fgStock * (totalProcessedKg > 0 ? Math.round(totalCOGS / totalProcessedKg) : 118000);
  const byproductInventory = dustStock * pricing.byproductDustPrice;
  const sparePartInventory = spareParts.reduce((sum, p) => sum + p.stockQty * p.unitCost, 0);

  const cashAndBank = 1250000000 + netIncome * 0.45;
  const accountsReceivable = totalRevenue * 0.35;
  const totalCurrentAssets =
    cashAndBank + accountsReceivable + rawMaterialInventory + finishedGoodsInventory + byproductInventory + sparePartInventory;

  const shreddingMachinery = 650000000;
  const transportVehicles = 420000000;
  const accumulatedDepreciation = 145000000;
  const netFixedAssets = shreddingMachinery + transportVehicles - accumulatedDepreciation;
  const totalAssets = totalCurrentAssets + netFixedAssets;

  // Accounts Payable: Pembelian bahan baku tempo dari purchase orders yang berstatus aktif
  const pendingPOAmount = purchaseOrders
    .filter((po) => po.status === 'Dalam Pengiriman' || po.status === 'Diterima Penuh (Selesai)')
    .reduce((sum, po) => sum + po.totalAmount * 0.5, 0);

  const accountsPayableSuppliers = Math.max(directMaterialsCost * 0.4, pendingPOAmount);
  const accruedPayrollHRIS = hrisPayroll.totalPayrollExpense * 0.5;
  const taxPayable = taxExpense;
  const totalCurrentLiabilities = accountsPayableSuppliers + accruedPayrollHRIS + taxPayable;
  const totalLiabilities = totalCurrentLiabilities;

  const shareCapital = 3500000000;
  const retainedEarnings = totalAssets - totalLiabilities - shareCapital - netIncome;
  const totalEquity = shareCapital + retainedEarnings + netIncome;

  const balanceSheet: BalanceSheetStatement = {
    asOfDate: '18 November 2026',
    assets: {
      currentAssets: {
        cashAndBank,
        accountsReceivable,
        rawMaterialInventory,
        finishedGoodsInventory,
        byproductInventory,
        sparePartInventory,
        totalCurrentAssets,
      },
      fixedAssets: {
        shreddingMachinery,
        transportVehicles,
        accumulatedDepreciation,
        netFixedAssets,
      },
      totalAssets,
    },
    liabilities: {
      currentLiabilities: {
        accountsPayableSuppliers,
        accruedPayrollHRIS,
        taxPayable,
        totalCurrentLiabilities,
      },
      totalLiabilities,
    },
    equity: {
      shareCapital,
      retainedEarnings,
      currentPeriodEarnings: netIncome,
      totalEquity,
    },
    isBalanced: Math.abs(totalAssets - (totalLiabilities + totalEquity)) < 1,
  };

  // 5. AUTOMATED DOUBLE-ENTRY JOURNAL ENTRIES
  const journalEntries: JournalEntry[] = [
    {
      id: 'JRN-2026-11-001',
      date: '2026-11-18 08:30',
      referenceNumber: 'BATCH-PROD-MS01',
      description: `Pengakuan Biaya Pemakaian Bahan Baku Cengkeh Kering (@${rawMaterialPricePerKg.toLocaleString('id-ID')}/kg)`,
      sourceModule: 'OPERASIONAL_PERAJANGAN',
      items: [
        { accountCode: '5101', accountName: 'Beban Pokok: Pemakaian Bahan Baku Cengkeh', debit: directMaterialsCost, credit: 0 },
        { accountCode: '1201', accountName: 'Persediaan Bahan Baku Bunga Cengkeh', debit: 0, credit: directMaterialsCost },
      ],
    },
    {
      id: 'JRN-2026-11-002',
      date: '2026-11-18 10:00',
      referenceNumber: 'HRIS-PAYROLL-NOV',
      description: 'Pembebanan Biaya Gaji Tenaga Kerja Langsung Operator & Manajemen Pabrik (Sinkronisasi HRIS)',
      sourceModule: 'HRIS_PAYROLL',
      items: [
        { accountCode: '5102', accountName: 'Beban Pokok: Upah Tenaga Kerja Langsung (HRIS)', debit: directLaborCost, credit: 0 },
        { accountCode: '6102', accountName: 'Beban Gaji Manajemen & Administrasi (HRIS)', debit: administrativeSalaries, credit: 0 },
        { accountCode: '2102', accountName: 'Hutang Gaji & Lembur Karyawan (HRIS)', debit: 0, credit: directLaborCost + administrativeSalaries },
      ],
    },
    {
      id: 'JRN-2026-11-003',
      date: '2026-11-18 11:30',
      referenceNumber: 'DO-2026-11-094',
      description: `Pengiriman Cengkeh Rajang Super ke PT Gudang Garam Tbk (@${pricing.sellingPrice06mm.toLocaleString('id-ID')}/kg)`,
      sourceModule: 'LOGISTIK_PENGIRIMAN',
      items: [
        { accountCode: '1100', accountName: 'Piutang Usaha Klien Rokok Kretek', debit: cloveCleanSales * 0.6, credit: 0 },
        { accountCode: '4101', accountName: 'Pendapatan Penjualan Cengkeh Rajang Prima', debit: 0, credit: cloveCleanSales * 0.6 },
      ],
    },
    {
      id: 'JRN-2026-11-004',
      date: '2026-11-18 12:45',
      referenceNumber: 'BYP-SALE-088',
      description: `Penerimaan Kas Penjualan Debu Siklon ke Industri Dupa (@${pricing.byproductDustPrice.toLocaleString('id-ID')}/kg)`,
      sourceModule: 'GUDANG_INVENTORI',
      items: [
        { accountCode: '1001', accountName: 'Kas & Rekening Operasional Bank', debit: dustByproductSales, credit: 0 },
        { accountCode: '4102', accountName: 'Pendapatan Penjualan Debu Siklon (Dupa)', debit: 0, credit: dustByproductSales },
      ],
    },
  ];

  // Tambahkan jurnal otomatis dari Purchase Orders jika ada yang berstatus diterima
  purchaseOrders
    .filter((po) => po.status === 'Diterima Penuh (Selesai)')
    .forEach((po, idx) => {
      journalEntries.push({
        id: `JRN-PUR-${idx + 1}`,
        date: po.estimatedArrival + ' 09:00',
        referenceNumber: po.poNumber,
        description: `Penerimaan Bahan Baku Bunga Cengkeh dari ${po.supplierName} (${po.receivedKg.toLocaleString('id-ID')} kg @ Rp ${po.unitPrice.toLocaleString('id-ID')})`,
        sourceModule: 'PENGADAAN_PEMBELIAN',
        items: [
          { accountCode: '1201', accountName: 'Persediaan Bahan Baku Bunga Cengkeh', debit: po.totalAmount, credit: 0 },
          { accountCode: '2101', accountName: 'Hutang Usaha Petani & Pengepul Cengkeh', debit: 0, credit: po.totalAmount },
        ],
      });
    });

  // Tambahkan jurnal otomatis dari Pengeluaran Suku Cadang Mesin (OUT_MAINTENANCE)
  sparePartMutations
    .filter((m) => m.type === 'OUT_MAINTENANCE')
    .forEach((mut, idx) => {
      journalEntries.push({
        id: `JRN-SP-OUT-${idx + 1}`,
        date: mut.date,
        referenceNumber: mut.requisitionNumber || mut.mutationNumber,
        description: `Pengakuan Pemakaian Suku Cadang ${mut.partName} (${mut.partCode}) pada Mesin ${mut.targetMachineCode || 'Pabrik'} [${mut.quantity} ${mut.unit}]`,
        sourceModule: 'PERAWATAN_MESIN',
        items: [
          { accountCode: '5107', accountName: 'Beban Pokok: Pemakaian Suku Cadang & Perawatan Mesin', debit: mut.totalAmount, credit: 0 },
          { accountCode: '1204', accountName: 'Persediaan Suku Cadang & Komponen Mesin', debit: 0, credit: mut.totalAmount },
        ],
      });
    });

  // Tambahkan jurnal otomatis dari Penerimaan Pembelian Suku Cadang (IN_PURCHASE)
  sparePartMutations
    .filter((m) => m.type === 'IN_PURCHASE')
    .forEach((mut, idx) => {
      journalEntries.push({
        id: `JRN-SP-IN-${idx + 1}`,
        date: mut.date,
        referenceNumber: mut.purchasePoNumber || mut.mutationNumber,
        description: `Penerimaan Pembelian Suku Cadang ${mut.partName} dari ${mut.supplierName || 'Supplier'} (${mut.quantity} ${mut.unit} @ Rp ${mut.unitCost.toLocaleString('id-ID')})`,
        sourceModule: 'GUDANG_SPAREPART',
        items: [
          { accountCode: '1204', accountName: 'Persediaan Suku Cadang & Komponen Mesin', debit: mut.totalAmount, credit: 0 },
          { accountCode: '2104', accountName: 'Hutang Usaha Supplier Suku Cadang & Teknik', debit: 0, credit: mut.totalAmount },
        ],
      });
    });

  const unitCostPerKg = totalProcessedKg > 0 ? Math.round(totalCOGS / totalProcessedKg) : 118000;
  const averageSellingPricePerKg = totalProcessedKg > 0 ? Math.round(cloveCleanSales / totalProcessedKg) : 142000;

  return {
    pnl,
    balanceSheet,
    journalEntries,
    unitCostPerKg,
    averageSellingPricePerKg,
  };
}
