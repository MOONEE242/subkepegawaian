import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DollarSign, Save, Plus, FileText, Edit2, Trash2, X } from 'lucide-react';
import { PayrollRecord, ModuleProps, Employee, ViewMode, K4Data } from '../types';

interface PayrollModuleProps extends ModuleProps {
    payrollData: PayrollRecord[];
    setPayrollData: (data: PayrollRecord[]) => void;
    employees: Employee[];
    familyData?: K4Data[];
}

const PayrollModule: React.FC<PayrollModuleProps> = ({ onCreateLetter, addNotification, payrollData, setPayrollData, employees, familyData }) => {
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<PayrollRecord>>({
      employeeId: '',
      employeeName: '',
      nip: '',
      rank: '',
      month: 'Desember 2025',
      baseSalary: 3500000,
      allowances: 0,
      deductions: 0,
      totalNet: 0,
      status: 'Pending'
  });
  
  // Specific input states for calculation
  const [salaryComponents, setSalaryComponents] = useState({
      basic: 3500000,
      wife: 0,
      child: 0,
      job: 540000,
      tpp: 2500000
  });

  const handleOpenModal = (record?: PayrollRecord) => {
      if (record) {
          setIsEditing(true);
          setFormData({ ...record });
          // Simplified reverse engineer for demo (In real app, we store these components)
          setSalaryComponents({
              basic: record.baseSalary,
              wife: record.baseSalary * 0.1, // Approx
              child: 0, 
              job: 540000,
              tpp: 2500000
          });
      } else {
          setIsEditing(false);
          setFormData({
            employeeId: '',
            employeeName: '',
            nip: '',
            rank: '',
            month: 'Desember 2025',
            baseSalary: 3500000,
            allowances: 0,
            deductions: 0,
            totalNet: 0,
            status: 'Pending'
          });
          setSalaryComponents({
              basic: 3500000,
              wife: 0,
              child: 0,
              job: 540000,
              tpp: 2500000
          });
      }
      setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
      if(window.confirm('Apakah Anda yakin ingin menghapus data gaji ini?')) {
          setPayrollData((payrollData || []).filter(item => item.id !== id));
          if(addNotification) addNotification('Sukses', 'Data gaji berhasil dihapus', 'success');
      }
  };

  const handleEmployeeSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
      const empId = e.target.value;
      const emp = (employees || []).find(e => e.id === empId);
      
      if(emp) {
          // AUTO CALCULATE LOGIC
          const basic = 3500000; // Default Gaji Pokok for test case (usually based on Rank)
          
          let wife = 0;
          let child = 0;
          const family = (familyData || []).find(f => f.employeeId === emp.id);
          
          if (family) {
              if (family.statusKawin === 'Kawin') {
                  wife = basic * 0.10;
              }
              const eligibleChildren = (family.children || []).filter(c => c.allowanceEligible).length;
              child = basic * 0.02 * eligibleChildren;
          }

          const job = 540000; // Tunjangan Jabatan (Test Case)
          const tpp = 2500000; // TPP (Test Case)
          
          // Calculate PPh (approx 5% of Bruto)
          const bruto = basic + wife + child + job + tpp;
          const pph = bruto * 0.05;

          setSalaryComponents({ basic, wife, child, job, tpp });
          setFormData({
              ...formData,
              employeeId: emp.id,
              employeeName: emp.name,
              nip: emp.nip,
              rank: emp.class,
              baseSalary: basic,
              deductions: pph
          });
      } else {
          setFormData({ ...formData, employeeId: '', employeeName: '', nip: '', rank: '' });
      }
  };

  const calculateTotal = () => {
      const totalAllowances = salaryComponents.wife + salaryComponents.child + salaryComponents.job + salaryComponents.tpp;
      const gross = salaryComponents.basic + totalAllowances;
      const net = gross - (formData.deductions || 0);
      return { allowances: totalAllowances, total: net, gross };
  };

  const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      const { allowances, total } = calculateTotal();
      
      const recordToSave = {
          ...formData,
          baseSalary: salaryComponents.basic,
          allowances: allowances,
          totalNet: total,
      } as PayrollRecord;

      if (isEditing && formData.id) {
          setPayrollData((payrollData || []).map(item => item.id === formData.id ? recordToSave : item));
          if(addNotification) addNotification('Sukses', 'Data gaji berhasil diperbarui', 'success');
      } else {
          const newRecord = { ...recordToSave, id: Date.now().toString() };
          setPayrollData([newRecord, ...(payrollData || [])]);
          
          if(addNotification) {
              addNotification('Sukses', 'Data gaji pegawai berhasil disimpan', 'success', newRecord.id);
              addNotification('Info', 'Estimasi THP: ' + formatIDR(total), 'info', newRecord.id);
          }
      }
      setIsModalOpen(false);
  };

  const formatIDR = (num: number | undefined) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(num || 0);
  };

  const { allowances, total, gross } = calculateTotal();

  return (
    <div className="p-4 md:p-8 max-w-[95vw] mx-auto h-[calc(100vh-5rem)] flex flex-col">
       <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-earth-walnut dark:text-earth-linen">Penggajian & TPP</h2>
          <p className="text-earth-walnut/60 dark:text-earth-linen/60 text-sm font-medium">Simulasi Gaji Otomatis (Gaji Pokok + Keluarga + Jabatan + TPP).</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 bg-earth-walnut hover:bg-earth-granite dark:bg-earth-tan dark:hover:bg-earth-tan/90 text-white dark:text-earth-walnut px-5 py-2.5 rounded-xl font-bold transition-colors shadow-lg shadow-earth-walnut/20"
        >
          <Plus className="w-4 h-4" /> Input Gaji
        </button>
      </div>

      <div className="flex-1 bg-white dark:bg-white/5 rounded-3xl border border-earth-walnut/10 dark:border-white/10 shadow-sm flex flex-col overflow-hidden">
        <div className="overflow-auto flex-1 w-full custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[1000px]">
            <thead className="bg-earth-linen dark:bg-black/20 sticky top-0 z-10">
              <tr>
                <th className="p-4 text-xs font-bold text-earth-walnut dark:text-earth-linen uppercase tracking-wider border-b border-earth-walnut/10 w-12 text-center">No</th>
                <th className="p-4 text-xs font-bold text-earth-walnut dark:text-earth-linen uppercase tracking-wider border-b border-earth-walnut/10">Pegawai</th>
                <th className="p-4 text-xs font-bold text-earth-walnut dark:text-earth-linen uppercase tracking-wider border-b border-earth-walnut/10">Periode</th>
                <th className="p-4 text-xs font-bold text-earth-walnut dark:text-earth-linen uppercase tracking-wider border-b border-earth-walnut/10 text-right">Gaji Pokok</th>
                <th className="p-4 text-xs font-bold text-earth-walnut dark:text-earth-linen uppercase tracking-wider border-b border-earth-walnut/10 text-right">Tunjangan (Semua)</th>
                <th className="p-4 text-xs font-bold text-earth-walnut dark:text-earth-linen uppercase tracking-wider border-b border-earth-walnut/10 text-right">Potongan (PPh)</th>
                <th className="p-4 text-xs font-bold text-earth-walnut dark:text-earth-linen uppercase tracking-wider border-b border-earth-walnut/10 text-right">THP (Net)</th>
                <th className="p-4 text-xs font-bold text-earth-walnut dark:text-earth-linen uppercase tracking-wider border-b border-earth-walnut/10 text-center">Status</th>
                <th className="p-4 text-xs font-bold text-earth-walnut dark:text-earth-linen uppercase tracking-wider border-b border-earth-walnut/10 text-center w-32 sticky right-0 bg-earth-linen dark:bg-[#1c1c1c]">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-earth-walnut/5">
                {(payrollData || []).length > 0 ? (
                    payrollData.map((item, idx) => (
                        <tr key={item.id} className="hover:bg-earth-linen/30 dark:hover:bg-white/5 transition-colors">
                            <td className="p-4 text-center text-sm opacity-60">{idx + 1}</td>
                            <td className="p-4">
                                <div className="font-bold text-sm text-earth-walnut dark:text-earth-linen">{item.employeeName}</div>
                                <div className="text-xs opacity-60 font-mono text-earth-walnut dark:text-earth-linen">{item.nip}</div>
                            </td>
                            <td className="p-4 text-sm font-medium text-earth-walnut dark:text-earth-linen">{item.month}</td>
                            <td className="p-4 text-sm text-right font-mono text-earth-walnut dark:text-earth-linen">{formatIDR(item.baseSalary)}</td>
                            <td className="p-4 text-sm text-right font-mono text-green-600">{formatIDR(item.allowances)}</td>
                            <td className="p-4 text-sm text-right font-mono text-red-600">{formatIDR(item.deductions)}</td>
                            <td className="p-4 text-sm text-right font-bold font-mono text-earth-walnut dark:text-earth-tan">{formatIDR(item.totalNet)}</td>
                            <td className="p-4 text-center">
                                <span className={`px-2 py-1 rounded-full text-xs font-bold uppercase ${item.status === 'Paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                    {item.status}
                                </span>
                            </td>
                            <td className="p-4 text-center sticky right-0 bg-white dark:bg-[#1c1c1c]">
                                <div className="flex items-center justify-center gap-2">
                                    <button 
                                        onClick={() => onCreateLetter && onCreateLetter(item.employeeId, 'SK Kenaikan Gaji Berkala (KGB)')}
                                        className="p-1.5 rounded-lg bg-earth-tan/10 text-earth-tan hover:bg-earth-tan hover:text-white transition-colors"
                                        title="Buat SK Gaji"
                                    >
                                        <FileText className="w-4 h-4" />
                                    </button>
                                    <button 
                                        onClick={() => handleOpenModal(item)}
                                        className="p-1.5 rounded-lg bg-earth-tan/10 text-earth-walnut hover:bg-earth-tan hover:text-white transition-colors"
                                    >
                                        <Edit2 className="w-4 h-4" />
                                    </button>
                                    <button 
                                        onClick={() => handleDelete(item.id)}
                                        className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))
                ) : (
                    <tr>
                        <td colSpan={9} className="p-12 text-center opacity-50 italic">Belum ada data penggajian.</td>
                    </tr>
                )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL FORM */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-earth-walnut/60 backdrop-blur-sm p-4"
          >
            <motion.div 
                initial={{ scale: 0.95, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 20 }}
                className="bg-earth-linen dark:bg-earth-granite w-full max-w-2xl rounded-3xl shadow-2xl flex flex-col border border-earth-walnut/10 dark:border-white/10"
            >
                <div className="p-6 border-b border-earth-walnut/10 dark:border-white/10 flex justify-between items-center bg-white dark:bg-white/5">
                    <h3 className="text-xl font-bold text-earth-walnut dark:text-earth-linen flex items-center gap-2">
                        {isEditing ? <Edit2 className="w-5 h-5 text-earth-tan" /> : <Plus className="w-5 h-5 text-earth-tan" />}
                        {isEditing ? 'Edit Gaji Pegawai' : 'Input Gaji & TPP'}
                    </h3>
                    <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition-colors">
                        <X className="w-5 h-5 text-earth-walnut dark:text-earth-linen" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-4 overflow-y-auto max-h-[80vh] custom-scrollbar">
                    {!isEditing && (
                        <div>
                            <label className="block text-sm font-bold mb-2 text-earth-walnut/80 dark:text-earth-linen/80">Pilih Pegawai (Auto-Fill)</label>
                            <select 
                                required
                                value={formData.employeeId}
                                onChange={handleEmployeeSelect}
                                className="w-full px-4 py-3 rounded-xl border border-earth-walnut/10 dark:border-white/10 bg-white dark:bg-black/20 text-earth-walnut dark:text-earth-linen"
                            >
                                <option value="">-- Pilih Pegawai --</option>
                                {employees.map(emp => (
                                    <option key={emp.id} value={emp.id}>{emp.name} - {emp.nip}</option>
                                ))}
                            </select>
                        </div>
                    )}
                    
                    <div className="bg-earth-tan/10 p-4 rounded-xl grid grid-cols-2 gap-4">
                        <div className="flex flex-col">
                            <span className="text-xs font-bold opacity-60">Nama</span>
                            <span className="font-bold">{formData.employeeName || '-'}</span>
                        </div>
                         <div className="flex flex-col">
                            <span className="text-xs font-bold opacity-60">Golongan</span>
                            <span className="font-bold">{formData.rank || '-'}</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                         <div>
                            <label className="block text-sm font-bold mb-1 text-earth-walnut/80 dark:text-earth-linen/80">Gaji Pokok</label>
                            <input type="number" value={salaryComponents.basic} onChange={(e) => setSalaryComponents({...salaryComponents, basic: Number(e.target.value)})} className="w-full px-4 py-2 rounded-xl border border-earth-walnut/10 dark:border-white/10 bg-white dark:bg-black/20 text-earth-walnut dark:text-earth-linen" />
                        </div>
                         <div>
                            <label className="block text-sm font-bold mb-1 text-earth-walnut/80 dark:text-earth-linen/80">Periode</label>
                            <input type="text" value={formData.month} onChange={(e) => setFormData({...formData, month: e.target.value})} className="w-full px-4 py-2 rounded-xl border border-earth-walnut/10 dark:border-white/10 bg-white dark:bg-black/20 text-earth-walnut dark:text-earth-linen" />
                        </div>
                    </div>

                    <div className="p-4 border rounded-xl bg-gray-50 dark:bg-white/5 space-y-3">
                         <h4 className="font-bold text-sm border-b pb-2">Komponen Tunjangan</h4>
                         <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold mb-1 text-earth-walnut/60 dark:text-earth-linen/60">Istri/Suami (10%)</label>
                                <input type="number" value={salaryComponents.wife} onChange={(e) => setSalaryComponents({...salaryComponents, wife: Number(e.target.value)})} className="w-full px-3 py-1.5 rounded-lg border bg-white" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold mb-1 text-earth-walnut/60 dark:text-earth-linen/60">Anak (2%/anak, Max 2)</label>
                                <input type="number" value={salaryComponents.child} onChange={(e) => setSalaryComponents({...salaryComponents, child: Number(e.target.value)})} className="w-full px-3 py-1.5 rounded-lg border bg-white" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold mb-1 text-earth-walnut/60 dark:text-earth-linen/60">Jabatan</label>
                                <input type="number" value={salaryComponents.job} onChange={(e) => setSalaryComponents({...salaryComponents, job: Number(e.target.value)})} className="w-full px-3 py-1.5 rounded-lg border bg-white" />
                            </div>
                             <div>
                                <label className="block text-xs font-bold mb-1 text-earth-walnut/60 dark:text-earth-linen/60">TPP / Kinerja</label>
                                <input type="number" value={salaryComponents.tpp} onChange={(e) => setSalaryComponents({...salaryComponents, tpp: Number(e.target.value)})} className="w-full px-3 py-1.5 rounded-lg border bg-white" />
                            </div>
                         </div>
                    </div>

                     <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-bold mb-1 text-earth-walnut/80 dark:text-earth-linen/80">Total Bruto</label>
                             <div className="w-full px-4 py-2 rounded-xl bg-gray-100 dark:bg-white/10 font-mono text-sm">{formatIDR(gross)}</div>
                        </div>
                        <div>
                            <label className="block text-sm font-bold mb-1 text-earth-walnut/80 dark:text-earth-linen/80">Potongan PPh (5%)</label>
                            <input type="number" value={formData.deductions} onChange={(e) => setFormData({...formData, deductions: Number(e.target.value)})} className="w-full px-4 py-2 rounded-xl border border-earth-walnut/10 dark:border-white/10 bg-white dark:bg-black/20 text-red-600 font-bold" />
                        </div>
                    </div>

                    <div className="pt-4 border-t border-earth-walnut/10">
                        <div className="flex justify-between items-center mb-4 text-earth-walnut dark:text-earth-linen">
                            <span className="font-bold text-lg">Total Terima (THP)</span>
                            <span className="font-bold text-2xl text-earth-tan">{formatIDR(total)}</span>
                        </div>
                        <button 
                            type="submit"
                            className="w-full py-3 rounded-xl bg-earth-tan hover:bg-earth-tan/90 text-earth-walnut font-bold shadow-lg transition-all"
                        >
                            <Save className="w-4 h-4 inline mr-2" /> Simpan Data Gaji
                        </button>
                    </div>
                </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PayrollModule;