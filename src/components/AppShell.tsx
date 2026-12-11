import React, { useState } from 'react';
import { useArmada } from '../context/ArmadaContext';
import { NavPage } from '../types/rental';

interface NavItem {
  id: NavPage;
  label: string;
  icon: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'master-data', label: 'Master Data', icon: 'database' },
  { id: 'raw-data', label: 'Raw Data', icon: 'receipt_long' },
  { id: 'laporan', label: 'Laporan', icon: 'bar_chart' },
];

const PAGE_HEADER_META: Record<NavPage, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Dashboard Operasional',
    subtitle: 'Pemantauan status armada, jadwal kembali, dan transaksi harian',
  },
  'master-data': {
    title: 'Master Data',
    subtitle: 'Pengelolaan data induk armada kendaraan, penyewa, pengemudi, dan tarif',
  },
  'raw-data': {
    title: 'Raw Data',
    subtitle: 'Catatan mentah log transaksi sewa, serah terima unit, dan telemetri odometer',
  },
  laporan: {
    title: 'Laporan Kinerja & Keuangan',
    subtitle: 'Rekapitulasi pendapatan sewa, biaya perawatan, dan okupansi per kategori armada',
  },
};

const BRANCHES = ['Jakarta Selatan', 'Jakarta Pusat', 'Tangerang BSD', 'Bekasi Barat'];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { activePage, setActivePage, toastMessage } = useArmada();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [branch, setBranch] = useState('Jakarta Selatan');
  const [branchMenuOpen, setBranchMenuOpen] = useState(false);

  const headerMeta = PAGE_HEADER_META[activePage];

  const handleSelectPage = (page: NavPage) => {
    setActivePage(page);
    setMobileDrawerOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-light-surface text-light-on-surface">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-60 lg:shrink-0 bg-light-surface-container-lowest border-r border-light-outline-variant min-h-screen">
        <div className="px-gutter-lg py-gutter-lg border-b border-light-outline-variant flex items-center gap-gutter-md">
          <div className="w-9 h-9 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              directions_car
            </span>
          </div>
          <div className="min-w-0">
            <p className="font-headline text-title-md text-light-on-surface">ArmadaFlow</p>
            <p className="font-body text-label-sm text-light-on-surface-variant">Sewa Kendaraan</p>
          </div>
        </div>

        <nav aria-label="Menu Utama" className="flex-1 p-gutter-md flex flex-col gap-gutter-xs">
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectPage(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full text-left flex items-center gap-gutter-md px-gutter-md py-gutter-sm rounded font-label text-label-lg transition-colors duration-state-change whitespace-nowrap ${
                  isActive
                    ? 'bg-light-surface-variant text-light-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
                }`}
              >
                <span
                  className="material-symbols-outlined text-headline-md"
                  style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-gutter-md border-t border-light-outline-variant flex items-center gap-gutter-md">
          <div className="w-8 h-8 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
            <span className="font-label text-label-sm">RP</span>
          </div>
          <div className="min-w-0">
            <p className="font-label text-label-lg text-light-on-surface truncate">Raka Pratama</p>
            <p className="font-body text-label-sm text-light-on-surface-variant truncate">Admin Loket</p>
          </div>
        </div>
      </aside>

      {/* Mobile Slide-over Drawer */}
      {mobileDrawerOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigasi Utama"
        >
          <div
            className="fixed inset-0 bg-light-inverse-surface opacity-50"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <aside className="relative w-64 max-w-full bg-light-surface-container-lowest border-r border-light-outline-variant min-h-screen flex flex-col z-50">
            <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <div className="w-8 h-8 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                    directions_car
                  </span>
                </div>
                <span className="font-headline text-title-md text-light-on-surface">ArmadaFlow</span>
              </div>
              <button
                type="button"
                aria-label="Tutup menu"
                onClick={() => setMobileDrawerOpen(false)}
                className="inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant text-light-on-surface-variant hover:bg-light-surface-container-low"
              >
                <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <nav aria-label="Menu Utama Mobile" className="flex-1 p-gutter-md flex flex-col gap-gutter-xs">
              {NAV_ITEMS.map((item) => {
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectPage(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`w-full text-left flex items-center gap-gutter-md px-gutter-md py-gutter-sm rounded font-label text-label-lg whitespace-nowrap ${
                      isActive
                        ? 'bg-light-surface-variant text-light-primary'
                        : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
                    }`}
                  >
                    <span
                      className="material-symbols-outlined text-headline-md"
                      style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-gutter-md border-t border-light-outline-variant flex items-center gap-gutter-md">
              <div className="w-8 h-8 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
                <span className="font-label text-label-sm">RP</span>
              </div>
              <div>
                <p className="font-label text-label-lg text-light-on-surface">Raka Pratama</p>
                <p className="font-body text-label-sm text-light-on-surface-variant">Admin Loket</p>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Shared Top Bar */}
        <header className="sticky top-0 z-20 bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-lg lg:px-gutter-xl py-gutter-md flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md min-w-0">
            <button
              type="button"
              aria-label="Buka menu navigasi"
              onClick={() => setMobileDrawerOpen(true)}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low shrink-0"
            >
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                menu
              </span>
            </button>
            <div className="min-w-0">
              <h1 className="font-headline text-headline-md lg:text-headline-lg text-light-on-surface truncate">
                {headerMeta.title}
              </h1>
              <p className="font-body text-body-sm text-light-on-surface-variant hidden sm:block truncate">
                {headerMeta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-gutter-sm shrink-0 relative">
            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setBranchMenuOpen((o) => !o)}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container transition-colors duration-state-change whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-body-md text-light-primary" aria-hidden="true">
                  location_on
                </span>
                <span className="font-body text-body-sm">Cabang: {branch}</span>
              </button>
              {branchMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setBranchMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-1 w-48 bg-light-surface-container-lowest border border-light-outline-variant rounded shadow-md z-20 py-1">
                    {BRANCHES.map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => {
                          setBranch(b);
                          setBranchMenuOpen(false);
                        }}
                        className={`w-full text-left px-gutter-md py-gutter-sm font-body text-body-sm transition-colors ${
                          b === branch
                            ? 'bg-light-surface-variant text-light-primary font-medium'
                            : 'text-light-on-surface hover:bg-light-surface-container-low'
                        }`}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
            <div className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant whitespace-nowrap">
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                calendar_today
              </span>
              <span className="font-mono text-mono-sm tabular-nums">10 Des 2026</span>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-xl max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Action Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-light-inverse-surface text-light-inverse-on-surface px-gutter-lg py-gutter-md rounded shadow-lg border border-light-outline-variant/20 flex items-center gap-gutter-sm max-w-md"
        >
          <span className="material-symbols-outlined text-headline-md text-accent shrink-0" aria-hidden="true">
            check_circle
          </span>
          <span className="font-body text-body-sm">{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
