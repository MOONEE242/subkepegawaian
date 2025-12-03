
import { Employee, K4Data, PayrollRecord, ArchiveFile, Promotion } from '../types';

const STORAGE_KEYS = {
  EMPLOYEES: 'simpeg_employees',
  FAMILY: 'simpeg_family',
  PAYROLL: 'simpeg_payroll',
  ARCHIVES: 'simpeg_archives',
  PROMOTIONS: 'simpeg_promotions',
  USER_SESSION: 'simpeg_session'
};

// INITIAL SEED DATA = EMPTY (CLEAN SLATE FOR ADMIN)
const SEED_DATA = {
  employees: [] as Employee[],
  family: [] as K4Data[],
  payroll: [] as PayrollRecord[],
  archives: [] as ArchiveFile[],
  promotions: [] as Promotion[]
};

export const db = {
  // --- Generic Helpers ---
  save: (key: string, data: any) => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
      console.error('Error saving to local DB', e);
    }
  },

  load: <T>(key: string, fallback: T): T => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : fallback;
    } catch (e) {
      console.error('Error loading from local DB', e);
      return fallback;
    }
  },

  // --- Specific Data Managers ---
  employees: {
    getAll: () => db.load<Employee[]>(STORAGE_KEYS.EMPLOYEES, []),
    saveAll: (data: Employee[]) => db.save(STORAGE_KEYS.EMPLOYEES, data),
    seed: () => {
        if (!localStorage.getItem(STORAGE_KEYS.EMPLOYEES)) {
            db.save(STORAGE_KEYS.EMPLOYEES, SEED_DATA.employees);
            return SEED_DATA.employees;
        }
        return db.load<Employee[]>(STORAGE_KEYS.EMPLOYEES, []);
    }
  },

  family: {
    getAll: () => db.load<K4Data[]>(STORAGE_KEYS.FAMILY, []),
    saveAll: (data: K4Data[]) => db.save(STORAGE_KEYS.FAMILY, data)
  },

  payroll: {
    getAll: () => db.load<PayrollRecord[]>(STORAGE_KEYS.PAYROLL, []),
    saveAll: (data: PayrollRecord[]) => db.save(STORAGE_KEYS.PAYROLL, data)
  },

  archives: {
    getAll: () => db.load<ArchiveFile[]>(STORAGE_KEYS.ARCHIVES, []),
    saveAll: (data: ArchiveFile[]) => db.save(STORAGE_KEYS.ARCHIVES, data)
  },

  promotions: {
    getAll: () => db.load<Promotion[]>(STORAGE_KEYS.PROMOTIONS, []),
    saveAll: (data: Promotion[]) => db.save(STORAGE_KEYS.PROMOTIONS, data)
  },
  
  // --- System ---
  clearAll: () => {
    localStorage.clear();
    window.location.reload();
  }
};
