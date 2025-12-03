
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, CheckCircle, FileText, Plus, Edit2, Trash2, X, Save } from 'lucide-react';
import { Promotion, Employee, ModuleProps } from '../types';

// Standard Government Ranks Mapping
const GOVERNMENT_RANKS = [
  { class: 'I/a', rank: 'Juru Muda' },
  { class: 'I/b', rank: 'Juru Muda Tingkat I' },
  { class: 'I/c', rank: 'Juru' },
  { class: 'I/d', rank: 'Juru Tingkat I' },
  { class: 'II/a', rank: 'Pengatur Muda' },
  { class: 'II/b', rank: 'Pengatur Muda Tingkat I' },
  { class: 'II/c', rank: 'Pengatur' },
  { class: 'II/d', rank: 'Pengatur Tingkat I' },
  { class: 'III/a', rank: 'Penata Muda' },
  { class: 'III/b', rank: 'Penata Muda Tingkat I' },
  { class: 'III/c', rank: 'Penata' },
  { class: 'III/d', rank: 'Penata Tingkat I' },
  { class: 'IV/a', rank: 'Pembina' },
  { class: 'IV/b', rank: 'Pembina Tingkat I' },
  { class: 'IV/c', rank: 'Pembina Utama Muda' },
  { class: 'IV/d', rank: 'Pembina Utama Madya' },
  { class: 'IV/e', rank: 'Pembina Utama' },
];

interface PromotionSystemProps extends ModuleProps {
    employees?: Employee[];
    setEmployees?: (data: Employee[]) => void;
    promotions?: Promotion[];
    setPromotions?: (data: Promotion[]) => void;
}

const PromotionSystem: React.FC<PromotionSystemProps> = ({ 
    onCreateLetter, 
    addNotification,
    employees = [], 
    setEmployees,
    promotions = [], 
    setPromotions 
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  const [formData, setFormData] = useState<Partial<Promotion>>({
      employeeId: '',
      employeeName: '',
      currentRank: '',
      targetRank: '',
      submissionDate: new Date().toISOString().split('T')[0],
      status: 'Draft',
      stage: 1
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Approved': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
      case 'Rejected': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
      case 'Review': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400';
      default: return 'bg-earth-linen text-earth-walnut dark:bg-white/10 dark:text-earth-linen';
    }
  };

  // CRUD Handlers
  const handleOpenModal = (promo?: Promotion) => {
    if (promo) {
        setIsEditing(true);
        setFormData({ ...promo });
    } else {
        setIsEditing(false);
        setFormData({
            employeeId: '',
            employeeName: '',
            currentRank: '',
            targetRank: '',
            submissionDate: new Date().toISOString().split('T')[0],
            status: 'Draft',
            stage: 1
        });
    }
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
      e.preventDefault();
      if (!setPromotions) return;

      // 1. Update Promotion State
      let updatedPromotions = [...promotions];
      const newPromoData = { ...formData };

      if (isEditing && formData.id) {
          updatedPromotions = promotions.map(p => p.id === formData.id ? { ...p, ...newPromoData } as Promotion : p);
      } else {
          const newPromo: Promotion = {
              ...newPromoData,
              id: Date.now().toString(),
          } as Promotion;
          updatedPromotions = [newPromo, ...promotions];
          
          // Notifications for new submission
          if(addNotification) {
             addNotification('Sukses', 'Usulan kenaikan pangkat berhasil diproses', 'success', newPromo.id);
             addNotification('Info', 'Monitoring Proses Kenaikan Pangkat tersedia', 'success', newPromo.id);
             addNotification('Info', 'SK Kenaikan Pangkat siap dibuat setelah disetujui', 'info', newPromo.id);
          }
      }
      setPromotions(updatedPromotions);

      // 2. AUTO-UPDATE EMPLOYEE if Approved
      if (newPromoData.status === 'Approved' && newPromoData.employeeId && newPromoData.targetRank && setEmployees) {
          const targetClass = newPromoData.targetRank;
          const targetRankInfo = GOVERNMENT_RANKS.find(r => r.class === targetClass);
          
          if (targetRankInfo) {
              const updatedEmployees = employees.map(emp => {
                  if (emp.id === newPromoData.employeeId) {
                      return {
                          ...emp,
                          class: targetClass,
                          rank: targetRankInfo.rank
                      };
                  }
                  return emp;
              });
              
              setEmployees(updatedEmployees);
          }
      }

      setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
      if (!setPromotions) return;
      if (window.confirm('Apakah Anda yakin ingin menghapus data usulan ini?')) {
          setPromotions(promotions.filter(p => p.id !== id));
      }
  };

  const handleEmployeeSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
      const empId = e.target.value;
      const emp = employees.find(e => e.id === empId);
      if (emp) {
          // Find current rank index to suggest next rank
          const currentIndex = GOVERNMENT_RANKS.findIndex(r => r.class === emp.class);
          const nextRank = currentIndex !== -1 && currentIndex < GOVERNMENT_RANKS.length - 1 
              ? GOVERNMENT_RANKS[currentIndex + 1].class 
              : '';

          setFormData({
              ...formData,
              employeeId: emp.id,
              employeeName: emp.name,
              currentRank: emp.class, // Auto-populate current rank
              targetRank: nextRank // Auto-suggest next rank
          });
      } else {
           setFormData({
              ...formData,
              employeeId: '',
              employeeName: '',
              currentRank: '',
              targetRank: ''
          });
      }
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto h-[calc(100vh-4rem)] overflow-y-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
           <h2 className="text-2xl font-bold text-earth-walnut dark:text-earth-linen">Kenaikan Pangkat</h2>
           <p className="text-earth-walnut/60 dark:text-earth-linen/60 text-sm font-medium">Monitoring usulan kenaikan pangkat struktural dan fungsional.</p>
        </div>
        <button 
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 bg-earth-tan text-earth-walnut px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-earth-tan/90 shadow-lg shadow-earth-tan/20 transition-colors"
        >
            <Plus className="w-4 h-4" /> Usulan Baru
        </button>
      </div>

      <div className="grid gap-5">
        {promotions.length === 0 ? (
            <div className="p-12 text-center border-2 border-dashed border-earth-walnut/10 rounded-3xl text-earth-walnut/40">
                Belum ada data usulan kenaikan pangkat.
            </div>
        ) : (
            promotions.map((promo, idx) => (
                <motion.div 
                    key={promo.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="bg-white dark:bg-white/5 border border-earth-walnut/10 dark:border-white/5 p-6 rounded-3xl shadow-sm hover:shadow-md transition-all"
                >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-full bg-earth-tan/10 flex items-center justify-center font-bold text-earth-tan">
                                {promo.employeeName.charAt(0)}
                            </div>
                            <div>
                                <h3 className="font-bold text-earth-walnut dark:text-earth-linen">{promo.employeeName}</h3>
                                <div className="flex items-center gap-2 text-sm text-earth-walnut/60 dark:text-earth-linen/60 font-medium">
                                    <span>{promo.currentRank}</span>
                                    <TrendingUp className="w-4 h-4 text-earth-tan" />
                                    <span className="text-earth-tan font-bold">{promo.targetRank}</span>
                                    <span className="text-xs ml-2 opacity-60">Diajukan: {new Date(promo.submissionDate).toLocaleDateString('id-ID')}</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide ${getStatusColor(promo.status)}`}>
                                {promo.status}
                            </span>
                            
                            <div className="flex items-center gap-1 ml-2 pl-2 border-l border-earth-walnut/10">
                                {promo.status === 'Approved' && (
                                    <button 
                                        onClick={() => onCreateLetter && onCreateLetter(promo.employeeId, 'SK Kenaikan Pangkat')}
                                        className="p-2 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 transition-colors"
                                        title="Buat SK Pangkat"
                                    >
                                        <FileText className="w-4 h-4" />
                                    </button>
                                )}
                                <button 
                                    onClick={() => handleOpenModal(promo)}
                                    className="p-2 rounded-lg bg-earth-tan/10 text-earth-walnut hover:bg-earth-tan hover:text-white transition-colors"
                                    title="Edit Usulan"
                                >
                                    <Edit2 className="w-4 h-4" />
                                </button>
                                <button 
                                    onClick={() => handleDelete(promo.id)}
                                    className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                                    title="Hapus Usulan"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="relative pt-6 pb-2">
                        <div className="absolute top-0 left-0 w-full h-1.5 bg-earth-linen dark:bg-white/5 rounded-full mt-8 overflow-hidden">
                            <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${(promo.stage / 4) * 100}%` }}
                                className="h-full bg-earth-tan"
                            />
                        </div>
                        <div className="flex justify-between relative z-10">
                            {['Berkas', 'Verifikasi', 'BKD', 'SK Terbit'].map((label, step) => {
                                const isCompleted = step + 1 <= promo.stage;
                                return (
                                    <div key={step} className="flex flex-col items-center gap-2">
                                        <div className={`w-7 h-7 rounded-full flex items-center justify-center border-2 transition-colors ${
                                            isCompleted 
                                                ? 'bg-earth-tan border-earth-tan text-white' 
                                                : 'bg-white dark:bg-dark-900 border-gray-200 dark:border-white/10 text-gray-300'
                                        }`}>
                                            {isCompleted && <CheckCircle className="w-4 h-4" />}
                                        </div>
                                        <span className={`text-[10px] font-bold uppercase tracking-wider ${isCompleted ? 'text-earth-tan' : 'text-earth-walnut/30 dark:text-earth-linen/30'}`}>{label}</span>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                </motion.div>
            ))
        )}
      </div>

       {/* Modal Form */}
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
              className="bg-earth-linen dark:bg-earth-granite w-full max-w-lg overflow-hidden rounded-3xl shadow-2xl flex flex-col border border-earth-walnut/10 dark:border-white/10"
            >
              <div className="p-6 border-b border-earth-walnut/10 dark:border-white/10 flex justify-between items-center bg-white dark:bg-white/5">
                <h3 className="text-xl font-bold text-earth-walnut dark:text-earth-linen flex items-center gap-2">
                  {isEditing ? <Edit2 className="w-5 h-5 text-earth-tan" /> : <Plus className="w-5 h-5 text-earth-tan" />}
                  {isEditing ? 'Edit Usulan Pangkat' : 'Usulan Pangkat Baru'}
                </h3>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition-colors">
                  <X className="w-5 h-5 text-earth-walnut dark:text-earth-linen" />
                </button>
              </div>

              <form onSubmit={handleSave} className="p-8 space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-earth-walnut/80 dark:text-earth-linen/80 mb-2">Pilih Pegawai</label>
                    <div className="relative">
                        <select 
                            required
                            value={formData.employeeId}
                            onChange={handleEmployeeSelect}
                            disabled={isEditing}
                            className="w-full px-4 py-3 rounded-xl border border-earth-walnut/10 dark:border-white/10 bg-white dark:bg-black/20 text-earth-walnut dark:text-earth-linen focus:ring-2 focus:ring-earth-tan focus:outline-none disabled:opacity-50"
                        >
                            <option value="">-- Pilih Pegawai --</option>
                            {employees.map(emp => (
                                <option key={emp.id} value={emp.id}>{emp.name} - {emp.nip}</option>
                            ))}
                        </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-earth-walnut/80 dark:text-earth-linen/80 mb-2">Golongan Saat Ini</label>
                        <input 
                            type="text" 
                            readOnly
                            value={formData.currentRank}
                            placeholder="Otomatis"
                            className="w-full px-4 py-3 rounded-xl border border-earth-walnut/10 dark:border-white/10 bg-black/5 dark:bg-white/5 text-earth-walnut dark:text-earth-linen focus:outline-none cursor-not-allowed font-medium"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-earth-walnut/80 dark:text-earth-linen/80 mb-2">Golongan Tujuan</label>
                         <select 
                            required
                            value={formData.targetRank}
                            onChange={(e) => setFormData({...formData, targetRank: e.target.value})}
                            className="w-full px-4 py-3 rounded-xl border border-earth-walnut/10 dark:border-white/10 bg-white dark:bg-black/20 text-earth-walnut dark:text-earth-linen focus:ring-2 focus:ring-earth-tan focus:outline-none"
                        >
                            <option value="">-- Pilih --</option>
                            {GOVERNMENT_RANKS.map(r => (
                                <option key={r.class} value={r.class}>{r.class} ({r.rank})</option>
                            ))}
                        </select>
                      </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-earth-walnut/80 dark:text-earth-linen/80 mb-2">Tanggal Pengajuan</label>
                    <input 
                        type="date" 
                        required
                        value={formData.submissionDate}
                        onChange={(e) => setFormData({...formData, submissionDate: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl border border-earth-walnut/10 dark:border-white/10 bg-white dark:bg-black/20 text-earth-walnut dark:text-earth-linen focus:ring-2 focus:ring-earth-tan focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-earth-walnut/80 dark:text-earth-linen/80 mb-2">Status</label>
                        <select 
                            value={formData.status}
                            onChange={(e) => setFormData({...formData, status: e.target.value as any})}
                            className="w-full px-4 py-3 rounded-xl border border-earth-walnut/10 dark:border-white/10 bg-white dark:bg-black/20 text-earth-walnut dark:text-earth-linen focus:ring-2 focus:ring-earth-tan focus:outline-none"
                        >
                            <option value="Draft">Draft</option>
                            <option value="Review">Review</option>
                            <option value="Approved">Approved</option>
                            <option value="Rejected">Rejected</option>
                        </select>
                         {formData.status === 'Approved' && (
                             <p className="text-[10px] text-green-600 mt-1">*Data pegawai akan otomatis diupdate.</p>
                         )}
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-earth-walnut/80 dark:text-earth-linen/80 mb-2">Tahapan (1-4)</label>
                        <input 
                            type="number" 
                            min="1" max="4"
                            value={formData.stage}
                            onChange={(e) => setFormData({...formData, stage: parseInt(e.target.value)})}
                            className="w-full px-4 py-3 rounded-xl border border-earth-walnut/10 dark:border-white/10 bg-white dark:bg-black/20 text-earth-walnut dark:text-earth-linen focus:ring-2 focus:ring-earth-tan focus:outline-none"
                        />
                        <p className="text-[10px] opacity-60 mt-1">1:Berkas, 2:Verif, 3:BKD, 4:SK</p>
                      </div>
                  </div>

                  <div className="pt-4 flex justify-end gap-4">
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

export default PromotionSystem;
