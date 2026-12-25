import {
  ChecklistResult,
  Equipment,
  MaintenanceRecord,
  MaintenanceSchedule,
  Training,
} from '../types';

const STORAGE_KEY = 'sigeb-demo-v1';

export interface DemoDatabase {
  equipment: Equipment[];
  schedules: MaintenanceSchedule[];
  records: MaintenanceRecord[];
  trainings: Training[];
}

function daysFromNow(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString();
}

function seedDatabase(): DemoDatabase {
  const equipment: Equipment[] = [
    {
      id: 'eq-monitor-uci-01',
      name: 'Monitor de signos vitales',
      brand: 'Mindray',
      model: 'uMEC 12',
      series: 'MD-UCI-001',
      location: 'UCI Adultos',
      acquisitionDate: '2023-04-12',
      status: 'operational',
      equipmentType: 'Biomédico',
      lastMaintenanceDate: daysFromNow(-40),
      nextMaintenanceDate: daysFromNow(20),
    },
    {
      id: 'eq-bomba-uci-02',
      name: 'Bomba de infusión',
      brand: 'B. Braun',
      model: 'Infusomat Space',
      series: 'BB-UCI-014',
      location: 'UCI Adultos',
      acquisitionDate: '2022-11-03',
      status: 'maintenance',
      equipmentType: 'Biomédico',
      lastMaintenanceDate: daysFromNow(-190),
      nextMaintenanceDate: daysFromNow(-8),
    },
    {
      id: 'eq-desfibrilador-urg',
      name: 'Desfibrilador',
      brand: 'Zoll',
      model: 'R Series',
      series: 'ZL-URG-003',
      location: 'Urgencias',
      acquisitionDate: '2021-08-19',
      status: 'operational',
      equipmentType: 'Biomédico',
      lastMaintenanceDate: daysFromNow(-70),
      nextMaintenanceDate: daysFromNow(12),
    },
    {
      id: 'eq-ventilador-uci',
      name: 'Ventilador mecánico',
      brand: 'Hamilton',
      model: 'C1',
      series: 'HM-UCI-008',
      location: 'UCI Adultos',
      acquisitionDate: '2024-01-22',
      status: 'operational',
      equipmentType: 'Biomédico',
      lastMaintenanceDate: daysFromNow(-25),
      nextMaintenanceDate: daysFromNow(65),
    },
    {
      id: 'eq-electro-cx',
      name: 'Electrobisturí',
      brand: 'Erbe',
      model: 'VIO 300 D',
      series: 'EB-CX-021',
      location: 'Cirugía',
      acquisitionDate: '2020-06-10',
      status: 'out_of_service',
      equipmentType: 'Biomédico',
      lastMaintenanceDate: daysFromNow(-120),
      nextMaintenanceDate: daysFromNow(-15),
    },
    {
      id: 'eq-incubadora-neo',
      name: 'Incubadora neonatal',
      brand: 'Dräger',
      model: 'Caleo',
      series: 'DR-NEO-005',
      location: 'Neonatos',
      acquisitionDate: '2023-09-01',
      status: 'operational',
      equipmentType: 'Biomédico',
      lastMaintenanceDate: daysFromNow(-55),
      nextMaintenanceDate: daysFromNow(35),
    },
  ];

  const schedules: MaintenanceSchedule[] = [
    {
      id: 'sch-bomba-overdue',
      equipmentId: 'eq-bomba-uci-02',
      equipmentName: 'Bomba de infusión',
      scheduledDate: daysFromNow(-8),
      type: 'preventive',
      status: 'overdue',
      assignedTechId: 'demo-tech',
    },
    {
      id: 'sch-electro-overdue',
      equipmentId: 'eq-electro-cx',
      equipmentName: 'Electrobisturí',
      scheduledDate: daysFromNow(-15),
      type: 'corrective',
      status: 'overdue',
      assignedTechId: 'demo-tech',
    },
    {
      id: 'sch-desfibrilador',
      equipmentId: 'eq-desfibrilador-urg',
      equipmentName: 'Desfibrilador',
      scheduledDate: daysFromNow(3),
      type: 'calibration',
      status: 'pending',
      assignedTechId: 'demo-tech',
    },
    {
      id: 'sch-monitor',
      equipmentId: 'eq-monitor-uci-01',
      equipmentName: 'Monitor de signos vitales',
      scheduledDate: daysFromNow(10),
      type: 'preventive',
      status: 'pending',
      assignedTechId: 'demo-tech',
    },
    {
      id: 'sch-ventilador-done',
      equipmentId: 'eq-ventilador-uci',
      equipmentName: 'Ventilador mecánico',
      scheduledDate: daysFromNow(-25),
      type: 'preventive',
      status: 'completed',
      assignedTechId: 'demo-tech',
    },
  ];

  const records: MaintenanceRecord[] = [
    {
      id: 'rec-ventilador-1',
      equipmentId: 'eq-ventilador-uci',
      scheduleId: 'sch-ventilador-done',
      techId: 'demo-tech',
      techName: 'Técnico Demo',
      date: daysFromNow(-25),
      notes: 'Mantenimiento preventivo completo. Equipo operativo.',
      checklistResults: [
        { step: 'Inspección externa', status: 'pass' },
        { step: 'Prueba de alarmas', status: 'pass' },
      ],
    },
  ];

  const trainings: Training[] = [
    {
      id: 'tr-ventilacion',
      title: 'Uso seguro de ventilación mecánica',
      description: 'Capacitación para personal de UCI sobre alarmas, circuitos y chequeo diario.',
      date: daysFromNow(-12),
      trainer: 'Ing. Biomédica',
      attendees: ['Ana Ruiz', 'Carlos Méndez', 'Laura Gómez'],
    },
    {
      id: 'tr-desfibrilador',
      title: 'Manejo de desfibrilador en urgencias',
      description: 'Práctica de encendido, palas, parches y verificación de batería.',
      date: daysFromNow(6),
      trainer: 'Coordinación Biomédica',
      attendees: ['Equipo de Urgencias'],
    },
  ];

  return { equipment, schedules, records, trainings };
}

function readDb(): DemoDatabase {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = seedDatabase();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    return JSON.parse(raw) as DemoDatabase;
  } catch {
    const seeded = seedDatabase();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  }
}

function writeDb(db: DemoDatabase) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function uid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

export function resetDemoDatabase() {
  const seeded = seedDatabase();
  writeDb(seeded);
  return seeded;
}

export const demoStore = {
  listEquipment(): Equipment[] {
    return readDb().equipment;
  },
  getEquipment(id: string): Equipment | null {
    return readDb().equipment.find((item) => item.id === id) || null;
  },
  createEquipment(data: Omit<Equipment, 'id'>): Equipment {
    const db = readDb();
    const created: Equipment = { ...data, id: uid('eq') };
    db.equipment.unshift(created);
    writeDb(db);
    return created;
  },
  updateEquipment(id: string, patch: Partial<Equipment>): Equipment | null {
    const db = readDb();
    const index = db.equipment.findIndex((item) => item.id === id);
    if (index < 0) return null;
    db.equipment[index] = { ...db.equipment[index], ...patch, id };
    writeDb(db);
    return db.equipment[index];
  },
  listSchedules(): MaintenanceSchedule[] {
    return readDb().schedules;
  },
  getSchedule(id: string): MaintenanceSchedule | null {
    return readDb().schedules.find((item) => item.id === id) || null;
  },
  createSchedule(data: Omit<MaintenanceSchedule, 'id'>): MaintenanceSchedule {
    const db = readDb();
    const created: MaintenanceSchedule = { ...data, id: uid('sch') };
    db.schedules.unshift(created);
    writeDb(db);
    return created;
  },
  updateSchedule(id: string, patch: Partial<MaintenanceSchedule>): MaintenanceSchedule | null {
    const db = readDb();
    const index = db.schedules.findIndex((item) => item.id === id);
    if (index < 0) return null;
    db.schedules[index] = { ...db.schedules[index], ...patch, id };
    writeDb(db);
    return db.schedules[index];
  },
  listRecords(equipmentId: string): MaintenanceRecord[] {
    return readDb().records.filter((item) => item.equipmentId === equipmentId);
  },
  createRecord(data: Omit<MaintenanceRecord, 'id'>): MaintenanceRecord {
    const db = readDb();
    const created: MaintenanceRecord = { ...data, id: uid('rec') };
    db.records.unshift(created);
    writeDb(db);
    return created;
  },
  listTrainings(): Training[] {
    return readDb().trainings;
  },
  createTraining(data: Omit<Training, 'id'>): Training {
    const db = readDb();
    const created: Training = { ...data, id: uid('tr') };
    db.trainings.unshift(created);
    writeDb(db);
    return created;
  },
};

export type { ChecklistResult };
