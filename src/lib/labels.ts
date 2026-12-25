export const STATUS_LABEL: Record<string, string> = {
  operational: 'Operativo',
  maintenance: 'En mantenimiento',
  out_of_service: 'Fuera de servicio',
  pending: 'Programado',
  completed: 'Realizado',
  overdue: 'Vencido',
  cancelled: 'Cancelado',
};

export const TYPE_LABEL: Record<string, string> = {
  preventive: 'Preventivo',
  corrective: 'Correctivo',
  calibration: 'Calibración',
};

export function statusLabel(value?: string) {
  if (!value) return 'Sin estado';
  return STATUS_LABEL[value] || value;
}

export function typeLabel(value?: string) {
  if (!value) return 'Mantenimiento';
  return TYPE_LABEL[value] || value;
}
