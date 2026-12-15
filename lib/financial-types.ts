export type Psak118Category =
  | 'OPERATING'
  | 'INVESTING'
  | 'FINANCING'
  | 'INCOME_TAX'
  | 'DISCONTINUED'
  | 'BALANCE_SHEET';

export interface ChartOfAccount {
  code: string;
  name: string;
  category: 'ASSET' | 'LIABILITY' | 'EQUITY' | 'REVENUE' | 'COGS' | 'EXPENSE';
  normalBalance: 'DEBIT' | 'CREDIT';
  psak118Category?: Psak118Category;
  psak118Presentation?: string;
  customAmount?: number;
  isCustom?: boolean;
}

export interface JournalEntry {
  id: string;
  date: string;
  referenceNumber: string; // e.g. BATCH-01, PO-088, PAYROLL-2026-11, DO-094
  description: string;
  sourceModule:
    | 'OPERASIONAL_PERAJANGAN'
    | 'HRIS_PAYROLL'
    | 'LOGISTIK_PENGIRIMAN'
    | 'GUDANG_INVENTORI'
    | 'PENGADAAN_PEMBELIAN'
    | 'GUDANG_SPAREPART'
    | 'PERAWATAN_MESIN';
  items: {
    accountCode: string;
    accountName: string;
    debit: number;
    credit: number;
  }[];
}

export interface PricingConfig {
  // Harga Beli Bahan Baku & Overhead (IDR)
  rawClovePriceZanzibar: number; // default Rp 105.000 / kg
  rawClovePriceSikotok: number;  // default Rp 95.000 / kg
  packagingPricePerBag: number;  // default Rp 8.500 / sak 50kg
  electricityPerKg: number;      // default Rp 850 / kg
  bladeWearPerKg: number;        // default Rp 620 / kg

  // Harga Jual Cengkeh Rajang Bersih per Ukuran (IDR / kg)
  sellingPrice04mm: number;      // default Rp 155.000 / kg (Mikro Halus)
  sellingPrice06mm: number;      // default Rp 145.000 / kg (Super Prima)
  sellingPrice08mm: number;      // default Rp 138.000 / kg (Standar Kretek)
  sellingPrice10mm: number;      // default Rp 132.000 / kg (Regular Medium)
  sellingPrice12mm: number;      // default Rp 128.000 / kg (Kasar)

  // Harga Jual Hasil Samping / Byproduct (IDR / kg)
  byproductDustPrice: number;    // default Rp 24.000 / kg (Debu Siklon Dupa)
  byproductStemPrice: number;    // default Rp 18.000 / kg (Gagang Minyak Atsiri)
}

export type PurchaseStatus =
  | 'Draf Pengajuan'
  | 'PO Terkirim ke Supplier'
  | 'Dalam Pengiriman'
  | 'Tiba & Uji Sampling QC'
  | 'Diterima Penuh (Selesai)';

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  linkedCustomerOrderId?: string;
  customerName?: string;
  supplierName: string;
  supplierContact: string;
  commodityType: 'Bunga Cengkeh Zanzibar Super' | 'Bunga Cengkeh Sikotok' | 'Cengkeh Kering Sortir Lokal';
  quantityKg: number;
  receivedKg: number;
  unitPrice: number;
  totalAmount: number;
  orderDate: string;
  estimatedArrival: string;
  targetMoisturePercent: number; // Syarat mutu kadar air (e.g. 12.0%)
  status: PurchaseStatus;
  paymentTerms: 'Tempo 30 Hari' | 'DP 50% + Pelunasan' | 'Tunai / COD';
  notes?: string;
}

export interface ProfitAndLossStatement {
  period: string;
  revenue: {
    cloveCleanSales: number; // Penjualan rajangan prima
    dustByproductSales: number; // Penjualan debu siklon
    stemByproductSales: number; // Penjualan gagang
    totalRevenue: number;
  };
  cogs: {
    rawMaterialBeginning: number;
    rawMaterialPurchases: number;
    rawMaterialEnding: number;
    directMaterialsCost: number; // Pemakaian cengkeh mentah
    directLaborCost: number; // Upah operator mesin perajang (DARI HRIS)
    factoryOverhead: {
      powerElectricity: number; // Listrik mesin perajang & blower
      bladeMaintenance: number; // Asah & ganti pisau
      sparePartsMaintenance: number; // Nilai pemakaian suku cadang mesin aktual (DARI MUTASI STOCK OUT)
      packagingSupplies: number; // Sak goni & plastik kedap
      depreciationMachines: number; // Penyusutan mesin rajang
      totalOverhead: number;
    };
    totalCOGS: number; // HPP
  };
  grossProfit: number;
  grossMarginPercent: number;
  operatingExpenses: {
    deliveryAndLogistics: number; // Dari modul shipment (BBM, supir, tol)
    administrativeSalaries: number; // Gaji manajemen & staff (DARI HRIS)
    officeAndGeneralSupplies: number;
    totalOpex: number;
  };
  operatingIncome: number; // Operating Profit (Subtotal Wajib 1 PSAK 118)
  investingCategory: {
    depositInterestIncome: number; // [4201] Pendapatan Bunga Deposito
    investmentGainLoss: number; // [4202] Keuntungan/Kerugian Investasi
    otherInvestingNet: number;
    totalInvesting: number;
  };
  profitBeforeFinancingAndTax: number; // Subtotal Wajib 2 PSAK 118 (Operating Profit + Investing)
  financingCategory: {
    bankLoanInterestExpense: number; // [7101] Beban Bunga Pinjaman Bank
    leaseLiabilityInterestExpense: number; // [7102] Beban Bunga Liabilitas Sewa
    otherFinancingNet: number;
    totalFinancing: number;
  };
  profitBeforeIncomeTax: number;
  taxExpense: number; // [8101] Beban PPh Badan Kini (22%)
  profitFromContinuingOperations: number;
  discontinuedOperations: number; // [9101] Operasi yang Dihentikan
  ebitdaUktm: number; // UKTM / MPM (Operating Profit + Penyusutan) untuk CALK PSAK 118
  netIncome: number; // Laba Bersih
  netMarginPercent: number;
}

export interface BalanceSheetStatement {
  asOfDate: string;
  assets: {
    currentAssets: {
      cashAndBank: number;
      accountsReceivable: number; // Piutang dagang pabrik rokok
      rawMaterialInventory: number; // Nilai rupiah cengkeh mentah di gudang
      finishedGoodsInventory: number; // Nilai rupiah cengkeh rajang siap kirim
      byproductInventory: number; // Nilai debu siklon & gagang
      sparePartInventory: number; // Nilai rupiah persediaan suku cadang mesin di gudang
      totalCurrentAssets: number;
    };
    fixedAssets: {
      shreddingMachinery: number; // Mesin perajang & siklon
      transportVehicles: number; // Truk box ekspedisi
      accumulatedDepreciation: number;
      netFixedAssets: number;
    };
    totalAssets: number;
  };
  liabilities: {
    currentLiabilities: {
      accountsPayableSuppliers: number; // Hutang ke petani cengkeh
      accruedPayrollHRIS: number; // Hutang gaji & lembur operator (DARI HRIS)
      taxPayable: number;
      totalCurrentLiabilities: number;
    };
    totalLiabilities: number;
  };
  equity: {
    shareCapital: number; // Modal disetor
    retainedEarnings: number; // Laba ditahan
    currentPeriodEarnings: number; // Laba periode berjalan
    totalEquity: number;
  };
  isBalanced: boolean;
}

export interface HRISPayrollAllocation {
  periodMonth: string;
  totalEmployees: number;
  directLaborTotal: number; // TKL: Operator mesin (Budi, Agus, Hendra)
  overtimeDirectLabor: number; // Lembur pengerjaan rush orders
  indirectLaborTotal: number; // TKTL: Maintenance, Teknisi Pisau, QC
  administrativeTotal: number; // Gaji Direksi, HR, Accounting
  bpjsCompanyTotal: number; // BPJS Kesehatan & Ketenagakerjaan porsi pabrik
  totalPayrollExpense: number;
  syncTimestamp: string;
  sourceEndpoint: string;
}
