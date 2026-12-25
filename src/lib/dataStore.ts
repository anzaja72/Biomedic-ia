import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { demoStore } from './demoStore';
import { isDemoSession } from './session';
import {
  Equipment,
  MaintenanceRecord,
  MaintenanceSchedule,
  Training,
} from '../types';

export async function listEquipment(): Promise<Equipment[]> {
  if (isDemoSession()) return demoStore.listEquipment();
  const snap = await getDocs(collection(db, 'equipment')).catch((e) =>
    handleFirestoreError(e, OperationType.LIST, 'equipment')
  );
  return snap.docs.map((item) => ({ id: item.id, ...item.data() } as Equipment));
}

export async function getEquipment(id: string): Promise<Equipment | null> {
  if (isDemoSession()) return demoStore.getEquipment(id);
  const snap = await getDoc(doc(db, 'equipment', id)).catch((e) =>
    handleFirestoreError(e, OperationType.GET, `equipment/${id}`)
  );
  return snap.exists() ? ({ id: snap.id, ...snap.data() } as Equipment) : null;
}

export async function createEquipment(
  data: Omit<Equipment, 'id'>
): Promise<Equipment> {
  if (isDemoSession()) return demoStore.createEquipment(data);
  const created = await addDoc(collection(db, 'equipment'), {
    ...data,
    createdAt: serverTimestamp(),
  }).catch((e) => handleFirestoreError(e, OperationType.CREATE, 'equipment'));
  return { ...data, id: created.id };
}

export async function updateEquipment(
  id: string,
  patch: Partial<Equipment>
): Promise<void> {
  if (isDemoSession()) {
    demoStore.updateEquipment(id, patch);
    return;
  }
  await updateDoc(doc(db, 'equipment', id), patch).catch((e) =>
    handleFirestoreError(e, OperationType.UPDATE, `equipment/${id}`)
  );
}

export async function listSchedules(): Promise<MaintenanceSchedule[]> {
  if (isDemoSession()) return demoStore.listSchedules();
  const snap = await getDocs(collection(db, 'maintenance_schedules')).catch((e) =>
    handleFirestoreError(e, OperationType.LIST, 'maintenance_schedules')
  );
  return snap.docs.map((item) => ({ id: item.id, ...item.data() } as MaintenanceSchedule));
}

export async function getSchedule(id: string): Promise<MaintenanceSchedule | null> {
  if (isDemoSession()) return demoStore.getSchedule(id);
  const snap = await getDoc(doc(db, 'maintenance_schedules', id)).catch((e) =>
    handleFirestoreError(e, OperationType.GET, `maintenance_schedules/${id}`)
  );
  return snap.exists() ? ({ id: snap.id, ...snap.data() } as MaintenanceSchedule) : null;
}

export async function createSchedule(
  data: Omit<MaintenanceSchedule, 'id'>
): Promise<MaintenanceSchedule> {
  if (isDemoSession()) return demoStore.createSchedule(data);
  const created = await addDoc(collection(db, 'maintenance_schedules'), {
    ...data,
    createdAt: serverTimestamp(),
  }).catch((e) =>
    handleFirestoreError(e, OperationType.CREATE, 'maintenance_schedules')
  );
  return { ...data, id: created.id };
}

export async function updateSchedule(
  id: string,
  patch: Partial<MaintenanceSchedule>
): Promise<void> {
  if (isDemoSession()) {
    demoStore.updateSchedule(id, patch);
    return;
  }
  await updateDoc(doc(db, 'maintenance_schedules', id), patch).catch((e) =>
    handleFirestoreError(e, OperationType.UPDATE, `maintenance_schedules/${id}`)
  );
}

export async function listRecords(equipmentId: string): Promise<MaintenanceRecord[]> {
  if (isDemoSession()) return demoStore.listRecords(equipmentId);
  const snap = await getDocs(
    collection(db, 'equipment', equipmentId, 'maintenance_records')
  ).catch((e) =>
    handleFirestoreError(e, OperationType.LIST, `equipment/${equipmentId}/maintenance_records`)
  );
  return snap.docs.map((item) => ({ id: item.id, ...item.data() } as MaintenanceRecord));
}

export async function createRecord(
  data: Omit<MaintenanceRecord, 'id'>
): Promise<MaintenanceRecord> {
  if (isDemoSession()) return demoStore.createRecord(data);
  const created = await addDoc(
    collection(db, 'equipment', data.equipmentId, 'maintenance_records'),
    {
      ...data,
      createdAt: serverTimestamp(),
    }
  ).catch((e) =>
    handleFirestoreError(
      e,
      OperationType.CREATE,
      `equipment/${data.equipmentId}/maintenance_records`
    )
  );
  return { ...data, id: created.id };
}

export async function listTrainings(): Promise<Training[]> {
  if (isDemoSession()) return demoStore.listTrainings();
  const snap = await getDocs(collection(db, 'trainings')).catch((e) =>
    handleFirestoreError(e, OperationType.LIST, 'trainings')
  );
  return snap.docs.map((item) => ({ id: item.id, ...item.data() } as Training));
}

export async function createTraining(
  data: Omit<Training, 'id'>
): Promise<Training> {
  if (isDemoSession()) return demoStore.createTraining(data);
  const created = await addDoc(collection(db, 'trainings'), {
    ...data,
    createdAt: serverTimestamp(),
  }).catch((e) => handleFirestoreError(e, OperationType.CREATE, 'trainings'));
  return { ...data, id: created.id };
}

export function findEquipment(
  equipment: Equipment[],
  query: string
): Equipment[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return equipment;
  return equipment.filter((item) =>
    [item.id, item.name, item.brand, item.model, item.series, item.location, item.status]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(needle))
  );
}

export function resolveEquipment(
  equipment: Equipment[],
  lookup: { id?: string; series?: string; name?: string; query?: string }
): Equipment | null {
  if (lookup.id) {
    const byId = equipment.find((item) => item.id === lookup.id);
    if (byId) return byId;
  }
  if (lookup.series) {
    const bySeries = equipment.find(
      (item) => item.series?.toLowerCase() === lookup.series?.toLowerCase()
    );
    if (bySeries) return bySeries;
  }
  const text = lookup.name || lookup.query;
  if (!text) return null;
  const matches = findEquipment(equipment, text);
  return matches[0] || null;
}
