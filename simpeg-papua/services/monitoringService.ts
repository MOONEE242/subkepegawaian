
import { Employee, K4Data, Child, Notification, ViewMode, Promotion, ArchiveFile } from '../types';

/**
 * Calculates Child Allowance Eligibility
 */
export const calculateChildAllowance = (children: Child[]): Child[] => {
  let eligibleCount = 0;
  
  // Sort by age (oldest first usually gets priority in list)
  const sortedChildren = [...children].sort((a, b) => new Date(a.birthDate).getTime() - new Date(b.birthDate).getTime());

  return sortedChildren.map(child => {
    // Calculate Age
    const birthDate = new Date(child.birthDate);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }

    // Rule 1 & 2 & 3: Eligibility Basics
    let isEligibleBasic = false;

    if (child.isMarried) {
        isEligibleBasic = false;
    } else if (child.isDisabled) {
        isEligibleBasic = true;
    } else {
        isEligibleBasic = age <= 21; 
    }

    // Rule 4: Max 2 Children
    let finalEligibility = false;
    if (isEligibleBasic) {
        if (eligibleCount < 2) {
            finalEligibility = true;
            eligibleCount++;
        }
    }

    return { ...child, allowanceEligible: finalEligibility };
  });
};

/**
 * Retirement Monitoring
 */
export const checkRetirement = (emp: Employee): Notification | null => {
  if (!emp.birthDate) return null;

  const birthDate = new Date(emp.birthDate);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
  }

  let limit = 58;
  if (emp.jobType === 'Teacher' || emp.jobType === 'Medical') limit = 60;
  if (emp.jobType === 'Structural' && (emp.rank.includes('Utama'))) limit = 60;

  const yearsLeft = limit - age;

  if (yearsLeft <= 1 && yearsLeft >= 0) {
      return {
          id: `ret-${emp.id}`,
          title: 'Peringatan Pensiun',
          message: `${emp.name} akan memasuki usia pensiun (${limit} thn) dalam waktu < 1 tahun.`,
          type: 'warning',
          date: new Date().toISOString(),
          isRead: false,
          relatedId: emp.id,
          actionLink: ViewMode.EMPLOYEES
      };
  } else if (age >= limit) {
      return {
        id: `ret-over-${emp.id}`,
        title: 'Wajib Pensiun',
        message: `${emp.name} telah melewati batas usia pensiun (${limit} thn). Segera proses SK.`,
        type: 'danger',
        date: new Date().toISOString(),
        isRead: false,
        relatedId: emp.id,
        actionLink: ViewMode.LETTERS
    };
  }

  return null;
};

/**
 * Regular Promotion Check (4 Years in current rank)
 */
export const checkRegularPromotion = (emp: Employee, activePromotions: Promotion[]): Notification | null => {
    if (!emp.tmtDate) return null;
    
    // Check if already has an active promotion process
    const hasActivePromo = activePromotions.some(p => p.employeeId === emp.id && p.status !== 'Approved' && p.status !== 'Rejected');
    if (hasActivePromo) return null;

    const tmt = new Date(emp.tmtDate);
    const today = new Date();
    
    // Calculate difference in years
    let diffYears = today.getFullYear() - tmt.getFullYear();
    const m = today.getMonth() - tmt.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < tmt.getDate())) {
        diffYears--;
    }

    if (diffYears >= 4) {
        return {
            id: `promo-reg-${emp.id}`,
            title: 'Kenaikan Pangkat Reguler',
            message: `${emp.name} sudah 4 tahun dalam pangkat ${emp.class}. Waktunya usulan Kenaikan Pangkat.`,
            type: 'info',
            date: new Date().toISOString(),
            isRead: false,
            relatedId: emp.id,
            actionLink: ViewMode.PROMOTION
        };
    }
    return null;
};

/**
 * KGB (Kenaikan Gaji Berkala) Check (Every 2 Years)
 */
export const checkKGB = (emp: Employee): Notification | null => {
    if (!emp.skDate) return null; // Assuming SK Date reflects last salary adjustment/rank change

    const skDate = new Date(emp.skDate);
    const today = new Date();

    let diffYears = today.getFullYear() - skDate.getFullYear();
    const m = today.getMonth() - skDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < skDate.getDate())) {
        diffYears--;
    }

    // Check if it's been exactly 2, 4, 6... years and greater than 0
    if (diffYears > 0 && diffYears % 2 === 0) {
        return {
            id: `kgb-${emp.id}-${diffYears}`,
            title: 'Kenaikan Gaji Berkala (KGB)',
            message: `${emp.name} sudah ${diffYears} tahun sejak SK terakhir. Berhak mendapatkan KGB.`,
            type: 'success',
            date: new Date().toISOString(),
            isRead: false,
            relatedId: emp.id,
            actionLink: ViewMode.PAYROLL // Or Letters to generate SK KGB
        };
    }
    return null;
};

/**
 * Check Missing Vital Archives
 */
export const checkMissingArchives = (emp: Employee, archives: ArchiveFile[]): Notification | null => {
    const empFiles = archives.filter(a => a.employeeId === emp.id);
    
    // Simple logic: Check if any file uploaded. In real app, check for specific types (SK, KTP)
    if (empFiles.length === 0) {
        return {
            id: `arch-miss-${emp.id}`,
            title: 'Arsip Kosong',
            message: `${emp.name} belum memiliki dokumen digital (SK/KTP/Ijazah). Harap upload segera.`,
            type: 'warning',
            date: new Date().toISOString(),
            isRead: false,
            relatedId: emp.id,
            actionLink: ViewMode.ARCHIVES
        };
    }
    return null;
};

/**
 * Child Allowance Expiry Check
 */
export const checkChildAllowanceExpiry = (familyData: K4Data): Notification | null => {
    if (!familyData.children) return null;

    const expiredChildren = familyData.children.filter(c => {
        if (!c.allowanceEligible) return false; 
        if (c.isDisabled) return false; 
        
        const birthDate = new Date(c.birthDate);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age > 21;
    });

    if (expiredChildren.length > 0) {
        return {
            id: `child-exp-${familyData.employeeId}`,
            title: 'Tunjangan Anak Expired',
            message: `Ada ${expiredChildren.length} anak pegawai yang > 21 tahun tapi masih ditanggung. Cek K4.`,
            type: 'warning',
            date: new Date().toISOString(),
            isRead: false,
            relatedId: familyData.employeeId,
            actionLink: ViewMode.FAMILY
        };
    }
    return null;
};

/**
 * Generates all system notifications based on current data
 */
export const generateSystemNotifications = (
    employees: Employee[], 
    familyData: K4Data[], 
    promotions: Promotion[],
    archives: ArchiveFile[]
): Notification[] => {
    const notifs: Notification[] = [];

    employees.forEach(emp => {
        const ret = checkRetirement(emp);
        if (ret) notifs.push(ret);

        const promo = checkRegularPromotion(emp, promotions);
        if (promo) notifs.push(promo);

        const kgb = checkKGB(emp);
        if (kgb) notifs.push(kgb);

        const arch = checkMissingArchives(emp, archives);
        if (arch) notifs.push(arch);
    });

    familyData.forEach(fam => {
        const childExp = checkChildAllowanceExpiry(fam);
        if (childExp) notifs.push(childExp);
    });

    return notifs;
};
