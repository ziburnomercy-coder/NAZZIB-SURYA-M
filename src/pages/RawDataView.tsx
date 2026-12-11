import React, { useMemo, useState } from 'react';
import { Modal } from '../components/Modal';
import { StatusBadge } from '../components/StatusBadge';
import { useArmada } from '../context/ArmadaContext';
import { RawLogEntry, RawValidationStatus } from '../types/rental';
import { downloadCsv, formatOdometer } from '../utils/formatters';

const PAGE_SIZE = 6;

export function RawDataView() {
  const { rawLogs, syncTelemetryLogs, updateLogValidation, showToast } = useArmada();

  const [searchQuery, setSearchQuery] = useState('');
  const [eventFilter, setEventFilter] = useState('Semua Event');
  const [currentPage, setCurrentPage] = useState(1);
  const [isSyncing, setIsSyncing] = useState(false);
  const [selectedLog, setSelectedLog] = useState<RawLogEntry | null>(null);

  const filteredLogs = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return rawLogs.filter((log) => {
      const matchQuery =
        !q ||
        log.idLog.toLowerCase().includes(q) ||
        log.referensiTrx.toLowerCase().includes(q) ||
        log.platNomor.toLowerCase().includes(q) ||
        log.sumberPetugas.toLowerCase().includes(q);
      const matchEvent = eventFilter === 'Semua Event' || log.tipeEvent === eventFilter;
      return matchQuery && matchEvent;
    });
  }, [rawLogs, searchQuery, eventFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const paginatedLogs = filteredLogs.slice(startIdx, startIdx + PAGE_SIZE);

  const handleSync = () => {
    setIsSyncing(true);
    window.setTimeout(() => {
      syncTelemetryLogs();
      setIsSyncing(false);
      setCurrentPage(1);
    }, 350);
  };

  const handleExportCsv = () => {
    downloadCsv(
      'Raw_Data_Log_ArmadaFlow.csv',
      [
        'Timestamp (WIB)',
        'ID Log',
        'Referensi TRX',
        'Plat Nomor',
        'Tipe Event',
        'Odometer (km)',
        'Sumber / Petugas',
        'Validasi',
      ],
      filteredLogs.map((l) => [
        l.timestamp,
        l.idLog,
        l.referensiTrx,
        l.platNomor,
        l.tipeEvent,
        l.odometerKm,
        l.sumberPetugas,
        l.validasi,
      ])
    );
    showToast(`${filteredLogs.length} baris log berhasil diekspor ke CSV.`);
  };

  const handleChangeValidation = (status: RawValidationStatus) => {
    if (!selectedLog) return;
    updateLogValidation(selectedLog.id, status);
    setSelectedLog({ ...selectedLog, validasi: status });
  };

  const totalRecordsToday = 1284 + Math.max(0, rawLogs.length - 12);

  return (
    <>
      {/* Filter & Action Toolbar */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-md flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-gutter-md">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm flex-1">
          <div className="relative flex-1">
            <span
              className="material-symbols-outlined text-headline-md text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Cari ID Log, kode TRX, atau plat nomor..."
              className="w-full pl-10 pr-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
            />
          </div>
          <select
            aria-label="Filter Tipe Event"
            value={eventFilter}
            onChange={(e) => {
              setEventFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-body-sm focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
          >
            <option>Semua Event</option>
            <option>CHECK_OUT</option>
            <option>CHECK_IN</option>
            <option>ODOMETER_SYNC</option>
            <option>PAYMENT_SETTLED</option>
            <option>OVERDUE_ALERT</option>
            <option>MAINTENANCE_IN</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm bg-light-surface-container-lowest text-light-on-surface rounded border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              download
            </span>
            <span className="font-label text-label-lg">Ekspor CSV</span>
          </button>
          <button
            type="button"
            disabled={isSyncing}
            onClick={handleSync}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm bg-light-primary text-light-on-primary rounded border border-light-primary hover:bg-light-primary-container transition-colors duration-state-change disabled:opacity-70 whitespace-nowrap"
          >
            <span
              className={`material-symbols-outlined text-headline-md ${isSyncing ? 'animate-spin' : ''}`}
              aria-hidden="true"
            >
              refresh
            </span>
            <span className="font-label text-label-lg">
              {isSyncing ? 'Menyinkronkan...' : 'Sinkronkan Log'}
            </span>
          </button>
        </div>
      </section>

      {/* Raw Data Audit Table */}
      <section className="flex flex-col gap-gutter-sm">
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[840px]">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th scope="col" className="px-gutter-md py-gutter-md font-label text-label-lg text-light-on-surface-variant">
                    Timestamp (WIB)
                  </th>
                  <th scope="col" className="px-gutter-md py-gutter-md font-label text-label-lg text-light-on-surface-variant">
                    ID Log
                  </th>
                  <th scope="col" className="px-gutter-md py-gutter-md font-label text-label-lg text-light-on-surface-variant">
                    Referensi TRX
                  </th>
                  <th scope="col" className="px-gutter-md py-gutter-md font-label text-label-lg text-light-on-surface-variant">
                    Plat Nomor
                  </th>
                  <th scope="col" className="px-gutter-md py-gutter-md font-label text-label-lg text-light-on-surface-variant">
                    Tipe Event
                  </th>
                  <th scope="col" className="px-gutter-md py-gutter-md font-label text-label-lg text-light-on-surface-variant text-right">
                    Odometer
                  </th>
                  <th scope="col" className="px-gutter-md py-gutter-md font-label text-label-lg text-light-on-surface-variant">
                    Sumber / Petugas
                  </th>
                  <th scope="col" className="px-gutter-md py-gutter-md font-label text-label-lg text-light-on-surface-variant">
                    Validasi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {paginatedLogs.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-gutter-lg py-gutter-xl text-center font-body text-body-md text-light-on-surface-variant">
                      Tidak ada log transaksi atau telemetri yang cocok dengan filter.
                    </td>
                  </tr>
                ) : (
                  paginatedLogs.map((log) => (
                    <tr
                      key={log.id}
                      onClick={() => setSelectedLog(log)}
                      className="hover:bg-light-surface-container-low transition-colors duration-state-change cursor-pointer"
                    >
                      <td className="px-gutter-md py-gutter-md font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                        {log.timestamp}
                      </td>
                      <td className="px-gutter-md py-gutter-md font-mono text-mono-sm text-light-on-surface">
                        {log.idLog}
                      </td>
                      <td className="px-gutter-md py-gutter-md font-mono text-mono-sm text-light-primary">
                        {log.referensiTrx}
                      </td>
                      <td className="px-gutter-md py-gutter-md font-mono text-mono-sm text-light-on-surface">
                        {log.platNomor}
                      </td>
                      <td className="px-gutter-md py-gutter-md font-mono text-mono-sm text-light-on-surface">
                        {log.tipeEvent}
                      </td>
                      <td className="px-gutter-md py-gutter-md font-mono text-mono-sm text-light-on-surface text-right tabular-nums">
                        {formatOdometer(log.odometerKm)}
                      </td>
                      <td className="px-gutter-md py-gutter-md font-body text-body-sm text-light-on-surface-variant">
                        {log.sumberPetugas}
                      </td>
                      <td className="px-gutter-md py-gutter-md">
                        <StatusBadge label={log.validasi} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="px-gutter-lg py-gutter-md bg-light-surface-container-low border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
            <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
              Menampilkan {paginatedLogs.length} log terbaru dari{' '}
              {totalRecordsToday.toLocaleString('id-ID')} catatan hari ini
            </p>
            <div className="flex items-center gap-gutter-xs">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="px-gutter-md py-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm text-light-on-surface-variant hover:bg-light-surface-container-low disabled:opacity-50"
              >
                Sebelumnya
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setCurrentPage(pageNum)}
                  className={`px-gutter-md py-gutter-xs rounded border font-label text-label-sm tabular-nums ${
                    pageNum === safePage
                      ? 'border-light-primary bg-light-primary text-light-on-primary'
                      : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
                  }`}
                >
                  {pageNum}
                </button>
              ))}
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="px-gutter-md py-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm text-light-on-surface hover:bg-light-surface-container-low disabled:opacity-50"
              >
                Berikutnya
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Modal: Raw Log Audit Inspector */}
      <Modal
        open={Boolean(selectedLog)}
        onClose={() => setSelectedLog(null)}
        title={selectedLog ? `Audit Log ${selectedLog.idLog}` : ''}
        subtitle={selectedLog ? `${selectedLog.timestamp} WIB • ${selectedLog.tipeEvent}` : ''}
      >
        {selectedLog && (
          <div className="flex flex-col gap-gutter-lg">
            <div className="p-gutter-md rounded border border-light-outline-variant bg-light-surface-container-low font-mono text-mono-sm text-light-on-surface overflow-x-auto">
              <pre className="leading-relaxed">
{JSON.stringify(
  {
    id_log: selectedLog.idLog,
    timestamp_wib: selectedLog.timestamp,
    referensi_trx: selectedLog.referensiTrx,
    plat_nomor: selectedLog.platNomor,
    event: selectedLog.tipeEvent,
    odometer_km: selectedLog.odometerKm,
    sumber: selectedLog.sumberPetugas,
    status_validasi: selectedLog.validasi,
  },
  null,
  2
)}
              </pre>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <p className="font-label text-label-lg text-light-on-surface">Ubah Status Validasi</p>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                {(['Valid', 'Perlu Cek', 'Melewati Batas'] as RawValidationStatus[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => handleChangeValidation(st)}
                    className={`px-gutter-md py-gutter-xs rounded border font-label text-label-sm transition-colors ${
                      selectedLog.validasi === st
                        ? 'border-light-primary bg-light-primary text-light-on-primary'
                        : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-gutter-sm border-t border-light-outline-variant">
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="px-gutter-lg py-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-lg"
              >
                Tutup
              </button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
