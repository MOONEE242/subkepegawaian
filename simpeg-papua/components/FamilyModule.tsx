
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Edit2, Save, X, Baby, Heart, FileText, Plus, Trash2, AlertCircle, CheckCircle } from 'lucide-react';
import { K4Data, ModuleProps, Child, Employee, ViewMode } from '../types';
import { calculateChildAllowance } from '../services/monitoringService';

interface FamilyModuleProps extends ModuleProps {
    familyData: K4Data[];
    setFamilyData: (data: K4Data[]) => void;
    employees: Employee[];
}

const FamilyModule: React.FC<FamilyModuleProps> = ({ onCreateLetter, addNotification, familyData, setFamilyData, employees }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAddMode, setIsAddMode] = useState(false);
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState<K4Data & { employeeName?: string, nip?: string }>({
    employeeId: '',
    statusKawin: 'Belum Kawin',
    spouseName: '',
    children: [],
    allowanceStatus: false
  });

  // Automatically calculate allowance eligibility when children change in form
  useEffect(() => {
     if (isModalOpen) {
         const currentChildren = formData.children || [];
         const updatedChildren = calculateChildAllowance(currentChildren);
         
         const currentEligibleStr = JSON.stringify(currentChildren.map(c => c.allowanceEligible));
         const newEligibleStr = JSON.stringify(updatedChildren.map(c => c.allowanceEligible));
         
         if (currentEligibleStr !== newEligibleStr) {
             setFormData(prev => ({ ...prev, children: updatedChildren }));
         }
     }
  }, [formData.children, isModalOpen]);

  const handleEdit = (record: K4Data) => {
    setIsAddMode(false);
    setSelectedRecordId(record.employeeId);
    
    // Find name for display if needed (though we store ID)
    const emp = (employees || []).find(e => e.id === record.employeeId);
    
    setFormData({ 
        ...record, 
        employeeName: emp?.name, 
        nip: emp?.nip,
        children: calculateChildAllowance(record.children || [])
    });
    setIsModalOpen(true);
  };

  const handleAddNew = () => {
      setIsAddMode(true);
      setFormData({
        employeeId: '',
        statusKawin: 'Belum Kawin',
        spouseName: '',
        children: [],
        allowanceStatus: false
      });
      setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isAddMode) {
        // Check if data already exists for this employee
        const exists = (familyData || []).find(f => f.employeeId === formData.employeeId);
        if(exists) {
            alert('Data keluarga pegawai ini sudah ada. Silakan edit data yang sudah ada.');
            return;
        }
        
        // Remove helper fields before saving
        const { employeeName, nip, ...cleanData } = formData;
        setFamilyData([...(familyData || []), cleanData]);
        
        // NOTIFICATIONS
        if(addNotification) {
            addNotification('Sukses', 'Data keluarga berhasil ditambahkan', 'success', cleanData.employeeId);
            addNotification('Info', 'SK Data Keluarga siap dibuat', 'info', cleanData.employeeId, ViewMode.LETTERS);
            addNotification('Warning', 'Perubahan data keluarga menunggu persetujuan admin', 'warning', cleanData.employeeId);
        }
    } else {
        setFamilyData((familyData || []).map(item => 
          item.employeeId === selectedRecordId 
            ? { ...formData, employeeName: undefined, nip: undefined } 
            : item
        ));
        if(addNotification) addNotification('Sukses', 'Data keluarga berhasil diperbarui', 'success', selectedRecordId || '');
    }
    setIsModalOpen(false);
  };

  const addChild = () => {
      const newChild: Child = {
          id: Date.now().toString(),
          name: '',
          birthDate: '',
          isMarried: false,
          inSchool: true,
          isDisabled: false,
          allowanceEligible: false
      };
      setFormData({ ...formData, children: [...(formData.children || []), newChild] });
  };

  const removeChild = (childId: string) => {
      setFormData({ ...formData, children: (formData.children || []).filter(c => c.id !== childId) });
  };

  const updateChild = (childId: string, field: keyof Child, value: any) => {
      setFormData({
          ...formData,
          children: (formData.children || []).map(c => c.id === childId ? { ...c, [field]: value } : c)
      });
  };

  // Helper to merge Employee Info with Family Data for display
  const combinedData = (familyData || []).map(fam => {
      const emp = (employees || []).find(e => e.id === fam.employeeId);
      return {
          ...fam,
          employeeName: emp ? emp.name : 'Unknown Employee',
          nip: emp ? emp.nip : 'Unknown NIP'
      };
  });

  const filteredData = combinedData.filter(item => 
    item.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.nip.includes(searchTerm)
  );

  return (
    <div className="p-4 md:p-8 max-w-[95vw] mx-auto h-[calc(100vh-5rem)] flex flex-col">
       <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-earth-walnut dark:text-earth-linen">Data Keluarga (K4)</h2>
          <p className="text-earth-walnut/60 dark:text-earth-linen/60 text-sm font-medium">Monitoring Tunjangan Otomatis (Max 3 Anak, Usia ≤ 21 thn).</p>
        </div>
        <button 
          onClick={handleAddNew}
          className="flex items-center gap-2 bg-earth-walnut hover:bg-earth-granite dark:bg-earth-tan dark:hover:bg-earth-tan/90 text-white dark:text-earth-walnut px-5 py-2.5 rounded-xl font-bold transition-colors shadow-lg shadow-earth-walnut/20"
        >
          <Plus className="w-4 h-4" /> Input Data Keluarga
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex gap-4 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-earth-walnut/40 dark:text-earth-linen/40 w-5 h-5" />
          <input
            type="text"
            placeholder="Cari Pegawai (Nama / NIP)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-earth-walnut/10 dark:border-white/10 bg-white dark:bg-white/5 text-earth-walnut dark:text-earth-linen focus:outline-none focus:ring-2 focus:ring-earth-tan transition-all"
          />
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 bg-white dark:bg-white/5 rounded-3xl border border-earth-walnut/10 dark:border-white/10 shadow-sm flex flex-col overflow-hidden">
        <div className="overflow-auto flex-1 w-full custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[1000px]">
            <thead className="bg-earth-linen dark:bg-black/20 sticky top-0 z-10">
              <tr>
                <th className="p-4 text-xs font-bold text-earth-walnut dark:text-earth-linen uppercase tracking-wider border-b border-earth-walnut/10 dark:border-white/10 w-16 text-center">No</th>
                <th className="p-4 text-xs font-bold text-earth-walnut dark:text-earth-linen uppercase tracking-wider border-b border-earth-walnut/10 dark:border-white/10">Nama Pegawai / NIP</th>
                <th className="p-4 text-xs font-bold text-earth-walnut dark:text-earth-linen uppercase tracking-wider border-b border-earth-walnut/10 dark:border-white/10">Status Perkawinan</th>
                <th className="p-4 text-xs font-bold text-earth-walnut dark:text-earth-linen uppercase tracking-wider border-b border-earth-walnut/10 dark:border-white/10">Nama Pasangan</th>
                <th className="p-4 text-xs font-bold text-earth-walnut dark:text-earth-linen uppercase tracking-wider border-b border-earth-walnut/10 dark:border-white/10 text-center">Jml Anak (Total)</th>
                 <th className="p-4 text-xs font-bold text-earth-walnut dark:text-earth-linen uppercase tracking-wider border-b border-earth-walnut/10 dark:border-white/10 text-center">Anak Tertanggung</th>
                <th className="p-4 text-xs font-bold text-earth-walnut dark:text-earth-linen uppercase tracking-wider border-b border-earth-walnut/10 dark:border-white/10 text-right sticky right-0 bg-earth-linen dark:bg-black/20 shadow-[-4px_0_8px_-4px_rgba(0,0,0,0.1)]">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-earth-walnut/5 dark:divide-white/5">
              {filteredData.length > 0 ? (
                filteredData.map((item, index) => {
                    const children = item.children || [];
                    const eligibleCount = children.filter(c => c.allowanceEligible).length;
                    return (
                    <tr key={index} className="hover:bg-earth-linen/30 dark:hover:bg-white/5 transition-colors group">
                    <td className="p-4 text-center text-sm text-earth-walnut/60 dark:text-earth-linen/60">{index + 1}</td>
                    <td className="p-4">
                        <div className="font-bold text-earth-walnut dark:text-earth-linen">{item.employeeName}</div>
                        <div className="text-xs text-earth-walnut/60 dark:text-earth-linen/60 font-mono mt-0.5">{item.nip}</div>
                    </td>
                    <td className="p-4 text-sm">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                        item.statusKawin === 'Kawin' 
                        ? 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400'
                        : 'bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-800 dark:text-gray-400'
                        }`}>
                        {item.statusKawin}
                        </span>
                    </td>
                    <td className="p-4 text-sm text-earth-walnut/80 dark:text-earth-linen/80">{item.spouseName || '-'}</td>
                    <td className="p-4 text-center text-sm font-bold text-earth-walnut dark:text-earth-linen">{children.length}</td>
                    <td className="p-4 text-center">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${eligibleCount > 0 ? 'text-green-600 bg-green-100 dark:bg-green-900/30' : 'text-earth-walnut/60 bg-gray-100 dark:bg-gray-800'}`}>
                            {eligibleCount} Anak
                        </span>
                    </td>
                    <td className="p-4 text-right sticky right-0 bg-white dark:bg-[#1c1c1c] group-hover:bg-earth-linen/30 dark:group-hover:bg-white/5 shadow-[-4px_0_8px_-4px_rgba(0,0,0,0.1)] transition-colors">
                        <div className="flex items-center justify-end gap-2">
                            <button 
                            onClick={() => onCreateLetter && onCreateLetter(item.employeeId, 'SK Tunjangan Keluarga (K4)')}
                            className="p-2 rounded-lg bg-earth-tan/10 text-earth-tan hover:bg-earth-tan hover:text-white transition-colors"
                            title="Buat SK K4"
                            >
                            <FileText className="w-4 h-4" />
                            </button>
                            <button 
                                onClick={() => handleEdit(item)}
                                className="p-2 rounded-lg bg-earth-tan/10 text-earth-walnut hover:bg-earth-tan hover:text-white transition-colors"
                                title="Edit Data Keluarga"
                            >
                                <Edit2 className="w-4 h-4" />
                            </button>
                        </div>
                    </td>
                    </tr>
                )})
              ) : (
                 <tr>
                  <td colSpan={7} className="p-12 text-center text-earth-walnut/50 dark:text-earth-linen/50 italic">
                    Belum ada data keluarga. Silakan input data keluarga baru.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

       {/* Edit/Add Modal */}
       <AnimatePresence>
        {isModalOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-earth-walnut/60 backdrop-blur-sm p-4 overflow-y-auto"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-earth-linen dark:bg-earth-granite w-full max-w-4xl max-h-[90vh] rounded-3xl shadow-2xl flex flex-col border border-earth-walnut/10 dark:border-white/10"
            >
              <div className="p-6 border-b border-earth-walnut/10 dark:border-white/10 flex justify-between items-center bg-white dark:bg-white/5">
                <div>
                  <h3 className="text-xl font-bold text-earth-walnut dark:text-earth-linen">{isAddMode ? 'Input Data Keluarga Baru' : 'Update Data Keluarga'}</h3>
                  {!isAddMode && <p className="text-xs text-earth-walnut/60 dark:text-earth-linen/60">{formData.employeeName}</p>}
                </div>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition-colors">
                  <X className="w-5 h-5 text-earth-walnut dark:text-earth-linen" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto custom-scrollbar p-8 space-y-6">
                  
                  {isAddMode && (
                      <div className="pb-6 border-b border-earth-walnut/10">
                        <label className="block text-sm font-bold text-earth-walnut/80 dark:text-earth-linen/80 mb-2">Pilih Pegawai</label>
                         <select 
                            required
                            value={formData.employeeId}
                            onChange={(e) => setFormData({...formData, employeeId: e.target.value})}
                            className="w-full px-4 py-3 rounded-xl border border-earth-walnut/10 dark:border-white/10 bg-white dark:bg-black/20 text-earth-walnut dark:text-earth-linen focus:ring-2 focus:ring-earth-tan focus:outline-none"
                         >
                            <option value="">-- Pilih Pegawai --</option>
                            {(employees || []).map(emp => (
                                <option key={emp.id} value={emp.id}>{emp.name} - {emp.nip}</option>
                            ))}
                         </select>
                      </div>
                  )}

                  {/* Husband/Wife Section */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6 border-b border-earth-walnut/10">
                    <div>
                        <label className="block text-sm font-bold text-earth-walnut/80 dark:text-earth-linen/80 mb-2">Status Perkawinan</label>
                        <select 
                        value={formData.statusKawin}
                        onChange={(e) => setFormData({...formData, statusKawin: e.target.value as any})}
                        className="w-full px-4 py-3 rounded-xl border border-earth-walnut/10 dark:border-white/10 bg-white dark:bg-black/20 text-earth-walnut dark:text-earth-linen focus:ring-2 focus:ring-earth-tan focus:outline-none"
                        >
                        <option value="Belum Kawin">Belum Kawin</option>
                        <option value="Kawin">Kawin</option>
                        <option value="Janda/Duda">Janda/Duda</option>
                        </select>
                    </div>

                    {formData.statusKawin === 'Kawin' && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                            <label className="block text-sm font-bold text-earth-walnut/80 dark:text-earth-linen/80 mb-2">Nama Pasangan (Suami/Istri)</label>
                            <div className="relative">
                                <Heart className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-earth-tan" />
                                <input 
                                type="text" 
                                value={formData.spouseName}
                                onChange={(e) => setFormData({...formData, spouseName: e.target.value})}
                                className="w-full pl-10 pr-4 py-3 rounded-xl border border-earth-walnut/10 dark:border-white/10 bg-white dark:bg-black/20 text-earth-walnut dark:text-earth-linen focus:ring-2 focus:ring-earth-tan focus:outline-none"
                                />
                            </div>
                        </motion.div>
                    )}
                  </div>

                  {/* Children Section */}
                  <div>
                      <div className="flex justify-between items-center mb-4">
                        <label className="block text-sm font-bold text-earth-walnut dark:text-earth-linen flex items-center gap-2">
                            <Baby className="w-4 h-4" /> Data Anak (Otomatis Filter Usia & Kuota)
                        </label>
                        <button 
                            type="button"
                            onClick={addChild}
                            className="text-xs bg-earth-tan/10 text-earth-tan hover:bg-earth-tan hover:text-white px-3 py-1.5 rounded-lg font-bold transition-colors flex items-center gap-1"
                        >
                            <Plus className="w-3 h-3" /> Tambah Anak
                        </button>
                      </div>
                      
                      {(!formData.children || formData.children.length === 0) ? (
                          <div className="p-6 text-center border-2 border-dashed border-earth-walnut/10 rounded-xl text-earth-walnut/40">
                              Belum ada data anak.
                          </div>
                      ) : (
                          <div className="space-y-3">
                              {formData.children.map((child, idx) => (
                                  <motion.div 
                                    key={child.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className={`p-4 rounded-xl border flex flex-col md:flex-row gap-4 items-start md:items-center relative ${
                                        child.allowanceEligible 
                                        ? 'bg-green-50/50 border-green-200 dark:bg-green-900/10 dark:border-green-800' 
                                        : 'bg-red-50/50 border-red-200 dark:bg-red-900/10 dark:border-red-800'
                                    }`}
                                  >
                                      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 w-full">
                                          <div>
                                              <label className="text-[10px] font-bold opacity-60">Nama Anak</label>
                                              <input 
                                                type="text" 
                                                value={child.name}
                                                onChange={(e) => updateChild(child.id, 'name', e.target.value)}
                                                className="w-full px-2 py-1.5 rounded border border-earth-walnut/10 text-sm bg-white/50"
                                                placeholder="Nama Anak"
                                              />
                                          </div>
                                          <div>
                                              <label className="text-[10px] font-bold opacity-60">Tanggal Lahir</label>
                                              <input 
                                                type="date" 
                                                value={child.birthDate}
                                                onChange={(e) => updateChild(child.id, 'birthDate', e.target.value)}
                                                className="w-full px-2 py-1.5 rounded border border-earth-walnut/10 text-sm bg-white/50"
                                              />
                                          </div>
                                          <div className="flex flex-col justify-end gap-1">
                                              <div className="flex items-center gap-2">
                                                  <input type="checkbox" checked={child.inSchool} onChange={(e) => updateChild(child.id, 'inSchool', e.target.checked)} className="rounded text-earth-tan" />
                                                  <label className="text-xs">Masih Sekolah/Kuliah</label>
                                              </div>
                                              <div className="flex items-center gap-2">
                                                  <input type="checkbox" checked={child.isMarried} onChange={(e) => updateChild(child.id, 'isMarried', e.target.checked)} className="rounded text-earth-tan" />
                                                  <label className="text-xs">Sudah Menikah</label>
                                              </div>
                                          </div>
                                          <div className="flex flex-col justify-end gap-1">
                                             <div className="flex items-center gap-2">
                                                  <input type="checkbox" checked={child.isDisabled} onChange={(e) => updateChild(child.id, 'isDisabled', e.target.checked)} className="rounded text-earth-tan" />
                                                  <label className="text-xs">Disabilitas (Seumur Hidup)</label>
                                              </div>
                                          </div>
                                      </div>

                                      {/* Status Indicator */}
                                      <div className="flex items-center gap-2 min-w-[120px] justify-end">
                                          {child.allowanceEligible ? (
                                              <span className="flex items-center gap-1 text-xs font-bold text-green-600">
                                                  <CheckCircle className="w-3 h-3" /> Ditanggung
                                              </span>
                                          ) : (
                                              <span className="flex items-center gap-1 text-xs font-bold text-red-500" title="Melebihi Usia / Kuota / Menikah">
                                                  <AlertCircle className="w-3 h-3" /> Tidak Valid
                                              </span>
                                          )}
                                          <button onClick={() => removeChild(child.id)} className="p-1.5 text-red-500 hover:bg-red-100 rounded ml-2">
                                              <Trash2 className="w-4 h-4" />
                                          </button>
                                      </div>
                                  </motion.div>
                              ))}
                          </div>
                      )}
                  </div>

                  <div className="pt-4 flex justify-end gap-4 border-t border-earth-walnut/10 mt-4">
                     <button 
                        type="button"
                        onClick={() => setIsModalOpen(false)}
                        className="px-6 py-3 rounded-xl font-bold text-earth-walnut/60 dark:text-earth-linen/60 hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                    >
                        Batal
                    </button>
                    <button 
                        type="submit"
                        className="px-8 py-3 rounded-xl bg-earth-tan hover:bg-earth-tan/90 text-earth-walnut font-bold shadow-lg shadow-earth-tan/20 transition-all transform hover:scale-105 active:scale-95 flex items-center gap-2"
                    >
                        <Save className="w-4 h-4" /> Simpan Data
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

export default FamilyModule;
