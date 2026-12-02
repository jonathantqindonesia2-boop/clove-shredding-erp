'use client';

import React, { useState } from 'react';
import {
  Boxes,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  DollarSign,
  Factory,
  Gauge,
  LayoutDashboard,
  LayoutGrid,
  Orbit,
  PanelLeftClose,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  TrendingUp,
  Truck,
  Wrench,
  X,
} from 'lucide-react';
import { TabKey } from './TabNavigation';

interface SidebarItem {
  id: TabKey;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string | null;
  badgeColor?: string;
}

interface SidebarGroup {
  id: string;
  title: string;
  items: SidebarItem[];
}

interface SidebarNavigationProps {
  activeTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
  isOpenDesktop: boolean;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onToggleDesktop: () => void;
  orderCount: number;
  delayCount: number;
  batchCount: number;
  machineCount: number;
  poCount: number;
  criticalPartsCount?: number;
  allowedModules?: TabKey[];
}

export function getModuleMeta(tab: TabKey): { group: string; label: string } {
  const map: Record<TabKey, { group: string; label: string }> = {
    dashboard: { group: 'Semua Sistem', label: 'Dashboard Eksekutif' },
    orders: { group: 'Operasional & Produksi', label: 'Order & Antrian' },
    procurement: { group: 'Operasional & Produksi', label: 'Pengadaan & MRP' },
    production: { group: 'Operasional & Produksi', label: 'Pengerjaan & QC Mutu' },
    machines: { group: 'Operasional & Produksi', label: 'Mesin & Keterlambatan' },
    inventory: { group: 'Gudang & Logistik', label: 'Stock In / Out & Locator' },
    spareparts: { group: 'Gudang & Logistik', label: 'Sparepart & Maintenance' },
    shipments: { group: 'Gudang & Logistik', label: 'Monitoring Pengiriman' },
    finance: { group: 'Keuangan & Mutu', label: 'Laporan Keuangan & HPP' },
    analytics: { group: 'Keuangan & Mutu', label: 'Analisis Mendalam' },
    ims: { group: 'Keuangan & Mutu', label: 'Manajemen Mutu (IMS 360°)' },
    users: { group: 'Sistem & Keamanan', label: 'Akses & Audit Log' },
  };
  return map[tab] || { group: 'Sistem', label: tab };
}

export default function SidebarNavigation({
  activeTab,
  onSelectTab,
  isOpenDesktop,
  isOpenMobile,
  onCloseMobile,
  onToggleDesktop,
  orderCount,
  delayCount,
  batchCount,
  machineCount,
  poCount,
  criticalPartsCount = 0,
  allowedModules,
}: SidebarNavigationProps) {
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    ops: true,
    warehouse: true,
    finance_ims: true,
    security: true,
  });

  const groups: SidebarGroup[] = [
    {
      id: 'ops',
      title: 'OPERASIONAL & PRODUKSI',
      items: [
        {
          id: 'orders',
          label: 'Order & Antrian',
          icon: ClipboardList,
          badge: `${orderCount}`,
          badgeColor: 'bg-white/15 text-emerald-200',
        },
        {
          id: 'procurement',
          label: 'Pengadaan & MRP',
          icon: ShoppingCart,
          badge: `${poCount} PO`,
          badgeColor: 'bg-teal-400/20 text-teal-200',
        },
        {
          id: 'production',
          label: 'Pengerjaan & QC Mutu',
          icon: Sparkles,
          badge: `${batchCount}`,
          badgeColor: 'bg-emerald-400/20 text-emerald-200',
        },
        {
          id: 'machines',
          label: 'Mesin & Keterlambatan',
          icon: Gauge,
          badge: delayCount > 0 ? `${delayCount} Alert` : `${machineCount} Unit`,
          badgeColor: delayCount > 0 ? 'bg-amber-400/25 text-amber-200' : 'bg-white/15 text-slate-200',
        },
      ],
    },
    {
      id: 'warehouse',
      title: 'GUDANG & LOGISTIK',
      items: [
        {
          id: 'inventory',
          label: 'Stock In/Out & Locator',
          icon: Boxes,
        },
        {
          id: 'spareparts',
          label: 'Sparepart & Maintenance',
          icon: Wrench,
          badge: criticalPartsCount > 0 ? `${criticalPartsCount} Kritis` : null,
          badgeColor: 'bg-rose-400/25 text-rose-200',
        },
        {
          id: 'shipments',
          label: 'Monitoring Pengiriman',
          icon: Truck,
        },
      ],
    },
    {
      id: 'finance_ims',
      title: 'KEUANGAN & MUTU (IMS)',
      items: [
        {
          id: 'finance',
          label: 'Laporan Keuangan & HPP',
          icon: DollarSign,
          badge: 'HRIS',
          badgeColor: 'bg-emerald-400/20 text-emerald-200',
        },
        {
          id: 'analytics',
          label: 'Analisis Mendalam',
          icon: TrendingUp,
        },
        {
          id: 'ims',
          label: 'Manajemen Mutu (IMS 360°)',
          icon: Orbit,
          badge: 'ISO',
          badgeColor: 'bg-blue-400/25 text-blue-200',
        },
      ],
    },
    {
      id: 'security',
      title: 'SISTEM & KEAMANAN',
      items: [
        {
          id: 'users',
          label: 'Akses & Audit Log',
          icon: ShieldCheck,
          badge: 'RBAC',
          badgeColor: 'bg-purple-400/25 text-purple-200',
        },
      ],
    },
  ];

  const isAllowed = (id: TabKey) =>
    !allowedModules || allowedModules.length === 0 || allowedModules.includes(id);

  const toggleGroup = (groupId: string) => {
    setExpandedGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  const handleSelect = (tab: TabKey) => {
    onSelectTab(tab);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="h-full flex flex-col bg-gradient-to-b from-[#0b3b28] via-[#092f20] to-[#061e15] text-white select-none shadow-2xl">
      {/* Top Brand Bar inside Sidebar */}
      <div className="px-4 py-4 border-b border-white/10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-white shadow-md shrink-0">
            <Factory className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="font-extrabold text-sm tracking-tight truncate">
              Clove<span className="text-emerald-400">ERP</span>
            </div>
            <div className="text-[10px] text-emerald-200/80 truncate">
              Sistem Terpadu Pabrik Cengkeh
            </div>
          </div>
        </div>

        <button
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-emerald-200 hover:text-white hover:bg-white/10"
          aria-label="Tutup Menu"
        >
          <X className="h-4 w-4" />
        </button>

        <button
          onClick={onToggleDesktop}
          className="hidden lg:inline-flex p-1.5 rounded-lg text-emerald-200/80 hover:text-white hover:bg-white/10 transition"
          title="Sembunyikan Sidebar"
        >
          <PanelLeftClose className="h-4 w-4" />
        </button>
      </div>

      {/* Scrollable Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-4">
        {/* Semua Sistem / Dashboard Eksekutif */}
        {isAllowed('dashboard') && (
          <button
            onClick={() => handleSelect('dashboard')}
            className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold transition ${
              activeTab === 'dashboard'
                ? 'bg-white/15 text-white border border-white/15 shadow-sm'
                : 'text-emerald-100/85 hover:bg-white/10 hover:text-white border border-transparent'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <LayoutGrid
                className={`h-4 w-4 ${
                  activeTab === 'dashboard' ? 'text-amber-400' : 'text-emerald-300'
                }`}
              />
              <span>Semua Sistem (Dashboard)</span>
            </div>
            {delayCount > 0 && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/80 text-white">
                {delayCount}
              </span>
            )}
          </button>
        )}

        {/* Grouped Collapsible Sections */}
        {groups.map((group) => {
          const visibleItems = group.items.filter((item) => isAllowed(item.id));
          if (visibleItems.length === 0) return null;
          const isExpanded = expandedGroups[group.id] !== false;

          return (
            <div key={group.id} className="space-y-1">
              <button
                type="button"
                onClick={() => toggleGroup(group.id)}
                className="w-full flex items-center justify-between px-2.5 py-1 text-[10px] font-bold tracking-wider text-emerald-300/75 hover:text-emerald-200 transition"
              >
                <span>{group.title}</span>
                {isExpanded ? (
                  <ChevronDown className="h-3.5 w-3.5" />
                ) : (
                  <ChevronRight className="h-3.5 w-3.5" />
                )}
              </button>

              {isExpanded && (
                <div className="space-y-1 pl-1">
                  {visibleItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleSelect(item.id)}
                        className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                          isActive
                            ? 'bg-white/15 text-white border border-white/15 shadow-sm'
                            : 'text-emerald-100/80 hover:bg-white/10 hover:text-white border border-transparent'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Icon
                            className={`h-4 w-4 shrink-0 ${
                              isActive ? 'text-amber-400' : 'text-emerald-300/80'
                            }`}
                          />
                          <span className="truncate">{item.label}</span>
                        </div>

                        {item.badge && (
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${item.badgeColor}`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom Helper Note */}
      <div className="p-3.5 border-t border-white/10 bg-black/20 text-[11px] text-emerald-200/80">
        <div className="flex items-center gap-2 font-semibold text-white">
          <LayoutDashboard className="h-3.5 w-3.5 text-emerald-400" />
          <span>Navigasi Modul Cepat</span>
        </div>
        <p className="text-[10px] text-emerald-200/70 mt-0.5 leading-relaxed">
          Klik modul di samping untuk memuat dan menampilkan fitur secara langsung.
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-300 ease-in-out print:hidden ${
          isOpenDesktop ? 'w-68' : 'w-0 overflow-hidden'
        }`}
        style={{ width: isOpenDesktop ? '272px' : '0px' }}
      >
        <div className="sticky top-0 h-screen w-[272px]">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 lg:hidden flex print:hidden">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10 animate-fade-in">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
