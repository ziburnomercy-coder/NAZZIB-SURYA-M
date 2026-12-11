import React, { useMemo, useState } from 'react';
import { Modal } from '../components/Modal';
import { StatusBadge } from '../components/StatusBadge';
import { useArmada } from '../context/ArmadaContext';
import { RentalTransaction } from '../types/rental';
import { formatOdometer, formatPercent, formatRupiah, formatRupiahJuta } from '../utils/formatters';

export function DashboardView() {
  const {
    vehicles,
    renters,
    rentals,
    utilizationDays,
    fleetCounters,
    setActivePage,
    createRentalContract,
    completeRental,
  } = useArmada();

  const [hoveredDay, setHoveredDay] = useState<string | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [selectedRental, setSelectedRental] = useState<RentalTransaction | null>(null);
  const [returnOdometer, setReturnOdometer] = useState<string>('');

  const availableVehicles = useMemo(
    () => vehicles.filter((v) => v.status === 'Tersedia'),
    [vehicles]
  );

  // Create Contract Form State
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>('');
  const [renterName, setRenterName] = useState<string>('PT Nusantara Logistik');
  const [durasiHari, setDurasiHari] = useState<number>(2);
  const [batasKembali, setBatasKembali] = useState<string>('Batas 18:00 WIB');
  const [odometerKeluar, setOdometerKeluar] = useState<string>('');
  const [formError, setFormError] = useState<string>('');

  const openCreateModal = () => {
    const firstAvail = availableVehicles[0] || vehicles[0];
    setSelectedVehicleId(firstAvail ? firstAvail.id : '');
    setOdometerKeluar(firstAvail ? String(firstAvail.odometerKm) : '0');
    setRenterName(renters[0]?.nama || '');
    setDurasiHari(2);
    setBatasKembali('Batas 18:00 WIB');
    setFormError('');
    setCreateModalOpen(true);
  };

  const selectedVehicleObj = useMemo(
    () => vehicles.find((v) => v.id === selectedVehicleId),
    [vehicles, selectedVehicleId]
  );

  const handleVehicleChange = (id: string) => {
    setSelectedVehicleId(id);
    const v = vehicles.find((item) => item.id === id);
    if (v) setOdometerKeluar(String(v.odometerKm));
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVehicleId) {
      setFormError('Pilih unit kendaraan terlebih dahulu.');
      return;
    }
    if (!renterName.trim()) {
      setFormError('Nama penyewa wajib diisi.');
      return;
    }
    if (durasiHari < 1) {
      setFormError('Durasi sewa minimal 1 hari.');
      return;
    }
    const odoNum = Number(odometerKeluar) || selectedVehicleObj?.odometerKm || 0;
    createRentalContract({
      vehicleId: selectedVehicleId,
      penyewa: renterName.trim(),
      durasiHari,
      batasKembali: batasKembali.trim() || 'Batas 18:00 WIB',
      odometerKeluar: odoNum,
    });
    setCreateModalOpen(false);
  };

  const openRentalDetail = (rental: RentalTransaction) => {
    const vehicle = vehicles.find((v) => v.platNomor === rental.platNomor);
    setSelectedRental(rental);
    setReturnOdometer(String((vehicle?.odometerKm ?? 30000) + 65));
  };

  const handleConfirmReturn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRental) return;
    completeRental(selectedRental.id, Number(returnOdometer) || undefined);
    setSelectedRental(null);
  };

  const activePct = (fleetCounters.disewa / Math.max(1, fleetCounters.totalRegistered)) * 100;
  const avg7DayPct =
    utilizationDays.reduce((sum, d) => sum + d.persen, 0) / Math.max(1, utilizationDays.length);

  const returnFeedItems = rentals.slice(0, 4);
  const recentRentals = rentals.slice(0, 4);

  return (
    <>
      {/* KPI Strip */}
      <section
        aria-label="Ringkasan Operasional Hari Ini"
        className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch"
      >
        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col justify-between gap-gutter-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-lg text-light-on-surface-variant">
              Unit Disewa Hari Ini
            </h2>
            <span className="material-symbols-outlined text-light-primary text-headline-md" aria-hidden="true">
              directions_car
            </span>
          </header>
          <div className="flex items-baseline justify-between gap-gutter-sm">
            <p className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface tabular-nums">
              {fleetCounters.disewa} / {fleetCounters.totalRegistered}
            </p>
            <span className="font-body text-body-sm text-light-secondary font-medium tabular-nums">
              {formatPercent(activePct)} aktif
            </span>
          </div>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col justify-between gap-gutter-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-lg text-light-on-surface-variant">
              Pendapatan Hari Ini
            </h2>
            <span className="material-symbols-outlined text-light-secondary text-headline-md" aria-hidden="true">
              payments
            </span>
          </header>
          <div className="flex items-baseline justify-between gap-gutter-sm flex-wrap">
            <p className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface tabular-nums">
              {formatRupiahJuta(fleetCounters.pendapatanHariIniRp / 1_000_000)}
            </p>
            <span className="font-body text-body-sm text-light-secondary font-medium">
              +12,4% vs kemarin
            </span>
          </div>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col justify-between gap-gutter-sm">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-lg text-light-on-surface-variant">
              Jatuh Tempo Kembali
            </h2>
            <span className="material-symbols-outlined text-light-error text-headline-md" aria-hidden="true">
              schedule
            </span>
          </header>
          <div className="flex items-baseline justify-between gap-gutter-sm">
            <p className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface tabular-nums">
              {fleetCounters.jatuhTempoCount} Unit
            </p>
            <span className="font-body text-body-sm text-light-error font-medium">
              {fleetCounters.terlambatOver1hCount} terlambat &gt; 1 jam
            </span>
          </div>
        </article>
      </section>

      {/* Asymmetric Bento + Split Feed */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-stretch">
        {/* Left 7 Cols: Utilization Chart + Fleet Status Bar */}
        <article className="xl:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col justify-between gap-gutter-lg">
          <header className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-md border-b border-light-outline-variant">
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Utilisasi Armada 7 Hari Terakhir
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Persentase unit aktif disewa per hari (total {fleetCounters.totalRegistered} unit terdaftar)
              </p>
            </div>
            <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-success-container text-on-success-container">
              <span className="font-body text-label-sm tabular-nums">
                Rata-rata {formatPercent(avg7DayPct)}
              </span>
            </span>
          </header>

          {/* Bar Chart */}
          <div className="grid grid-cols-7 gap-gutter-sm sm:gap-gutter-md items-end h-48 pt-gutter-md">
            {utilizationDays.map((day) => {
              const isHovered = hoveredDay === day.hari;
              return (
                <div
                  key={day.hari}
                  onMouseEnter={() => setHoveredDay(day.hari)}
                  onMouseLeave={() => setHoveredDay(null)}
                  className="flex flex-col items-center gap-gutter-xs h-full justify-end relative group cursor-default"
                >
                  {isHovered && (
                    <div className="absolute -top-2 bg-light-inverse-surface text-light-inverse-on-surface px-2 py-0.5 rounded font-mono text-mono-sm whitespace-nowrap z-10 pointer-events-none">
                      {day.unitAktif}/{fleetCounters.totalRegistered} unit
                    </div>
                  )}
                  <span
                    className={`font-mono text-mono-sm tabular-nums ${
                      day.isToday
                        ? 'text-light-primary font-medium'
                        : 'text-light-on-surface-variant'
                    }`}
                  >
                    {day.persen}%
                  </span>
                  <div className="w-full max-w-10 bg-light-surface-variant rounded-sm overflow-hidden flex items-end h-32">
                    <div
                      className={`w-full rounded-sm transition-all duration-state-change ${
                        day.isToday ? 'bg-light-secondary' : 'bg-light-primary'
                      } ${isHovered ? 'opacity-85' : ''}`}
                      style={{ height: `${day.persen}%` }}
                    />
                  </div>
                  <span
                    className={
                      day.isToday
                        ? 'font-label text-label-sm text-light-primary'
                        : 'font-body text-body-sm text-light-on-surface-variant'
                    }
                  >
                    {day.hari}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Fleet Status Breakdown */}
          <div className="pt-gutter-md border-t border-light-outline-variant grid grid-cols-2 sm:grid-cols-4 gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-body text-label-sm text-light-on-surface-variant">Disewa</span>
              <span className="font-headline text-title-md text-light-primary tabular-nums">
                {fleetCounters.disewa} Unit
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-body text-label-sm text-light-on-surface-variant">Tersedia</span>
              <span className="font-headline text-title-md text-light-secondary tabular-nums">
                {fleetCounters.tersedia} Unit
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-body text-label-sm text-light-on-surface-variant">
                Servis Berkala
              </span>
              <span className="font-headline text-title-md text-warning tabular-nums">
                {fleetCounters.servis} Unit
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-body text-label-sm text-light-on-surface-variant">Terlambat</span>
              <span className="font-headline text-title-md text-light-error tabular-nums">
                {fleetCounters.terlambat} Unit
              </span>
            </div>
          </div>
        </article>

        {/* Right 5 Cols: Return Due Feed */}
        <article className="xl:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between gap-gutter-sm pb-gutter-md border-b border-light-outline-variant">
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Jadwal Kembali Hari Ini
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Prioritas pengecekan loket pengembalian
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActivePage('raw-data')}
              className="font-label text-label-lg text-light-primary hover:underline whitespace-nowrap"
            >
              Lihat Log
            </button>
          </header>

          <div className="flex flex-col divide-y divide-light-outline-variant">
            {returnFeedItems.map((item) => {
              const shortModel = item.kendaraan
                .replace('Toyota ', '')
                .replace('Mitsubishi ', '')
                .replace(' 2.0 V', '')
                .replace(' CVT', '')
                .replace(' 4x2', '');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openRentalDetail(item)}
                  className="py-gutter-md flex items-center justify-between gap-gutter-md text-left hover:bg-light-surface-container-low -mx-gutter-sm px-gutter-sm rounded transition-colors duration-state-change"
                >
                  <div className="min-w-0 flex flex-col gap-gutter-xs">
                    <div className="flex items-center gap-gutter-sm flex-wrap">
                      <span className="font-mono text-mono-md text-light-on-surface">
                        {item.platNomor}
                      </span>
                      <span className="font-title text-title-md text-light-on-surface">
                        {shortModel}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                      {item.penyewa} • {item.batasKembali}
                    </p>
                  </div>
                  <StatusBadge label={item.statusJadwal} />
                </button>
              );
            })}
          </div>
        </article>
      </section>

      {/* Recent Rentals Table */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Transaksi Sewa Terbaru
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              4 kontrak aktif terakhir yang dicatat oleh loket cabang
            </p>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => setActivePage('master-data')}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm bg-light-surface-container-lowest text-light-on-surface rounded border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change whitespace-nowrap"
            >
              <span className="font-label text-label-lg">Kelola Armada</span>
            </button>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm bg-light-primary text-light-on-primary rounded border border-light-primary hover:bg-light-primary-container transition-colors duration-state-change whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                add
              </span>
              <span className="font-label text-label-lg">Buat Kontrak Sewa</span>
            </button>
          </div>
        </div>

        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant">
                    Kode TRX
                  </th>
                  <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant">
                    Plat Nomor
                  </th>
                  <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant">
                    Kendaraan
                  </th>
                  <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant">
                    Penyewa
                  </th>
                  <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant">
                    Durasi
                  </th>
                  <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant text-right">
                    Total Biaya
                  </th>
                  <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {recentRentals.map((trx) => (
                  <tr
                    key={trx.id}
                    onClick={() => openRentalDetail(trx)}
                    className="hover:bg-light-surface-container-low transition-colors duration-state-change cursor-pointer"
                  >
                    <td className="px-gutter-lg py-gutter-md font-mono text-mono-md text-light-primary">
                      {trx.kodeTrx}
                    </td>
                    <td className="px-gutter-lg py-gutter-md font-mono text-mono-md text-light-on-surface">
                      {trx.platNomor}
                    </td>
                    <td className="px-gutter-lg py-gutter-md font-body text-body-md text-light-on-surface">
                      {trx.kendaraan}
                    </td>
                    <td className="px-gutter-lg py-gutter-md font-body text-body-md text-light-on-surface">
                      {trx.penyewa}
                    </td>
                    <td className="px-gutter-lg py-gutter-md font-body text-body-md text-light-on-surface-variant tabular-nums">
                      {trx.durasiHari} Hari
                    </td>
                    <td className="px-gutter-lg py-gutter-md font-mono text-mono-md text-light-on-surface text-right tabular-nums">
                      {formatRupiah(trx.totalBiaya)}
                    </td>
                    <td className="px-gutter-lg py-gutter-md">
                      <StatusBadge label={trx.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Modal: Buat Kontrak Sewa */}
      <Modal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Buat Kontrak Sewa Baru"
        subtitle="Catat serah terima unit keluar dan hitung estimasi tarif otomatis"
      >
        <form onSubmit={handleCreateSubmit} className="flex flex-col gap-gutter-lg">
          {formError && (
            <div className="px-gutter-md py-gutter-sm rounded bg-light-error-container text-light-on-error-container font-body text-body-sm">
              {formError}
            </div>
          )}

          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="contract-vehicle" className="font-label text-label-lg text-light-on-surface">
              Unit Kendaraan Tersedia
            </label>
            <select
              id="contract-vehicle"
              value={selectedVehicleId}
              onChange={(e) => handleVehicleChange(e.target.value)}
              className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-body-md focus:border-light-primary focus:outline-none"
            >
              {(availableVehicles.length > 0 ? availableVehicles : vehicles).map((v) => (
                <option key={v.id} value={v.id}>
                  {v.platNomor} — {v.merekModel} ({formatRupiah(v.tarifPerHari)}/hari)
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="contract-renter" className="font-label text-label-lg text-light-on-surface">
              Nama Penyewa / Perusahaan
            </label>
            <input
              id="contract-renter"
              list="renter-suggestions"
              value={renterName}
              onChange={(e) => setRenterName(e.target.value)}
              placeholder="Contoh: PT Nusantara Logistik"
              className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-body-md focus:border-light-primary focus:outline-none"
            />
            <datalist id="renter-suggestions">
              {renters.map((r) => (
                <option key={r.id} value={r.nama} />
              ))}
            </datalist>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="contract-duration" className="font-label text-label-lg text-light-on-surface">
                Durasi Sewa (Hari)
              </label>
              <input
                id="contract-duration"
                type="number"
                min={1}
                max={60}
                value={durasiHari}
                onChange={(e) => setDurasiHari(Math.max(1, Number(e.target.value) || 1))}
                className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-mono text-mono-md tabular-nums focus:border-light-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="contract-odometer" className="font-label text-label-lg text-light-on-surface">
                Odometer Keluar (km)
              </label>
              <input
                id="contract-odometer"
                type="number"
                min={0}
                value={odometerKeluar}
                onChange={(e) => setOdometerKeluar(e.target.value)}
                className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-mono text-mono-md tabular-nums focus:border-light-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="contract-deadline" className="font-label text-label-lg text-light-on-surface">
              Keterangan Batas Kembali
            </label>
            <input
              id="contract-deadline"
              type="text"
              value={batasKembali}
              onChange={(e) => setBatasKembali(e.target.value)}
              className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-body-md focus:border-light-primary focus:outline-none"
            />
          </div>

          {selectedVehicleObj && (
            <div className="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low flex items-center justify-between gap-gutter-md">
              <div>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Estimasi Total Biaya ({durasiHari} hari × {formatRupiah(selectedVehicleObj.tarifPerHari)})
                </p>
              </div>
              <p className="font-mono text-title-md text-light-primary tabular-nums font-semibold">
                {formatRupiah(selectedVehicleObj.tarifPerHari * durasiHari)}
              </p>
            </div>
          )}

          <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
            <button
              type="button"
              onClick={() => setCreateModalOpen(false)}
              className="px-gutter-lg py-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-gutter-lg py-gutter-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
            >
              Terbitkan Kontrak
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Detail & Check-in Pengembalian */}
      <Modal
        open={Boolean(selectedRental)}
        onClose={() => setSelectedRental(null)}
        title={selectedRental ? `Detail Kontrak ${selectedRental.kodeTrx}` : ''}
        subtitle={selectedRental ? `${selectedRental.platNomor} • ${selectedRental.kendaraan}` : ''}
      >
        {selectedRental && (
          <form onSubmit={handleConfirmReturn} className="flex flex-col gap-gutter-lg">
            <div className="grid grid-cols-2 gap-gutter-md p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low">
              <div>
                <p className="font-body text-label-sm text-light-on-surface-variant">Penyewa</p>
                <p className="font-body text-body-md text-light-on-surface font-medium">
                  {selectedRental.penyewa}
                </p>
              </div>
              <div>
                <p className="font-body text-label-sm text-light-on-surface-variant">Status Kontrak</p>
                <div className="mt-0.5">
                  <StatusBadge label={selectedRental.status} />
                </div>
              </div>
              <div>
                <p className="font-body text-label-sm text-light-on-surface-variant">Durasi &amp; Jadwal</p>
                <p className="font-body text-body-md text-light-on-surface">
                  {selectedRental.durasiHari} Hari ({selectedRental.batasKembali})
                </p>
              </div>
              <div>
                <p className="font-body text-label-sm text-light-on-surface-variant">Total Biaya</p>
                <p className="font-mono text-mono-md text-light-primary tabular-nums font-medium">
                  {formatRupiah(selectedRental.totalBiaya)}
                </p>
              </div>
            </div>

            {selectedRental.status !== 'Selesai' ? (
              <>
                <div className="flex flex-col gap-gutter-xs">
                  <label htmlFor="return-odo" className="font-label text-label-lg text-light-on-surface">
                    Odometer Saat Kembali (km)
                  </label>
                  <input
                    id="return-odo"
                    type="number"
                    min={0}
                    value={returnOdometer}
                    onChange={(e) => setReturnOdometer(e.target.value)}
                    className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-mono text-mono-md tabular-nums focus:border-light-primary focus:outline-none"
                  />
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Odometer terakhir tercatat:{' '}
                    <span className="font-mono">
                      {formatOdometer(
                        vehicles.find((v) => v.platNomor === selectedRental.platNomor)?.odometerKm ?? 0
                      )}
                    </span>
                  </p>
                </div>

                <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
                  <button
                    type="button"
                    onClick={() => setSelectedRental(null)}
                    className="px-gutter-lg py-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low"
                  >
                    Tutup
                  </button>
                  <button
                    type="submit"
                    className="px-gutter-lg py-gutter-sm rounded bg-light-secondary text-light-on-secondary font-label text-label-lg hover:opacity-95"
                  >
                    Catat Pengembalian (Check-In)
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center justify-end pt-gutter-sm border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => setSelectedRental(null)}
                  className="px-gutter-lg py-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low"
                >
                  Tutup
                </button>
              </div>
            )}
          </form>
        )}
      </Modal>
    </>
  );
}
