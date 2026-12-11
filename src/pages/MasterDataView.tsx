import React, { useMemo, useState } from 'react';
import { Modal } from '../components/Modal';
import { StatusBadge } from '../components/StatusBadge';
import { useArmada } from '../context/ArmadaContext';
import {
  Driver,
  RatePackage,
  Renter,
  Vehicle,
  VehicleCategory,
  VehicleStatus,
} from '../types/rental';
import { formatRupiah } from '../utils/formatters';

type MasterTab = 'armada' | 'penyewa' | 'pengemudi' | 'tarif';

const PAGE_SIZE = 6;

export function MasterDataView() {
  const {
    vehicles,
    renters,
    drivers,
    ratePackages,
    fleetCounters,
    addVehicle,
    updateVehicle,
    addRenter,
    updateRenter,
    addDriver,
    updateDriver,
    addRatePackage,
    updateRatePackage,
  } = useArmada();

  const [activeTab, setActiveTab] = useState<MasterTab>('armada');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('Semua Kategori');
  const [statusFilter, setStatusFilter] = useState<string>('Semua Status');
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Modal states
  const [vehicleModal, setVehicleModal] = useState<{ open: boolean; editing: Vehicle | null }>({
    open: false,
    editing: null,
  });
  const [renterModal, setRenterModal] = useState<{ open: boolean; editing: Renter | null }>({
    open: false,
    editing: null,
  });
  const [driverModal, setDriverModal] = useState<{ open: boolean; editing: Driver | null }>({
    open: false,
    editing: null,
  });
  const [packageModal, setPackageModal] = useState<{ open: boolean; editing: RatePackage | null }>({
    open: false,
    editing: null,
  });

  // Form states for Vehicle
  const [vKode, setVKode] = useState('');
  const [vPlat, setVPlat] = useState('');
  const [vModel, setVModel] = useState('');
  const [vKat, setVKat] = useState<VehicleCategory>('MPV');
  const [vTahun, setVTahun] = useState(2025);
  const [vTarif, setVTarif] = useState(550000);
  const [vStatus, setVStatus] = useState<VehicleStatus>('Tersedia');
  const [vOdo, setVOdo] = useState(10000);

  // Form states for Renter
  const [rKode, setRKode] = useState('');
  const [rNama, setRNama] = useState('');
  const [rTipe, setRTipe] = useState<'Korporat' | 'Perorangan'>('Perorangan');
  const [rTelp, setRTelp] = useState('');
  const [rIdentitas, setRIdentitas] = useState('');
  const [rStatus, setRStatus] = useState<'Aktif' | 'Terverifikasi' | 'Perlu Verifikasi'>('Terverifikasi');

  // Form states for Driver
  const [dKode, setDKode] = useState('');
  const [dNama, setDNama] = useState('');
  const [dSim, setDSim] = useState('');
  const [dExp, setDExp] = useState(5);
  const [dTarif, setDTarif] = useState(250000);
  const [dStatus, setDStatus] = useState<'Siap Tugas' | 'Sedang Bertugas' | 'Cuti'>('Siap Tugas');

  // Form states for Package
  const [pKode, setPKode] = useState('');
  const [pNama, setPNama] = useState('');
  const [pKat, setPKat] = useState<VehicleCategory>('MPV');
  const [pDurasi, setPDurasi] = useState('1 Hari (24 Jam)');
  const [pHarga, setPHarga] = useState(500000);
  const [pDriver, setPDriver] = useState(false);
  const [pStatus, setPStatus] = useState<'Aktif' | 'Nonaktif'>('Aktif');

  const handleTabChange = (tab: MasterTab) => {
    setActiveTab(tab);
    setSearchQuery('');
    setCategoryFilter('Semua Kategori');
    setStatusFilter('Semua Status');
    setCurrentPage(1);
  };

  // Filtered datasets
  const filteredVehicles = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return vehicles.filter((v) => {
      const matchQuery =
        !q ||
        v.kodeUnit.toLowerCase().includes(q) ||
        v.platNomor.toLowerCase().includes(q) ||
        v.merekModel.toLowerCase().includes(q);
      const matchCat = categoryFilter === 'Semua Kategori' || v.kategori === categoryFilter;
      const matchStatus = statusFilter === 'Semua Status' || v.status === statusFilter;
      return matchQuery && matchCat && matchStatus;
    });
  }, [vehicles, searchQuery, categoryFilter, statusFilter]);

  const filteredRenters = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return renters.filter((r) => {
      const matchQuery =
        !q ||
        r.kodePenyewa.toLowerCase().includes(q) ||
        r.nama.toLowerCase().includes(q) ||
        r.telepon.toLowerCase().includes(q);
      const matchCat = categoryFilter === 'Semua Kategori' || r.tipe === categoryFilter;
      const matchStatus = statusFilter === 'Semua Status' || r.status === statusFilter;
      return matchQuery && matchCat && matchStatus;
    });
  }, [renters, searchQuery, categoryFilter, statusFilter]);

  const filteredDrivers = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return drivers.filter((d) => {
      const matchQuery =
        !q ||
        d.kodePengemudi.toLowerCase().includes(q) ||
        d.nama.toLowerCase().includes(q) ||
        d.noSim.toLowerCase().includes(q);
      const matchStatus = statusFilter === 'Semua Status' || d.status === statusFilter;
      return matchQuery && matchStatus;
    });
  }, [drivers, searchQuery, statusFilter]);

  const filteredPackages = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return ratePackages.filter((p) => {
      const matchQuery =
        !q ||
        p.kodePaket.toLowerCase().includes(q) ||
        p.namaPaket.toLowerCase().includes(q);
      const matchCat = categoryFilter === 'Semua Kategori' || p.kategori === categoryFilter;
      const matchStatus = statusFilter === 'Semua Status' || p.status === statusFilter;
      return matchQuery && matchCat && matchStatus;
    });
  }, [ratePackages, searchQuery, categoryFilter, statusFilter]);

  const activeItemsLength =
    activeTab === 'armada'
      ? filteredVehicles.length
      : activeTab === 'penyewa'
        ? filteredRenters.length
        : activeTab === 'pengemudi'
          ? filteredDrivers.length
          : filteredPackages.length;

  const totalPages = Math.max(1, Math.ceil(activeItemsLength / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;

  const paginatedVehicles = filteredVehicles.slice(startIdx, startIdx + PAGE_SIZE);
  const paginatedRenters = filteredRenters.slice(startIdx, startIdx + PAGE_SIZE);
  const paginatedDrivers = filteredDrivers.slice(startIdx, startIdx + PAGE_SIZE);
  const paginatedPackages = filteredPackages.slice(startIdx, startIdx + PAGE_SIZE);

  // Open Create/Edit Modals
  const openAddModal = () => {
    if (activeTab === 'armada') {
      const nextIdx = 46 + Math.max(0, vehicles.length - 12);
      setVKode(`ARM-0${nextIdx}`);
      setVPlat('');
      setVModel('');
      setVKat('MPV');
      setVTahun(2025);
      setVTarif(550000);
      setVStatus('Tersedia');
      setVOdo(5000);
      setVehicleModal({ open: true, editing: null });
    } else if (activeTab === 'penyewa') {
      setRKode(`PNY-00${renters.length + 1}`);
      setRNama('');
      setRTipe('Perorangan');
      setRTelp('');
      setRIdentitas('');
      setRStatus('Terverifikasi');
      setRenterModal({ open: true, editing: null });
    } else if (activeTab === 'pengemudi') {
      setDKode(`DRV-0${drivers.length + 1}`);
      setDNama('');
      setDSim('SIM A - ');
      setDExp(5);
      setDTarif(250000);
      setDStatus('Siap Tugas');
      setDriverModal({ open: true, editing: null });
    } else {
      setPKode(`PKT-0${ratePackages.length + 1}`);
      setPNama('');
      setPKat('MPV');
      setPDurasi('1 Hari (24 Jam)');
      setPHarga(500000);
      setPDriver(false);
      setPStatus('Aktif');
      setPackageModal({ open: true, editing: null });
    }
  };

  const openEditVehicle = (v: Vehicle) => {
    setVKode(v.kodeUnit);
    setVPlat(v.platNomor);
    setVModel(v.merekModel);
    setVKat(v.kategori);
    setVTahun(v.tahun);
    setVTarif(v.tarifPerHari);
    setVStatus(v.status);
    setVOdo(v.odometerKm);
    setVehicleModal({ open: true, editing: v });
  };

  const openEditRenter = (r: Renter) => {
    setRKode(r.kodePenyewa);
    setRNama(r.nama);
    setRTipe(r.tipe);
    setRTelp(r.telepon);
    setRIdentitas(r.identitas);
    setRStatus(r.status);
    setRenterModal({ open: true, editing: r });
  };

  const openEditDriver = (d: Driver) => {
    setDKode(d.kodePengemudi);
    setDNama(d.nama);
    setDSim(d.noSim);
    setDExp(d.pengalamanTahun);
    setDTarif(d.tarifHarian);
    setDStatus(d.status);
    setDriverModal({ open: true, editing: d });
  };

  const openEditPackage = (p: RatePackage) => {
    setPKode(p.kodePaket);
    setPNama(p.namaPaket);
    setPKat(p.kategori);
    setPDurasi(p.durasiMin);
    setPHarga(p.hargaPaket);
    setPDriver(p.termasukPengemudi);
    setPStatus(p.status);
    setPackageModal({ open: true, editing: p });
  };

  const handleSaveVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vPlat.trim() || !vModel.trim()) return;
    if (vehicleModal.editing) {
      updateVehicle({
        ...vehicleModal.editing,
        kodeUnit: vKode.trim(),
        platNomor: vPlat.trim().toUpperCase(),
        merekModel: vModel.trim(),
        kategori: vKat,
        tahun: vTahun,
        tarifPerHari: vTarif,
        status: vStatus,
        odometerKm: vOdo,
      });
    } else {
      addVehicle({
        kodeUnit: vKode.trim(),
        platNomor: vPlat.trim().toUpperCase(),
        merekModel: vModel.trim(),
        kategori: vKat,
        tahun: vTahun,
        tarifPerHari: vTarif,
        status: vStatus,
        odometerKm: vOdo,
      });
    }
    setVehicleModal({ open: false, editing: null });
  };

  const handleSaveRenter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rNama.trim()) return;
    if (renterModal.editing) {
      updateRenter({
        ...renterModal.editing,
        kodePenyewa: rKode.trim(),
        nama: rNama.trim(),
        tipe: rTipe,
        telepon: rTelp.trim(),
        identitas: rIdentitas.trim(),
        status: rStatus,
      });
    } else {
      addRenter({
        kodePenyewa: rKode.trim(),
        nama: rNama.trim(),
        tipe: rTipe,
        telepon: rTelp.trim(),
        identitas: rIdentitas.trim(),
        totalSewa: 0,
        status: rStatus,
      });
    }
    setRenterModal({ open: false, editing: null });
  };

  const handleSaveDriver = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dNama.trim()) return;
    if (driverModal.editing) {
      updateDriver({
        ...driverModal.editing,
        kodePengemudi: dKode.trim(),
        nama: dNama.trim(),
        noSim: dSim.trim(),
        pengalamanTahun: dExp,
        tarifHarian: dTarif,
        status: dStatus,
      });
    } else {
      addDriver({
        kodePengemudi: dKode.trim(),
        nama: dNama.trim(),
        noSim: dSim.trim(),
        pengalamanTahun: dExp,
        tarifHarian: dTarif,
        status: dStatus,
      });
    }
    setDriverModal({ open: false, editing: null });
  };

  const handleSavePackage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pNama.trim()) return;
    if (packageModal.editing) {
      updateRatePackage({
        ...packageModal.editing,
        kodePaket: pKode.trim(),
        namaPaket: pNama.trim(),
        kategori: pKat,
        durasiMin: pDurasi.trim(),
        hargaPaket: pHarga,
        termasukPengemudi: pDriver,
        status: pStatus,
      });
    } else {
      addRatePackage({
        kodePaket: pKode.trim(),
        namaPaket: pNama.trim(),
        kategori: pKat,
        durasiMin: pDurasi.trim(),
        hargaPaket: pHarga,
        termasukPengemudi: pDriver,
        status: pStatus,
      });
    }
    setPackageModal({ open: false, editing: null });
  };

  const primaryCtaLabel =
    activeTab === 'armada'
      ? 'Tambah Unit Armada'
      : activeTab === 'penyewa'
        ? 'Tambah Data Penyewa'
        : activeTab === 'pengemudi'
          ? 'Tambah Pengemudi'
          : 'Tambah Paket Tarif';

  const searchPlaceholder =
    activeTab === 'armada'
      ? 'Cari plat nomor, kode unit, atau model kendaraan...'
      : activeTab === 'penyewa'
        ? 'Cari kode, nama penyewa, atau nomor telepon...'
        : activeTab === 'pengemudi'
          ? 'Cari ID pengemudi, nama, atau nomor SIM...'
          : 'Cari kode paket atau nama paket tarif...';

  const totalRegisteredDisplay =
    activeTab === 'armada'
      ? fleetCounters.totalRegistered
      : activeTab === 'penyewa'
        ? 128 + (renters.length - 6)
        : activeTab === 'pengemudi'
          ? 18 + (drivers.length - 6)
          : ratePackages.length;

  const shownCount =
    activeTab === 'armada'
      ? paginatedVehicles.length
      : activeTab === 'penyewa'
        ? paginatedRenters.length
        : activeTab === 'pengemudi'
          ? paginatedDrivers.length
          : paginatedPackages.length;

  const footerSubject =
    activeTab === 'armada'
      ? 'unit armada'
      : activeTab === 'penyewa'
        ? 'data penyewa'
        : activeTab === 'pengemudi'
          ? 'pengemudi'
          : 'paket tarif';

  return (
    <>
      {/* Category Tabs + Primary Action */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-md">
        <div role="tablist" aria-label="Kategori Master Data" className="flex flex-wrap items-center gap-gutter-xs">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'armada'}
            onClick={() => handleTabChange('armada')}
            className={`px-gutter-md py-gutter-sm rounded font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ${
              activeTab === 'armada'
                ? 'bg-light-primary text-light-on-primary'
                : 'bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant hover:bg-light-surface-container-low'
            }`}
          >
            Armada Kendaraan ({fleetCounters.totalRegistered})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'penyewa'}
            onClick={() => handleTabChange('penyewa')}
            className={`px-gutter-md py-gutter-sm rounded font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ${
              activeTab === 'penyewa'
                ? 'bg-light-primary text-light-on-primary'
                : 'bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant hover:bg-light-surface-container-low'
            }`}
          >
            Data Penyewa ({128 + (renters.length - 6)})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'pengemudi'}
            onClick={() => handleTabChange('pengemudi')}
            className={`px-gutter-md py-gutter-sm rounded font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ${
              activeTab === 'pengemudi'
                ? 'bg-light-primary text-light-on-primary'
                : 'bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant hover:bg-light-surface-container-low'
            }`}
          >
            Pengemudi ({18 + (drivers.length - 6)})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'tarif'}
            onClick={() => handleTabChange('tarif')}
            className={`px-gutter-md py-gutter-sm rounded font-label text-label-lg whitespace-nowrap transition-colors duration-state-change ${
              activeTab === 'tarif'
                ? 'bg-light-primary text-light-on-primary'
                : 'bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant hover:bg-light-surface-container-low'
            }`}
          >
            Tarif &amp; Paket
          </button>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm bg-light-primary text-light-on-primary rounded border border-light-primary hover:bg-light-primary-container transition-colors duration-state-change shrink-0 whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
            add
          </span>
          <span className="font-label text-label-lg">{primaryCtaLabel}</span>
        </button>
      </div>

      {/* Search & Filter Toolbar */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-gutter-md flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-gutter-md">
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
            placeholder={searchPlaceholder}
            className="w-full pl-10 pr-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          {activeTab !== 'pengemudi' && (
            <select
              aria-label="Filter Kategori"
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-body-sm focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
            >
              <option>Semua Kategori</option>
              {activeTab === 'penyewa' ? (
                <>
                  <option>Korporat</option>
                  <option>Perorangan</option>
                </>
              ) : (
                <>
                  <option>MPV</option>
                  <option>SUV</option>
                  <option>City Car</option>
                  <option>Niaga</option>
                </>
              )}
            </select>
          )}

          <select
            aria-label="Filter Status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-body-sm focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none"
          >
            <option>Semua Status</option>
            {activeTab === 'armada' && (
              <>
                <option>Tersedia</option>
                <option>Disewa</option>
                <option>Servis Berkala</option>
              </>
            )}
            {activeTab === 'penyewa' && (
              <>
                <option>Aktif</option>
                <option>Terverifikasi</option>
                <option>Perlu Verifikasi</option>
              </>
            )}
            {activeTab === 'pengemudi' && (
              <>
                <option>Siap Tugas</option>
                <option>Sedang Bertugas</option>
                <option>Cuti</option>
              </>
            )}
            {activeTab === 'tarif' && (
              <>
                <option>Aktif</option>
                <option>Nonaktif</option>
              </>
            )}
          </select>
        </div>
      </section>

      {/* Master Data Table */}
      <section className="flex flex-col gap-gutter-sm">
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden">
          <div className="overflow-x-auto">
            {activeTab === 'armada' && (
              <table className="w-full text-left border-collapse min-w-[780px]">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <tr>
                    <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant">
                      Kode Unit
                    </th>
                    <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant">
                      Plat Nomor
                    </th>
                    <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant">
                      Merek &amp; Model
                    </th>
                    <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant">
                      Kategori
                    </th>
                    <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant">
                      Tahun
                    </th>
                    <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant text-right">
                      Tarif / Hari
                    </th>
                    <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant">
                      Status
                    </th>
                    <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant text-right">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {paginatedVehicles.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-gutter-lg py-gutter-xl text-center font-body text-body-md text-light-on-surface-variant">
                        Tidak ada unit armada yang sesuai dengan filter pencarian.
                      </td>
                    </tr>
                  ) : (
                    paginatedVehicles.map((v) => (
                      <tr
                        key={v.id}
                        className="hover:bg-light-surface-container-low transition-colors duration-state-change"
                      >
                        <td className="px-gutter-lg py-gutter-md font-mono text-mono-md text-light-primary">
                          {v.kodeUnit}
                        </td>
                        <td className="px-gutter-lg py-gutter-md font-mono text-mono-md text-light-on-surface">
                          {v.platNomor}
                        </td>
                        <td className="px-gutter-lg py-gutter-md font-body text-body-md text-light-on-surface">
                          {v.merekModel}
                        </td>
                        <td className="px-gutter-lg py-gutter-md font-body text-body-md text-light-on-surface-variant">
                          {v.kategori}
                        </td>
                        <td className="px-gutter-lg py-gutter-md font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                          {v.tahun}
                        </td>
                        <td className="px-gutter-lg py-gutter-md font-mono text-mono-md text-light-on-surface text-right tabular-nums">
                          {formatRupiah(v.tarifPerHari)}
                        </td>
                        <td className="px-gutter-lg py-gutter-md">
                          <StatusBadge label={v.status} />
                        </td>
                        <td className="px-gutter-lg py-gutter-md text-right">
                          <button
                            type="button"
                            onClick={() => openEditVehicle(v)}
                            className="font-label text-label-lg text-light-primary hover:underline"
                          >
                            Ubah
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}

            {activeTab === 'penyewa' && (
              <table className="w-full text-left border-collapse min-w-[780px]">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <tr>
                    <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant">
                      Kode
                    </th>
                    <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant">
                      Nama / Perusahaan
                    </th>
                    <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant">
                      Tipe
                    </th>
                    <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant">
                      Telepon
                    </th>
                    <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant">
                      KTP / NPWP
                    </th>
                    <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant text-right">
                      Total Sewa
                    </th>
                    <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant">
                      Status
                    </th>
                    <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant text-right">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {paginatedRenters.map((r) => (
                    <tr
                      key={r.id}
                      className="hover:bg-light-surface-container-low transition-colors duration-state-change"
                    >
                      <td className="px-gutter-lg py-gutter-md font-mono text-mono-md text-light-primary">
                        {r.kodePenyewa}
                      </td>
                      <td className="px-gutter-lg py-gutter-md font-body text-body-md text-light-on-surface">
                        {r.nama}
                      </td>
                      <td className="px-gutter-lg py-gutter-md font-body text-body-md text-light-on-surface-variant">
                        {r.tipe}
                      </td>
                      <td className="px-gutter-lg py-gutter-md font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                        {r.telepon}
                      </td>
                      <td className="px-gutter-lg py-gutter-md font-mono text-mono-sm text-light-on-surface-variant">
                        {r.identitas}
                      </td>
                      <td className="px-gutter-lg py-gutter-md font-mono text-mono-md text-light-on-surface text-right tabular-nums">
                        {r.totalSewa}x
                      </td>
                      <td className="px-gutter-lg py-gutter-md">
                        <StatusBadge label={r.status} />
                      </td>
                      <td className="px-gutter-lg py-gutter-md text-right">
                        <button
                          type="button"
                          onClick={() => openEditRenter(r)}
                          className="font-label text-label-lg text-light-primary hover:underline"
                        >
                          Ubah
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeTab === 'pengemudi' && (
              <table className="w-full text-left border-collapse min-w-[740px]">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <tr>
                    <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant">
                      ID Pengemudi
                    </th>
                    <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant">
                      Nama Lengkap
                    </th>
                    <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant">
                      Nomor SIM
                    </th>
                    <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant text-right">
                      Pengalaman
                    </th>
                    <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant text-right">
                      Tarif / Hari
                    </th>
                    <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant">
                      Status
                    </th>
                    <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant text-right">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {paginatedDrivers.map((d) => (
                    <tr
                      key={d.id}
                      className="hover:bg-light-surface-container-low transition-colors duration-state-change"
                    >
                      <td className="px-gutter-lg py-gutter-md font-mono text-mono-md text-light-primary">
                        {d.kodePengemudi}
                      </td>
                      <td className="px-gutter-lg py-gutter-md font-body text-body-md text-light-on-surface">
                        {d.nama}
                      </td>
                      <td className="px-gutter-lg py-gutter-md font-mono text-mono-sm text-light-on-surface-variant">
                        {d.noSim}
                      </td>
                      <td className="px-gutter-lg py-gutter-md font-mono text-mono-md text-light-on-surface-variant text-right tabular-nums">
                        {d.pengalamanTahun} Thn
                      </td>
                      <td className="px-gutter-lg py-gutter-md font-mono text-mono-md text-light-on-surface text-right tabular-nums">
                        {formatRupiah(d.tarifHarian)}
                      </td>
                      <td className="px-gutter-lg py-gutter-md">
                        <StatusBadge label={d.status} />
                      </td>
                      <td className="px-gutter-lg py-gutter-md text-right">
                        <button
                          type="button"
                          onClick={() => openEditDriver(d)}
                          className="font-label text-label-lg text-light-primary hover:underline"
                        >
                          Ubah
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeTab === 'tarif' && (
              <table className="w-full text-left border-collapse min-w-[740px]">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <tr>
                    <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant">
                      Kode Paket
                    </th>
                    <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant">
                      Nama Paket
                    </th>
                    <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant">
                      Kategori
                    </th>
                    <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant">
                      Durasi Minimal
                    </th>
                    <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant">
                      Layanan
                    </th>
                    <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant text-right">
                      Harga Paket
                    </th>
                    <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant">
                      Status
                    </th>
                    <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-lg text-light-on-surface-variant text-right">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {paginatedPackages.map((p) => (
                    <tr
                      key={p.id}
                      className="hover:bg-light-surface-container-low transition-colors duration-state-change"
                    >
                      <td className="px-gutter-lg py-gutter-md font-mono text-mono-md text-light-primary">
                        {p.kodePaket}
                      </td>
                      <td className="px-gutter-lg py-gutter-md font-body text-body-md text-light-on-surface">
                        {p.namaPaket}
                      </td>
                      <td className="px-gutter-lg py-gutter-md font-body text-body-md text-light-on-surface-variant">
                        {p.kategori}
                      </td>
                      <td className="px-gutter-lg py-gutter-md font-body text-body-md text-light-on-surface-variant">
                        {p.durasiMin}
                      </td>
                      <td className="px-gutter-lg py-gutter-md font-body text-body-sm text-light-on-surface-variant">
                        {p.termasukPengemudi ? 'Termasuk Pengemudi' : 'Lepas Kunci'}
                      </td>
                      <td className="px-gutter-lg py-gutter-md font-mono text-mono-md text-light-on-surface text-right tabular-nums">
                        {formatRupiah(p.hargaPaket)}
                      </td>
                      <td className="px-gutter-lg py-gutter-md">
                        <StatusBadge label={p.status} />
                      </td>
                      <td className="px-gutter-lg py-gutter-md text-right">
                        <button
                          type="button"
                          onClick={() => openEditPackage(p)}
                          className="font-label text-label-lg text-light-primary hover:underline"
                        >
                          Ubah
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Pagination Footer */}
          <div className="px-gutter-lg py-gutter-md bg-light-surface-container-low border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
            <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
              Menampilkan {shownCount} dari {totalRegisteredDisplay} {footerSubject}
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

      {/* Modal: Unit Armada */}
      <Modal
        open={vehicleModal.open}
        onClose={() => setVehicleModal({ open: false, editing: null })}
        title={vehicleModal.editing ? `Ubah Unit ${vehicleModal.editing.kodeUnit}` : 'Tambah Unit Armada'}
        subtitle="Lengkapi spesifikasi dan tarif harian unit kendaraan"
      >
        <form onSubmit={handleSaveVehicle} className="flex flex-col gap-gutter-md">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <label className="font-label text-label-lg text-light-on-surface">Kode Unit</label>
              <input
                type="text"
                required
                value={vKode}
                onChange={(e) => setVKode(e.target.value)}
                className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface font-mono text-mono-md"
              />
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <label className="font-label text-label-lg text-light-on-surface">Plat Nomor</label>
              <input
                type="text"
                required
                placeholder="B 1234 XYZ"
                value={vPlat}
                onChange={(e) => setVPlat(e.target.value)}
                className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface font-mono text-mono-md"
              />
            </div>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label className="font-label text-label-lg text-light-on-surface">Merek &amp; Model</label>
            <input
              type="text"
              required
              placeholder="Toyota Innova Zenix 2.0 G"
              value={vModel}
              onChange={(e) => setVModel(e.target.value)}
              className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface font-body text-body-md"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <label className="font-label text-label-lg text-light-on-surface">Kategori</label>
              <select
                value={vKat}
                onChange={(e) => setVKat(e.target.value as VehicleCategory)}
                className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface font-body text-body-md"
              >
                <option value="MPV">MPV</option>
                <option value="SUV">SUV</option>
                <option value="City Car">City Car</option>
                <option value="Niaga">Niaga</option>
              </select>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <label className="font-label text-label-lg text-light-on-surface">Tahun</label>
              <input
                type="number"
                min={2015}
                max={2027}
                value={vTahun}
                onChange={(e) => setVTahun(Number(e.target.value) || 2024)}
                className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface font-mono text-mono-md tabular-nums"
              />
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <label className="font-label text-label-lg text-light-on-surface">Status</label>
              <select
                value={vStatus}
                onChange={(e) => setVStatus(e.target.value as VehicleStatus)}
                className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface font-body text-body-md"
              >
                <option value="Tersedia">Tersedia</option>
                <option value="Disewa">Disewa</option>
                <option value="Servis Berkala">Servis Berkala</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <label className="font-label text-label-lg text-light-on-surface">Tarif / Hari (Rp)</label>
              <input
                type="number"
                min={100000}
                step={25000}
                value={vTarif}
                onChange={(e) => setVTarif(Number(e.target.value) || 0)}
                className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface font-mono text-mono-md tabular-nums"
              />
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <label className="font-label text-label-lg text-light-on-surface">Odometer (km)</label>
              <input
                type="number"
                min={0}
                value={vOdo}
                onChange={(e) => setVOdo(Number(e.target.value) || 0)}
                className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface font-mono text-mono-md tabular-nums"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
            <button
              type="button"
              onClick={() => setVehicleModal({ open: false, editing: null })}
              className="px-gutter-lg py-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-lg"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-gutter-lg py-gutter-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
            >
              Simpan Data
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Data Penyewa */}
      <Modal
        open={renterModal.open}
        onClose={() => setRenterModal({ open: false, editing: null })}
        title={renterModal.editing ? `Ubah Penyewa ${renterModal.editing.kodePenyewa}` : 'Tambah Data Penyewa'}
      >
        <form onSubmit={handleSaveRenter} className="flex flex-col gap-gutter-md">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <label className="font-label text-label-lg text-light-on-surface">Kode Penyewa</label>
              <input
                type="text"
                required
                value={rKode}
                onChange={(e) => setRKode(e.target.value)}
                className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface font-mono text-mono-md"
              />
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <label className="font-label text-label-lg text-light-on-surface">Tipe</label>
              <select
                value={rTipe}
                onChange={(e) => setRTipe(e.target.value as 'Korporat' | 'Perorangan')}
                className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface font-body text-body-md"
              >
                <option value="Korporat">Korporat</option>
                <option value="Perorangan">Perorangan</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label className="font-label text-label-lg text-light-on-surface">Nama / Perusahaan</label>
            <input
              type="text"
              required
              value={rNama}
              onChange={(e) => setRNama(e.target.value)}
              className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface font-body text-body-md"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <label className="font-label text-label-lg text-light-on-surface">No. Telepon</label>
              <input
                type="text"
                required
                value={rTelp}
                onChange={(e) => setRTelp(e.target.value)}
                className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface font-mono text-mono-md"
              />
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <label className="font-label text-label-lg text-light-on-surface">Status Verifikasi</label>
              <select
                value={rStatus}
                onChange={(e) =>
                  setRStatus(e.target.value as 'Aktif' | 'Terverifikasi' | 'Perlu Verifikasi')
                }
                className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface font-body text-body-md"
              >
                <option value="Aktif">Aktif</option>
                <option value="Terverifikasi">Terverifikasi</option>
                <option value="Perlu Verifikasi">Perlu Verifikasi</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label className="font-label text-label-lg text-light-on-surface">No. KTP / NPWP</label>
            <input
              type="text"
              required
              value={rIdentitas}
              onChange={(e) => setRIdentitas(e.target.value)}
              className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface font-mono text-mono-md"
            />
          </div>

          <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
            <button
              type="button"
              onClick={() => setRenterModal({ open: false, editing: null })}
              className="px-gutter-lg py-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-lg"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-gutter-lg py-gutter-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg"
            >
              Simpan Data
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Pengemudi */}
      <Modal
        open={driverModal.open}
        onClose={() => setDriverModal({ open: false, editing: null })}
        title={driverModal.editing ? `Ubah Pengemudi ${driverModal.editing.kodePengemudi}` : 'Tambah Pengemudi'}
      >
        <form onSubmit={handleSaveDriver} className="flex flex-col gap-gutter-md">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <label className="font-label text-label-lg text-light-on-surface">ID Pengemudi</label>
              <input
                type="text"
                required
                value={dKode}
                onChange={(e) => setDKode(e.target.value)}
                className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface font-mono text-mono-md"
              />
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <label className="font-label text-label-lg text-light-on-surface">Status</label>
              <select
                value={dStatus}
                onChange={(e) =>
                  setDStatus(e.target.value as 'Siap Tugas' | 'Sedang Bertugas' | 'Cuti')
                }
                className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface font-body text-body-md"
              >
                <option value="Siap Tugas">Siap Tugas</option>
                <option value="Sedang Bertugas">Sedang Bertugas</option>
                <option value="Cuti">Cuti</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label className="font-label text-label-lg text-light-on-surface">Nama Lengkap</label>
            <input
              type="text"
              required
              value={dNama}
              onChange={(e) => setDNama(e.target.value)}
              className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface font-body text-body-md"
            />
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label className="font-label text-label-lg text-light-on-surface">Nomor SIM</label>
            <input
              type="text"
              required
              value={dSim}
              onChange={(e) => setDSim(e.target.value)}
              className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface font-mono text-mono-md"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <label className="font-label text-label-lg text-light-on-surface">Pengalaman (Tahun)</label>
              <input
                type="number"
                min={1}
                value={dExp}
                onChange={(e) => setDExp(Number(e.target.value) || 1)}
                className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface font-mono text-mono-md tabular-nums"
              />
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <label className="font-label text-label-lg text-light-on-surface">Tarif Harian (Rp)</label>
              <input
                type="number"
                min={100000}
                step={25000}
                value={dTarif}
                onChange={(e) => setDTarif(Number(e.target.value) || 0)}
                className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface font-mono text-mono-md tabular-nums"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
            <button
              type="button"
              onClick={() => setDriverModal({ open: false, editing: null })}
              className="px-gutter-lg py-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-lg"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-gutter-lg py-gutter-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg"
            >
              Simpan Data
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Paket Tarif */}
      <Modal
        open={packageModal.open}
        onClose={() => setPackageModal({ open: false, editing: null })}
        title={packageModal.editing ? `Ubah Paket ${packageModal.editing.kodePaket}` : 'Tambah Paket Tarif'}
      >
        <form onSubmit={handleSavePackage} className="flex flex-col gap-gutter-md">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <label className="font-label text-label-lg text-light-on-surface">Kode Paket</label>
              <input
                type="text"
                required
                value={pKode}
                onChange={(e) => setPKode(e.target.value)}
                className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface font-mono text-mono-md"
              />
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <label className="font-label text-label-lg text-light-on-surface">Kategori Armada</label>
              <select
                value={pKat}
                onChange={(e) => setPKat(e.target.value as VehicleCategory)}
                className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface font-body text-body-md"
              >
                <option value="MPV">MPV</option>
                <option value="SUV">SUV</option>
                <option value="City Car">City Car</option>
                <option value="Niaga">Niaga</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label className="font-label text-label-lg text-light-on-surface">Nama Paket</label>
            <input
              type="text"
              required
              value={pNama}
              onChange={(e) => setPNama(e.target.value)}
              className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface font-body text-body-md"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <label className="font-label text-label-lg text-light-on-surface">Durasi Minimal</label>
              <input
                type="text"
                required
                value={pDurasi}
                onChange={(e) => setPDurasi(e.target.value)}
                className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface font-body text-body-md"
              />
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <label className="font-label text-label-lg text-light-on-surface">Harga Paket (Rp)</label>
              <input
                type="number"
                min={100000}
                step={50000}
                value={pHarga}
                onChange={(e) => setPHarga(Number(e.target.value) || 0)}
                className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface font-mono text-mono-md tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md items-center">
            <label className="inline-flex items-center gap-gutter-sm font-body text-body-md text-light-on-surface cursor-pointer">
              <input
                type="checkbox"
                checked={pDriver}
                onChange={(e) => setPDriver(e.target.checked)}
                className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
              />
              <span>Termasuk Jasa Pengemudi</span>
            </label>
            <div className="flex flex-col gap-gutter-xs">
              <select
                value={pStatus}
                onChange={(e) => setPStatus(e.target.value as 'Aktif' | 'Nonaktif')}
                className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface font-body text-body-md"
              >
                <option value="Aktif">Aktif</option>
                <option value="Nonaktif">Nonaktif</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
            <button
              type="button"
              onClick={() => setPackageModal({ open: false, editing: null })}
              className="px-gutter-lg py-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-lg"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-gutter-lg py-gutter-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg"
            >
              Simpan Data
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
