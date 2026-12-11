import React from 'react';

export type BadgeVariant = 'error' | 'warning' | 'primary' | 'success' | 'neutral';

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  error: 'bg-light-error-container text-light-on-error-container',
  warning: 'bg-warning-container text-on-warning-container',
  primary: 'bg-light-surface-variant text-light-primary',
  success: 'bg-success-container text-on-success-container',
  neutral: 'bg-light-surface-container-high text-light-on-surface-variant',
};

export function getStatusVariant(status: string): BadgeVariant {
  switch (status) {
    case 'Terlambat':
    case 'Melewati Batas':
    case 'Nonaktif':
      return 'error';
    case 'Jatuh Tempo':
    case 'Servis Berkala':
    case 'Perlu Cek':
    case 'Perlu Verifikasi':
    case 'Cuti':
      return 'warning';
    case 'Disewa':
    case 'Dalam Perjalanan':
    case 'Sedang Bertugas':
      return 'primary';
    case 'Tersedia':
    case 'Selesai':
    case 'Valid':
    case 'Aktif':
    case 'Terverifikasi':
    case 'Siap Tugas':
      return 'success';
    default:
      return 'neutral';
  }
}

export function StatusBadge({
  label,
  variant,
}: {
  label: string;
  variant?: BadgeVariant;
}) {
  const resolved = variant ?? getStatusVariant(label);
  return (
    <span
      role="status"
      className={`shrink-0 inline-flex items-center px-gutter-sm py-gutter-xs rounded-full ${VARIANT_CLASSES[resolved]}`}
    >
      <span className="font-body text-label-sm whitespace-nowrap">{label}</span>
    </span>
  );
}
