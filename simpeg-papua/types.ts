

export enum ViewMode {
  LOGIN = 'LOGIN',
  DASHBOARD = 'DASHBOARD',
  EMPLOYEES = 'EMPLOYEES',
  FAMILY = 'FAMILY',
  PAYROLL = 'PAYROLL',
  LETTERS = 'LETTERS',
  ARCHIVES = 'ARCHIVES',
  PROMOTION = 'PROMOTION'
}

export type CreateLetterHandler = (employeeId: string, letterType: string) => void;
export type AddNotificationHandler = (title: string, message: string, type: 'success' | 'warning' | 'danger' | 'info', relatedId?: string, actionLink?: ViewMode) => void;

export interface LetterGeneratorProps {
  initialEmployeeId?: string;
  initialLetterType?: string;
  employees: Employee[];
  addNotification?: AddNotificationHandler;
}

export interface DashboardStats {
    employeeCount: number;
    archiveCount: number;
    promotionCount: number;
    pendingLetters: number;
}

export interface ModuleProps {
  onCreateLetter?: CreateLetterHandler;
  addNotification?: AddNotificationHandler;
}

export interface Employee {
  id: string;
  // Identitas Utama
  name: string;
  nip: string;
  birthPlace: string; // Tempat Lahir
  birthDate: string;  // Tanggal Lahir
  gender: 'L' | 'P';
  religion: string;   // Agama
  
  // Pendidikan
  educationLevel: string; // Jenjang (S1, S2, dll)
  educationMajor: string; // Jurusan
  
  // Pangkat & Golongan
  rank: string; // Pangkat Terakhir
  class: string; // Golongan Terakhir
  
  // Masa Kerja
  workingPeriodYear: number; // Masa Kerja Tahun
  workingPeriodMonth: number; // Masa Kerja Bulan

  // Surat Keputusan (SK)
  skOfficial: string; // Pejabat yang menandatangani
  skNumber: string;   // Nomor SK
  skDate: string;     // Tanggal SK
  tmtDate: string;    // Terhitung Mulai Tanggal
  
  // Jabatan & Unit
  position: string;   // Jabatan Terakhir
  department: string; // Unit Kerja
  status: 'PNS' | 'CPNS' | 'PPPK' | 'Honorer';
  jobType?: 'General' | 'Teacher' | 'Medical' | 'Structural'; // For Retirement Logic
}

export interface Child {
  id: string;
  name: string;
  birthDate: string;
  isMarried: boolean;
  inSchool: boolean; // Masih Sekolah/Kuliah
  isDisabled: boolean; // Cacat/Khusus
  allowanceEligible: boolean; // Calculated automatically
}

export interface K4Data {
  employeeId: string; // Link back to employee
  statusKawin: 'Kawin' | 'Belum Kawin' | 'Janda/Duda';
  spouseName: string;
  children: Child[];
  allowanceStatus: boolean; // Global toggle
}

export interface PayrollRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  nip: string;
  rank: string;
  month: string;
  baseSalary: number;
  allowances: number;
  deductions: number;
  totalNet: number;
  status: 'Paid' | 'Pending';
}

export interface ArchiveFile {
  id: string;
  employeeId: string;
  employeeName: string;
  documentType: string; // mapped to the 13 types
  label: string; // "Keterangan Pemakaian" or custom label e.g. "SK CPNS Tahun 2020"
  uploadDate: string;
  size: string;
  fileType: 'PDF';
  url?: string;
}

export interface Promotion {
  id: string;
  employeeId: string;
  employeeName: string;
  currentRank: string;
  targetRank: string;
  submissionDate: string;
  status: 'Draft' | 'Review' | 'Approved' | 'Rejected';
  stage: number; // 1-4 for progress bar
}

export interface LetterTemplate {
  id: string;
  type: string;
  recipient: string;
  content: string;
  generatedContent?: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'danger';
  date: string;
  isRead: boolean;
  relatedId?: string; // e.g. employeeId
  actionLink?: ViewMode;
}
