export type UserRole = 'admin' | 'tech' | 'auditor';

export interface AppUser {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  photoURL?: string;
}

export interface Equipment {
  id: string;
  name: string;
  brand: string;
  model: string;
  series: string;
  location: string;
  acquisitionDate: string;
  status: 'operational' | 'maintenance' | 'out_of_service';
  technicalManualUrl?: string;
  equipmentType: string;
  checklistTemplateId?: string;
  lastMaintenanceDate?: string;
  nextMaintenanceDate?: string;
  created_at?: any;
}

export interface MaintenanceSchedule {
  id: string;
  equipmentId: string;
  equipmentName?: string;
  scheduledDate: string;
  type: 'preventive' | 'corrective' | 'calibration';
  status: 'pending' | 'completed' | 'overdue' | 'cancelled';
  assignedTechId?: string;
}

export interface MaintenanceRecord {
  id: string;
  equipmentId: string;
  scheduleId?: string;
  techId: string;
  techName: string;
  date: string;
  checklistResults: ChecklistResult[];
  notes: string;
  signatureUrl?: string;
  pdfUrl?: string;
}

export interface ChecklistResult {
  step: string;
  status: 'pass' | 'fail' | 'na';
  comment?: string;
}

export interface ChecklistTemplate {
  id: string;
  name: string;
  equipmentType: string;
  steps: string[];
}

export interface Training {
  id: string;
  title: string;
  description: string;
  date: string;
  trainer: string;
  attendees: string[];
  attachmentUrl?: string;
}
