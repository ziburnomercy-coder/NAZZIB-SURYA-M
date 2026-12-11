import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_DRIVERS,
  INITIAL_RATE_PACKAGES,
  INITIAL_RAW_LOGS,
  INITIAL_RENTALS,
  INITIAL_RENTERS,
  INITIAL_UTILIZATION_7_DAYS,
  INITIAL_VEHICLES,
} from '../data/seedData';
import {
  Driver,
  NavPage,
  RatePackage,
  RawLogEntry,
  RawValidationStatus,
  RentalTransaction,
  Renter,
  UtilizationDay,
  Vehicle,
} from '../types/rental';

const STORAGE_KEY = 'armadaflow_state_v1';

interface FleetCounters {
  totalRegistered: number;
  disewa: number;
  tersedia: number;
  servis: number;
  terlambat: number;
  pendapatanHariIniRp: number;
  jatuhTempoCount: number;
  terlambatOver1hCount: number;
}

interface NewRentalInput {
  vehicleId: string;
  penyewa: string;
  durasiHari: number;
  batasKembali: string;
  odometerKeluar: number;
}

interface ArmadaContextValue {
  activePage: NavPage;
  setActivePage: (page: NavPage) => void;
  vehicles: Vehicle[];
  renters: Renter[];
  drivers: Driver[];
  ratePackages: RatePackage[];
  rentals: RentalTransaction[];
  rawLogs: RawLogEntry[];
  utilizationDays: UtilizationDay[];
  fleetCounters: FleetCounters;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  createRentalContract: (input: NewRentalInput) => void;
  completeRental: (rentalId: string, odometerKembali?: number) => void;
  addVehicle: (vehicle: Omit<Vehicle, 'id'>) => void;
  updateVehicle: (vehicle: Vehicle) => void;
  addRenter: (renter: Omit<Renter, 'id'>) => void;
  updateRenter: (renter: Renter) => void;
  addDriver: (driver: Omit<Driver, 'id'>) => void;
  updateDriver: (driver: Driver) => void;
  addRatePackage: (pkg: Omit<RatePackage, 'id'>) => void;
  updateRatePackage: (pkg: RatePackage) => void;
  syncTelemetryLogs: () => void;
  updateLogValidation: (logId: string, validasi: RawValidationStatus) => void;
}

interface PersistedState {
  vehicles: Vehicle[];
  renters: Renter[];
  drivers: Driver[];
  ratePackages: RatePackage[];
  rentals: RentalTransaction[];
  rawLogs: RawLogEntry[];
}

const ArmadaContext = createContext<ArmadaContextValue | undefined>(undefined);

function loadPersistedState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        vehicles: INITIAL_VEHICLES,
        renters: INITIAL_RENTERS,
        drivers: INITIAL_DRIVERS,
        ratePackages: INITIAL_RATE_PACKAGES,
        rentals: INITIAL_RENTALS,
        rawLogs: INITIAL_RAW_LOGS,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      vehicles: Array.isArray(parsed.vehicles) && parsed.vehicles.length ? parsed.vehicles : INITIAL_VEHICLES,
      renters: Array.isArray(parsed.renters) && parsed.renters.length ? parsed.renters : INITIAL_RENTERS,
      drivers: Array.isArray(parsed.drivers) && parsed.drivers.length ? parsed.drivers : INITIAL_DRIVERS,
      ratePackages:
        Array.isArray(parsed.ratePackages) && parsed.ratePackages.length
          ? parsed.ratePackages
          : INITIAL_RATE_PACKAGES,
      rentals: Array.isArray(parsed.rentals) && parsed.rentals.length ? parsed.rentals : INITIAL_RENTALS,
      rawLogs: Array.isArray(parsed.rawLogs) && parsed.rawLogs.length ? parsed.rawLogs : INITIAL_RAW_LOGS,
    };
  } catch {
    return {
      vehicles: INITIAL_VEHICLES,
      renters: INITIAL_RENTERS,
      drivers: INITIAL_DRIVERS,
      ratePackages: INITIAL_RATE_PACKAGES,
      rentals: INITIAL_RENTALS,
      rawLogs: INITIAL_RAW_LOGS,
    };
  }
}

function getCurrentTimestampWib(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  return `2026-12-10 ${hh}:${mm}:${ss}`;
}

export function ArmadaProvider({ children }: { children: React.ReactNode }) {
  const [activePage, setActivePage] = useState<NavPage>('dashboard');
  const [state, setState] = useState<PersistedState>(() => loadPersistedState());
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  // Compute baseline deltas from initial 12 vehicles so 45-unit operational totals stay accurate
  const fleetCounters = useMemo<FleetCounters>(() => {
    const initialByStatus = INITIAL_VEHICLES.reduce(
      (acc, v) => {
        acc[v.status] = (acc[v.status] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    const currentByStatus = state.vehicles.reduce(
      (acc, v) => {
        acc[v.status] = (acc[v.status] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    const deltaVehicles = state.vehicles.length - INITIAL_VEHICLES.length;
    const deltaDisewa = (currentByStatus['Disewa'] || 0) - (initialByStatus['Disewa'] || 0);
    const deltaTersedia = (currentByStatus['Tersedia'] || 0) - (initialByStatus['Tersedia'] || 0);
    const deltaServis = (currentByStatus['Servis Berkala'] || 0) - (initialByStatus['Servis Berkala'] || 0);

    const initialLateRentals = INITIAL_RENTALS.filter((r) => r.status === 'Terlambat').length;
    const currentLateRentals = state.rentals.filter((r) => r.status === 'Terlambat').length;
    const deltaLate = currentLateRentals - initialLateRentals;

    const initialRevenue = INITIAL_RENTALS.reduce((s, r) => s + r.totalBiaya, 0);
    const currentRevenue = state.rentals.reduce((s, r) => s + r.totalBiaya, 0);
    const deltaRevenue = currentRevenue - initialRevenue;

    const initialDue = INITIAL_RENTALS.filter((r) => r.status !== 'Selesai').length;
    const currentDue = state.rentals.filter((r) => r.status !== 'Selesai').length;
    const deltaDue = currentDue - initialDue;

    return {
      totalRegistered: 45 + deltaVehicles,
      disewa: Math.max(0, 38 + deltaDisewa),
      tersedia: Math.max(0, 4 + deltaTersedia),
      servis: Math.max(0, 2 + deltaServis),
      terlambat: Math.max(0, 1 + deltaLate),
      pendapatanHariIniRp: Math.max(0, 18450000 + deltaRevenue),
      jatuhTempoCount: Math.max(0, 5 + deltaDue),
      terlambatOver1hCount: Math.max(0, 2 + deltaLate),
    };
  }, [state.vehicles, state.rentals]);

  const utilizationDays = useMemo<UtilizationDay[]>(() => {
    const pct = Math.min(
      100,
      Math.round((fleetCounters.disewa / Math.max(1, fleetCounters.totalRegistered)) * 100)
    );
    return INITIAL_UTILIZATION_7_DAYS.map((day) =>
      day.isToday ? { ...day, persen: pct, unitAktif: fleetCounters.disewa } : day
    );
  }, [fleetCounters.disewa, fleetCounters.totalRegistered]);

  const createRentalContract = (input: NewRentalInput) => {
    const vehicle = state.vehicles.find((v) => v.id === input.vehicleId);
    if (!vehicle) return;

    const nextNum = 843 + (state.rentals.length - INITIAL_RENTALS.length);
    const kodeTrx = `TRX-2612-0${nextNum}`;
    const totalBiaya = vehicle.tarifPerHari * input.durasiHari;

    const newRental: RentalTransaction = {
      id: `trx-${Date.now()}`,
      kodeTrx,
      platNomor: vehicle.platNomor,
      kendaraan: vehicle.merekModel,
      penyewa: input.penyewa.trim(),
      durasiHari: input.durasiHari,
      totalBiaya,
      status: 'Disewa',
      batasKembali: input.batasKembali,
      statusJadwal: 'Dalam Perjalanan',
      tanggalMulai: '2026-12-10',
    };

    const nextLogNum = 99413 + (state.rawLogs.length - INITIAL_RAW_LOGS.length);
    const checkOutLog: RawLogEntry = {
      id: `log-${Date.now()}-co`,
      timestamp: getCurrentTimestampWib(),
      idLog: `LOG-${nextLogNum}`,
      referensiTrx: kodeTrx,
      platNomor: vehicle.platNomor,
      tipeEvent: 'CHECK_OUT',
      odometerKm: input.odometerKeluar,
      sumberPetugas: 'Raka Pratama',
      validasi: 'Valid',
    };

    setState((prev) => ({
      ...prev,
      rentals: [newRental, ...prev.rentals],
      vehicles: prev.vehicles.map((v) =>
        v.id === vehicle.id ? { ...v, status: 'Disewa', odometerKm: input.odometerKeluar } : v
      ),
      rawLogs: [checkOutLog, ...prev.rawLogs],
    }));

    showToast(`Kontrak ${kodeTrx} untuk ${vehicle.platNomor} berhasil dibuat.`);
  };

  const completeRental = (rentalId: string, odometerKembali?: number) => {
    const target = state.rentals.find((r) => r.id === rentalId);
    if (!target || target.status === 'Selesai') return;

    const vehicle = state.vehicles.find((v) => v.platNomor === target.platNomor);
    const odo = odometerKembali ?? (vehicle ? vehicle.odometerKm + 85 : 30000);
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const nextLogNum = 99413 + (state.rawLogs.length - INITIAL_RAW_LOGS.length);

    const checkInLog: RawLogEntry = {
      id: `log-${Date.now()}-ci`,
      timestamp: getCurrentTimestampWib(),
      idLog: `LOG-${nextLogNum}`,
      referensiTrx: target.kodeTrx,
      platNomor: target.platNomor,
      tipeEvent: 'CHECK_IN',
      odometerKm: odo,
      sumberPetugas: 'Raka Pratama',
      validasi: 'Valid',
    };

    setState((prev) => ({
      ...prev,
      rentals: prev.rentals.map((r) =>
        r.id === rentalId
          ? {
              ...r,
              status: 'Selesai',
              statusJadwal: 'Selesai',
              batasKembali: `Kembali ${hh}:${mm} WIB`,
            }
          : r
      ),
      vehicles: prev.vehicles.map((v) =>
        v.platNomor === target.platNomor ? { ...v, status: 'Tersedia', odometerKm: odo } : v
      ),
      rawLogs: [checkInLog, ...prev.rawLogs],
    }));

    showToast(`Pengembalian unit ${target.platNomor} (${target.kodeTrx}) selesai dicatat.`);
  };

  const addVehicle = (vehicle: Omit<Vehicle, 'id'>) => {
    const newVehicle: Vehicle = { ...vehicle, id: `v-${Date.now()}` };
    setState((prev) => ({ ...prev, vehicles: [newVehicle, ...prev.vehicles] }));
    showToast(`Unit armada ${vehicle.kodeUnit} (${vehicle.platNomor}) ditambahkan.`);
  };

  const updateVehicle = (vehicle: Vehicle) => {
    setState((prev) => ({
      ...prev,
      vehicles: prev.vehicles.map((v) => (v.id === vehicle.id ? vehicle : v)),
    }));
    showToast(`Data unit ${vehicle.kodeUnit} berhasil diperbarui.`);
  };

  const addRenter = (renter: Omit<Renter, 'id'>) => {
    const newRenter: Renter = { ...renter, id: `r-${Date.now()}` };
    setState((prev) => ({ ...prev, renters: [newRenter, ...prev.renters] }));
    showToast(`Penyewa ${renter.nama} ditambahkan.`);
  };

  const updateRenter = (renter: Renter) => {
    setState((prev) => ({
      ...prev,
      renters: prev.renters.map((r) => (r.id === renter.id ? renter : r)),
    }));
    showToast(`Data penyewa ${renter.nama} berhasil diperbarui.`);
  };

  const addDriver = (driver: Omit<Driver, 'id'>) => {
    const newDriver: Driver = { ...driver, id: `d-${Date.now()}` };
    setState((prev) => ({ ...prev, drivers: [newDriver, ...prev.drivers] }));
    showToast(`Pengemudi ${driver.nama} ditambahkan.`);
  };

  const updateDriver = (driver: Driver) => {
    setState((prev) => ({
      ...prev,
      drivers: prev.drivers.map((d) => (d.id === driver.id ? driver : d)),
    }));
    showToast(`Data pengemudi ${driver.nama} diperbarui.`);
  };

  const addRatePackage = (pkg: Omit<RatePackage, 'id'>) => {
    const newPkg: RatePackage = { ...pkg, id: `p-${Date.now()}` };
    setState((prev) => ({ ...prev, ratePackages: [newPkg, ...prev.ratePackages] }));
    showToast(`Paket tarif ${pkg.namaPaket} ditambahkan.`);
  };

  const updateRatePackage = (pkg: RatePackage) => {
    setState((prev) => ({
      ...prev,
      ratePackages: prev.ratePackages.map((p) => (p.id === pkg.id ? pkg : p)),
    }));
    showToast(`Paket tarif ${pkg.namaPaket} diperbarui.`);
  };

  const syncTelemetryLogs = () => {
    const activeVehicles = state.vehicles.filter((v) => v.status === 'Disewa');
    const chosen = activeVehicles[0] || state.vehicles[0];
    if (!chosen) return;

    const nextLogNum = 99413 + (state.rawLogs.length - INITIAL_RAW_LOGS.length);
    const relatedTrx =
      state.rentals.find((r) => r.platNomor === chosen.platNomor)?.kodeTrx || 'TRX-2612-0841';
    const nextOdo = chosen.odometerKm + 14;

    const newLog: RawLogEntry = {
      id: `log-${Date.now()}-sync`,
      timestamp: getCurrentTimestampWib(),
      idLog: `LOG-${nextLogNum}`,
      referensiTrx: relatedTrx,
      platNomor: chosen.platNomor,
      tipeEvent: 'ODOMETER_SYNC',
      odometerKm: nextOdo,
      sumberPetugas: 'GPS-Tracker-01',
      validasi: 'Valid',
    };

    setState((prev) => ({
      ...prev,
      vehicles: prev.vehicles.map((v) =>
        v.id === chosen.id ? { ...v, odometerKm: nextOdo } : v
      ),
      rawLogs: [newLog, ...prev.rawLogs],
    }));
    showToast(`Sinkronisasi telemetri selesai (${newLog.idLog} • ${chosen.platNomor}).`);
  };

  const updateLogValidation = (logId: string, validasi: RawValidationStatus) => {
    setState((prev) => ({
      ...prev,
      rawLogs: prev.rawLogs.map((l) => (l.id === logId ? { ...l, validasi } : l)),
    }));
    showToast(`Status validasi log diperbarui menjadi ${validasi}.`);
  };

  return (
    <ArmadaContext.Provider
      value={{
        activePage,
        setActivePage,
        vehicles: state.vehicles,
        renters: state.renters,
        drivers: state.drivers,
        ratePackages: state.ratePackages,
        rentals: state.rentals,
        rawLogs: state.rawLogs,
        utilizationDays,
        fleetCounters,
        toastMessage,
        showToast,
        createRentalContract,
        completeRental,
        addVehicle,
        updateVehicle,
        addRenter,
        updateRenter,
        addDriver,
        updateDriver,
        addRatePackage,
        updateRatePackage,
        syncTelemetryLogs,
        updateLogValidation,
      }}
    >
      {children}
    </ArmadaContext.Provider>
  );
}

export function useArmada(): ArmadaContextValue {
  const ctx = useContext(ArmadaContext);
  if (!ctx) {
    throw new Error('useArmada must be used within ArmadaProvider');
  }
  return ctx;
}
