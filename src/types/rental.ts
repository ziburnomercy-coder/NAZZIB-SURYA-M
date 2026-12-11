export type NavPage = 'dashboard' | 'master-data' | 'raw-data' | 'laporan';

export type VehicleCategory = 'MPV' | 'SUV' | 'City Car' | 'Niaga';
export type VehicleStatus = 'Tersedia' | 'Disewa' | 'Servis Berkala' | 'Terlambat';

export interface Vehicle {
  id: string;
  kodeUnit: string;
  platNomor: string;
  merekModel: string;
  kategori: VehicleCategory;
  tahun: number;
  tarifPerHari: number;
  status: VehicleStatus;
  odometerKm: number;
}

export interface Renter {
  id: string;
  kodePenyewa: string;
  nama: string;
  tipe: 'Korporat' | 'Perorangan';
  telepon: string;
  identitas: string;
  totalSewa: number;
  status: 'Aktif' | 'Terverifikasi' | 'Perlu Verifikasi';
}

export interface Driver {
  id: string;
  kodePengemudi: string;
  nama: string;
  noSim: string;
  pengalamanTahun: number;
  tarifHarian: number;
  status: 'Siap Tugas' | 'Sedang Bertugas' | 'Cuti';
}

export interface RatePackage {
  id: string;
  kodePaket: string;
  namaPaket: string;
  kategori: VehicleCategory;
  durasiMin: string;
  hargaPaket: number;
  termasukPengemudi: boolean;
  status: 'Aktif' | 'Nonaktif';
}

export type RentalStatus = 'Terlambat' | 'Disewa' | 'Selesai';
export type ReturnFeedStatus = 'Terlambat' | 'Jatuh Tempo' | 'Dalam Perjalanan' | 'Selesai';

export interface RentalTransaction {
  id: string;
  kodeTrx: string;
  platNomor: string;
  kendaraan: string;
  penyewa: string;
  durasiHari: number;
  totalBiaya: number;
  status: RentalStatus;
  batasKembali: string;
  statusJadwal: ReturnFeedStatus;
  tanggalMulai: string;
}

export type RawEventType =
  | 'OVERDUE_ALERT'
  | 'CHECK_IN'
  | 'ODOMETER_SYNC'
  | 'PAYMENT_SETTLED'
  | 'CHECK_OUT'
  | 'MAINTENANCE_IN';

export type RawValidationStatus = 'Valid' | 'Perlu Cek' | 'Melewati Batas';

export interface RawLogEntry {
  id: string;
  timestamp: string;
  idLog: string;
  referensiTrx: string;
  platNomor: string;
  tipeEvent: RawEventType;
  odometerKm: number;
  sumberPetugas: string;
  validasi: RawValidationStatus;
}

export interface UtilizationDay {
  hari: string;
  persen: number;
  unitAktif: number;
  isToday?: boolean;
}

export interface ReportMonthlyPoint {
  bulan: string;
  pendapatanPct: number;
  biayaPct: number;
  pendapatanRp: number;
  biayaRp: number;
  isCurrent?: boolean;
}

export interface CategoryContribution {
  kategori: VehicleCategory;
  label: string;
  pendapatanJt: number;
  persen: number;
}

export interface UnitPerformanceRow {
  platNomor: string;
  unitKendaraan: string;
  kategori: VehicleCategory;
  hariSewa: number;
  okupansi: number;
  pendapatanKotor: number;
  biayaServis: number;
  pendapatanBersih: number;
}

export interface ReportPeriodSnapshot {
  periodKey: string;
  periodLabel: string;
  totalPendapatanJt: number;
  targetPctLabel: string;
  rataOkupansiPct: number;
  okupansiDeltaLabel: string;
  biayaPerawatanJt: number;
  biayaRasioLabel: string;
  monthlySeries: ReportMonthlyPoint[];
  categoryContributions: CategoryContribution[];
  unitPerformances: UnitPerformanceRow[];
}
