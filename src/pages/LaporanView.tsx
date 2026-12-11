import React, { useMemo, useState } from 'react';
import { useArmada } from '../context/ArmadaContext';
import { REPORT_SNAPSHOTS } from '../data/seedData';
import { VehicleCategory } from '../types/rental';
import { downloadCsv, formatPercent, formatRupiah, formatRupiahJuta } from '../utils/formatters';

type SortField = 'hariSewa' | 'okupansi' | 'pendapatanBersih';

const CATEGORY_BAR_COLOR: Record<VehicleCategory, string> = {
  MPV: 'bg-light-primary',
  SUV: 'bg-light-secondary',
  'City Car': 'bg-accent',
  Niaga: 'bg-warning',
};

export function LaporanView() {
  const { showToast } = useArmada();
  const [selectedPeriod, setSelectedPeriod] = useState<string>('Desember 2026 (Berjalan)');
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua Kategori');
  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null);
  const [sortField, setSortField] = useState<SortField>('pendapatanBersih');
  const [sortAsc, setSortAsc] = useState<boolean>(false);

  const snapshot = REPORT_SNAPSHOTS[selectedPeriod] ?? REPORT_SNAPSHOTS['Desember 2026 (Berjalan)'];

  const filteredCategories = useMemo(() => {
    if (selectedCategory === 'Semua Kategori') return snapshot.categoryContributions;
    return snapshot.categoryContributions.filter((c) => c.kategori === selectedCategory);
  }, [snapshot, selectedCategory]);

  const filteredUnits = useMemo(() => {
    const base =
      selectedCategory === 'Semua Kategori'
        ? snapshot.unitPerformances
        : snapshot.unitPerformances.filter((u) => u.kategori === selectedCategory);

    return [...base].sort((a, b) => {
      const diff = a[sortField] - b[sortField];
      return sortAsc ? diff : -diff;
    });
  }, [snapshot, selectedCategory, sortField, sortAsc]);

  // Adjust KPI numbers cleanly when filtering to a single category
  const kpiData = useMemo(() => {
    if (selectedCategory === 'Semua Kategori') {
      return {
        pendapatanJt: snapshot.totalPendapatanJt,
        targetLabel: snapshot.targetPctLabel,
        okupansiPct: snapshot.rataOkupansiPct,
        okupansiDelta: snapshot.okupansiDeltaLabel,
        biayaJt: snapshot.biayaPerawatanJt,
        biayaRasio: snapshot.biayaRasioLabel,
      };
    }

    const catRow = snapshot.categoryContributions.find((c) => c.kategori === selectedCategory);
    const catShare = catRow ? catRow.persen / 100 : 1;
    const catRevenueJt = catRow ? catRow.pendapatanJt : snapshot.totalPendapatanJt;
    const catBiayaJt = Number((snapshot.biayaPerawatanJt * catShare).toFixed(2));
    const avgCatOkupansi =
      filteredUnits.length > 0
        ? filteredUnits.reduce((sum, u) => sum + u.okupansi, 0) / filteredUnits.length
        : snapshot.rataOkupansiPct;

    return {
      pendapatanJt: catRevenueJt,
      targetLabel: `${catRow?.persen ?? 100}% kontribusi total`,
      okupansiPct: avgCatOkupansi,
      okupansiDelta: `Kategori ${selectedCategory}`,
      biayaJt: catBiayaJt,
      biayaRasio: `${formatPercent((catBiayaJt / Math.max(0.1, catRevenueJt)) * 100)} dari pendapatan`,
    };
  }, [snapshot, selectedCategory, filteredUnits]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc((a) => !a);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportExcel = () => {
    const cleanPeriod = snapshot.periodLabel.replace(/\s+/g, '_');
    downloadCsv(
      `Laporan_ArmadaFlow_${cleanPeriod}.csv`,
      [
        'Plat Nomor',
        'Unit Kendaraan',
        'Kategori',
        'Hari Sewa',
        'Okupansi (%)',
        'Pendapatan Kotor (Rp)',
        'Biaya Servis (Rp)',
        'Pendapatan Bersih (Rp)',
      ],
      filteredUnits.map((u) => [
        u.platNomor,
        u.unitKendaraan,
        u.kategori,
        u.hariSewa,
        u.okupansi,
        u.pendapatanKotor,
        u.biayaServis,
        u.pendapatanBersih,
      ])
    );
    showToast(`Laporan ${snapshot.periodLabel} berhasil diunduh.`);
  };

  return (
    <>
      {/* Period & Export Toolbar */}
      <section className="no-print bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-md flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-gutter-md">
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <select
            aria-label="Pilih Periode Laporan"
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-body-sm focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
          >
            {Object.keys(REPORT_SNAPSHOTS).map((key) => (
              <option key={key} value={key}>
                {key}
              </option>
            ))}
          </select>
          <select
            aria-label="Filter Kategori Armada"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-body-sm focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
          >
            <option>Semua Kategori</option>
            <option>MPV</option>
            <option>SUV</option>
            <option>City Car</option>
            <option>Niaga</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm bg-light-surface-container-lowest text-light-on-surface rounded border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              print
            </span>
            <span className="font-label text-label-lg">Cetak Ringkasan</span>
          </button>
          <button
            type="button"
            onClick={handleExportExcel}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm bg-light-primary text-light-on-primary rounded border border-light-primary hover:bg-light-primary-container transition-colors duration-state-change whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              download
            </span>
            <span className="font-label text-label-lg">Unduh Laporan Excel</span>
          </button>
        </div>
      </section>

      {/* Financial KPI Strip */}
      <section
        aria-label="Ringkasan Keuangan Periode"
        className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch"
      >
        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col justify-between gap-gutter-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-lg text-light-on-surface-variant">
              Total Pendapatan Sewa
            </h2>
            <span className="material-symbols-outlined text-light-primary text-headline-md" aria-hidden="true">
              account_balance_wallet
            </span>
          </header>
          <div className="flex items-baseline justify-between gap-gutter-sm flex-wrap">
            <p className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface tabular-nums">
              {formatRupiahJuta(kpiData.pendapatanJt)}
            </p>
            <span className="font-body text-body-sm text-light-secondary font-medium">
              {kpiData.targetLabel}
            </span>
          </div>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col justify-between gap-gutter-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-lg text-light-on-surface-variant">
              Rata-rata Okupansi
            </h2>
            <span className="material-symbols-outlined text-light-secondary text-headline-md" aria-hidden="true">
              speed
            </span>
          </header>
          <div className="flex items-baseline justify-between gap-gutter-sm">
            <p className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface tabular-nums">
              {formatPercent(kpiData.okupansiPct)}
            </p>
            <span className="font-body text-body-sm text-light-secondary font-medium">
              {kpiData.okupansiDelta}
            </span>
          </div>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col justify-between gap-gutter-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-lg text-light-on-surface-variant">
              Biaya Perawatan &amp; Servis
            </h2>
            <span className="material-symbols-outlined text-warning text-headline-md" aria-hidden="true">
              build
            </span>
          </header>
          <div className="flex items-baseline justify-between gap-gutter-sm flex-wrap">
            <p className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface tabular-nums">
              {formatRupiahJuta(kpiData.biayaJt)}
            </p>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              {kpiData.biayaRasio}
            </span>
          </div>
        </article>
      </section>

      {/* Charts Split */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-stretch">
        {/* 6-Month Revenue vs Expense */}
        <article className="xl:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col justify-between gap-gutter-lg">
          <header className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-md border-b border-light-outline-variant">
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Pendapatan vs Biaya Operasional (6 Bulan)
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Perbandingan pendapatan kotor sewa terhadap biaya servis armada
              </p>
            </div>
            <div className="flex items-center gap-gutter-md">
              <span className="inline-flex items-center gap-gutter-xs font-body text-body-sm text-light-on-surface-variant">
                <span className="w-3 h-3 rounded-sm bg-light-primary inline-block" /> Pendapatan
              </span>
              <span className="inline-flex items-center gap-gutter-xs font-body text-body-sm text-light-on-surface-variant">
                <span className="w-3 h-3 rounded-sm bg-warning inline-block" /> Biaya Servis
              </span>
            </div>
          </header>

          <div className="grid grid-cols-6 gap-gutter-sm sm:gap-gutter-md items-end h-48 pt-gutter-md">
            {snapshot.monthlySeries.map((pt) => {
              const isHovered = hoveredMonth === pt.bulan;
              return (
                <div
                  key={pt.bulan}
                  onMouseEnter={() => setHoveredMonth(pt.bulan)}
                  onMouseLeave={() => setHoveredMonth(null)}
                  className="flex flex-col items-center gap-gutter-xs h-full justify-end relative cursor-default"
                >
                  {isHovered && (
                    <div className="absolute -top-4 bg-light-inverse-surface text-light-inverse-on-surface px-2 py-1 rounded font-mono text-mono-sm whitespace-nowrap z-10 pointer-events-none">
                      {formatRupiahJuta(pt.pendapatanRp / 1_000_000)} /{' '}
                      {formatRupiahJuta(pt.biayaRp / 1_000_000)}
                    </div>
                  )}
                  <div className="flex items-end gap-1 h-36">
                    <div
                      className={`w-4 sm:w-6 rounded-sm transition-opacity ${
                        pt.isCurrent ? 'bg-light-secondary' : 'bg-light-primary'
                      } ${isHovered ? 'opacity-85' : ''}`}
                      style={{ height: `${pt.pendapatanPct}%` }}
                    />
                    <div
                      className={`w-3 sm:w-4 bg-warning rounded-sm transition-opacity ${
                        isHovered ? 'opacity-85' : ''
                      }`}
                      style={{ height: `${pt.biayaPct}%` }}
                    />
                  </div>
                  <span
                    className={
                      pt.isCurrent
                        ? 'font-label text-label-sm text-light-primary'
                        : 'font-body text-body-sm text-light-on-surface-variant'
                    }
                  >
                    {pt.bulan}
                  </span>
                </div>
              );
            })}
          </div>
        </article>

        {/* Category Breakdown */}
        <article className="xl:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col justify-between gap-gutter-md">
          <header className="pb-gutter-md border-b border-light-outline-variant">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Kontribusi per Kategori
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Distribusi pendapatan sewa {snapshot.periodLabel}
            </p>
          </header>

          <div className="flex flex-col gap-gutter-lg flex-1 justify-center">
            {filteredCategories.map((cat) => (
              <div key={cat.kategori} className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-label text-label-lg text-light-on-surface">
                    {cat.label}
                  </span>
                  <span className="font-mono text-mono-md text-light-on-surface tabular-nums whitespace-nowrap">
                    {formatRupiahJuta(cat.pendapatanJt)} ({cat.persen}%)
                  </span>
                </div>
                <div className="w-full h-2.5 bg-light-surface-variant rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${CATEGORY_BAR_COLOR[cat.kategori]}`}
                    style={{ width: `${cat.persen}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>

      {/* Unit Performance Table */}
      <section className="flex flex-col gap-gutter-md">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Rekapitulasi Performa Unit Teratas
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Pendapatan bersih per kendaraan setelah dikurangi biaya perawatan
          </p>
        </div>

        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[740px]">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant">
                    Plat Nomor
                  </th>
                  <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant">
                    Unit Kendaraan
                  </th>
                  <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('hariSewa')}
                      className="inline-flex items-center gap-1 hover:text-light-primary"
                    >
                      <span>Hari Sewa</span>
                      {sortField === 'hariSewa' && (
                        <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                          {sortAsc ? 'arrow_upward' : 'arrow_downward'}
                        </span>
                      )}
                    </button>
                  </th>
                  <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('okupansi')}
                      className="inline-flex items-center gap-1 hover:text-light-primary"
                    >
                      <span>Okupansi</span>
                      {sortField === 'okupansi' && (
                        <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                          {sortAsc ? 'arrow_upward' : 'arrow_downward'}
                        </span>
                      )}
                    </button>
                  </th>
                  <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant text-right">
                    Pendapatan Kotor
                  </th>
                  <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant text-right">
                    Biaya Servis
                  </th>
                  <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant text-right">
                    <button
                      type="button"
                      onClick={() => handleSort('pendapatanBersih')}
                      className="inline-flex items-center gap-1 hover:text-light-primary"
                    >
                      <span>Pendapatan Bersih</span>
                      {sortField === 'pendapatanBersih' && (
                        <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                          {sortAsc ? 'arrow_upward' : 'arrow_downward'}
                        </span>
                      )}
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {filteredUnits.map((unit) => (
                  <tr
                    key={unit.platNomor}
                    className="hover:bg-light-surface-container-low transition-colors duration-state-change"
                  >
                    <td className="px-gutter-lg py-gutter-md font-mono text-mono-md text-light-on-surface">
                      {unit.platNomor}
                    </td>
                    <td className="px-gutter-lg py-gutter-md font-body text-body-md text-light-on-surface">
                      {unit.unitKendaraan}
                    </td>
                    <td className="px-gutter-lg py-gutter-md font-mono text-mono-md text-light-on-surface text-right tabular-nums">
                      {unit.hariSewa} Hari
                    </td>
                    <td className="px-gutter-lg py-gutter-md font-mono text-mono-md text-light-secondary text-right tabular-nums">
                      {formatPercent(unit.okupansi)}
                    </td>
                    <td className="px-gutter-lg py-gutter-md font-mono text-mono-md text-light-on-surface text-right tabular-nums">
                      {formatRupiah(unit.pendapatanKotor)}
                    </td>
                    <td className="px-gutter-lg py-gutter-md font-mono text-mono-md text-light-on-surface-variant text-right tabular-nums">
                      {formatRupiah(unit.biayaServis)}
                    </td>
                    <td className="px-gutter-lg py-gutter-md font-mono text-mono-md text-light-primary font-medium text-right tabular-nums">
                      {formatRupiah(unit.pendapatanBersih)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
