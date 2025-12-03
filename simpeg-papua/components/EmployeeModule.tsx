

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Plus, Edit2, Trash2, X, Save, User, Briefcase, GraduationCap, FileText, Calendar } from 'lucide-react';
import { Employee, ModuleProps, ViewMode } from '../types';

interface EmployeeModuleProps extends ModuleProps {
    employees: Employee[];
    setEmployees: (employees: Employee[]) => void;
}

const EmployeeModule: React.FC<EmployeeModuleProps> = ({ onCreateLetter, addNotification, employees, setEmployees }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterReligion, setFilterReligion] = useState('');
  const [filterClass, setFilterClass] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  // Form State
  const [formData, setFormData] = useState<Partial<Employee>>({
    name: '',
    nip: '',
    birthPlace: '',
    birthDate: '',
    gender: 'L',
    religion: 'Kristen Protestan',
    educationLevel: '',
    educationMajor: '',
    rank: '',
    class: '',
    workingPeriodYear: 0,
    workingPeriodMonth: 0,
    skOfficial: '',
    skNumber: '',
    skDate: '',
    tmtDate: '',
    position: '',
    department: '',
    status: 'PNS',
    jobType: 'General'
  });

  const handleOpenModal = (employee?: Employee) => {
    if (employee) {
      setIsEditing(true);
      setFormData({ ...employee });
    } else {
      setIsEditing(false);
      setFormData({
        name: '',
        nip: '',
        birthPlace: '',
        birthDate: '',
        gender: 'L',
        religion: 'Kristen Protestan',
        educationLevel: '',
        educationMajor: '',
        rank: '',
        class: '',
        workingPeriodYear: 0,
        workingPeriodMonth: 0,
        skOfficial: '',
        skNumber: '',
        skDate: '',
        tmtDate: '',
        position: '',
        department: 'Biro Umum & Adm. Pimpinan',
        status: 'PNS',
        jobType: 'General'
      });
    }
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Apakah anda yakin ingin menghapus data pegawai ini?')) {
      setEmployees((employees || []).filter(e => e.id !== id));
      if(addNotification) addNotification('Sukses', 'Data pegawai berhasil dihapus', 'success');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isEditing && formData.id) {
      setEmployees((employees || []).map(emp => emp.id === formData.id ? { ...emp, ...formData } as Employee : emp));
      if(addNotification) addNotification('Sukses', 'Data pegawai berhasil diperbarui', 'success');
    } else {
      const newEmployee: Employee = {
        ...formData,
        id: Date.now().toString(),
      } as Employee;
      setEmployees([...(employees || []), newEmployee]);
      if(addNotification) {
          addNotification('Sukses', 'Data pegawai baru berhasil ditambahkan', 'success', newEmployee.id);
          addNotification('Peringatan', 'Lengkapi data keluarga pegawai', 'warning', newEmployee.id, ViewMode.FAMILY);
      }
    }
    setIsModalOpen(false);
  };

  const filteredEmployees = (employees || []).filter(emp => {
    const matchesSearch = emp.name.toLowerCase().includes(searchTerm.toLowerCase()) || emp.nip.includes(searchTerm);
    const matchesReligion = filterReligion ? emp.religion === filterReligion : true;
    const matchesClass = filterClass ? emp.class === filterClass : true;
    return matchesSearch && matchesReligion && matchesClass;
  });

  // Helper to format date ID
  const formatDate = (dateStr: string | undefined) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('id-ID');
  }

  // Get unique classes for filter dropdown
  const availableClasses = Array.from(new Set((employees || []).map(e => e.class))).sort();

  return (
    <div className="p-4 md:p-8 max-w-[95vw] mx-auto h-[calc(100vh-5rem)] flex flex-col">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-earth-walnut dark:text-earth-linen">Data Pegawai</h2>
          <p className="text-earth-walnut/60 dark:text-earth-linen/60 text-sm font-medium">Kelola data lengkap kepegawaian sesuai standar BKD.</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 bg-earth-walnut hover:bg-earth-granite dark:bg-earth-tan dark:hover:bg-earth-tan/90 text-white dark:text-earth-walnut px-5 py-2.5 rounded-xl font-bold transition-colors shadow-lg shadow-earth-walnut/20"
        >
          <Plus className="w-4 h-4" /> Tambah Pegawai
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-earth-walnut/40 dark:text-earth-linen/40 w-5 h-5" />
          <input
            type="text"
            placeholder="Cari Nama atau NIP..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-earth-walnut/10 dark:border-white/10 bg-white dark:bg-white/5 text-earth-walnut dark:text-earth-linen focus:outline-none focus:ring-2 focus:ring-earth-tan transition-all"
          />
        </div>
        
        <div className="flex gap-4">
          <div className="relative min-w-[180px]">
             <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-earth-walnut/40 dark:text-earth-linen/40 w-4 h-4" />
             <select
                value={filterReligion}
                onChange={(e) => setFilterReligion(e.target.value)}
                className="w-full pl-9 pr-8 py-3 rounded-xl border border-earth-walnut/10 dark:border-white/10 bg-white dark:bg-white/5 text-earth-walnut dark:text-earth-linen focus:outline-none focus:ring-2 focus:ring-earth-tan transition-all appearance-none"
             >
                <option value="">Semua Agama</option>
                <option value="Kristen Protestan">Kristen Protestan</option>
                <option value="Katolik">Katolik</option>
                <option value="Muslim">Muslim</option>
                <option value="Hindu">Hindu</option>
                <option value="Budha">Budha</option>
                <option value="Konghucu">Konghucu</option>
             </select>
          </div>

          <div className="relative min-w-[150px]">
             <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-earth-walnut/40 dark:text-earth-linen/40 w-4 h-4" />
             <select
                value={filterClass}
                onChange={(e) => setFilterClass(e.target.value)}
                className="w-full pl-9 pr-8 py-3 rounded-xl border border-earth-walnut/10 dark:border-white/10 bg-white dark:bg-white/5 text-earth-walnut dark:text-earth-linen focus:outline-none focus:ring-2 focus:ring-earth-tan transition-all appearance-none"
             >
                <option value="">Semua Gol</option>
                {availableClasses.map(cls => (
                    <option key={cls} value={cls}>{cls}</option>
                ))}
             </select>
          </div>
          
          {(filterReligion || filterClass) && (
              <button 
                onClick={() => { setFilterReligion(''); setFilterClass(''); }}
                className="px-4 py-3 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 transition-colors flex items-center gap-2 text-sm font-medium"
              >
                  <X className="w-4 h-4" /> Reset
              </button>
          )}
        </div>
      </div>

      {/* Table Container with Horizontal Scrollbar */}
      <div className="flex-1 bg-white dark:bg-white/5 rounded-3xl border border-earth-walnut/10 dark:border-white/10 shadow-sm flex flex-col overflow-hidden">
        <div className="overflow-auto flex-1 w-full custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[2000px]">
            <thead className="bg-earth-linen dark:bg-black/20 sticky top-0 z-10">
              <tr>
                <th className="p-4 text-xs font-bold text-earth-walnut dark:text-earth-linen uppercase tracking-wider border-b border-r border-earth-walnut/10 w-12 text-center">No</th>
                <th className="p-4 text-xs font-bold text-earth-walnut dark:text-earth-linen uppercase tracking-wider border-b border-r border-earth-walnut/10 min-w-[250px]">Nama / NIP</th>
                <th className="p-4 text-xs font-bold text-earth-walnut dark:text-earth-linen uppercase tracking-wider border-b border-r border-earth-walnut/10 min-w-[180px]">Tempat / Tgl Lahir</th>
                <th className="p-4 text-xs font-bold text-earth-walnut dark:text-earth-linen uppercase tracking-wider border-b border-r border-earth-walnut/10 w-12 text-center">L/P</th>
                <th className="p-4 text-xs font-bold text-earth-walnut dark:text-earth-linen uppercase tracking-wider border-b border-r border-earth-walnut/10 min-w-[120px]">Agama</th>
                <th className="p-4 text-xs font-bold text-earth-walnut dark:text-earth-linen uppercase tracking-wider border-b border-r border-earth-walnut/10 min-w-[200px]">Pendidikan Terakhir<br/>(Jenjang / Jurusan)</th>
                <th className="p-4 text-xs font-bold text-earth-walnut dark:text-earth-linen uppercase tracking-wider border-b border-r border-earth-walnut/10 min-w-[150px]">Pangkat Terakhir</th>
                <th className="p-4 text-xs font-bold text-earth-walnut dark:text-earth-linen uppercase tracking-wider border-b border-r border-earth-walnut/10 w-20 text-center">Gol</th>
                <th className="p-4 text-xs font-bold text-earth-walnut dark:text-earth-linen uppercase tracking-wider border-b border-r border-earth-walnut/10 w-24 text-center">Masa Kerja<br/>(Thn / Bln)</th>
                <th className="p-4 text-xs font-bold text-earth-walnut dark:text-earth-linen uppercase tracking-wider border-b border-r border-earth-walnut/10 min-w-[300px]">Surat Keputusan<br/>(Pejabat / No / Tgl / TMT)</th>
                <th className="p-4 text-xs font-bold text-earth-walnut dark:text-earth-linen uppercase tracking-wider border-b border-r border-earth-walnut/10 min-w-[200px]">Jabatan Terakhir</th>
                <th className="p-4 text-xs font-bold text-earth-walnut dark:text-earth-linen uppercase tracking-wider border-b border-r border-earth-walnut/10 min-w-[100px] text-center">Status</th>
                <th className="p-4 text-xs font-bold text-earth-walnut dark:text-earth-linen uppercase tracking-wider border-b border-earth-walnut/10 w-32 text-center sticky right-0 bg-earth-linen dark:bg-[#1c1c1c] shadow-[-4px_0_8px_-4px_rgba(0,0,0,0.1)]">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-earth-walnut/5 dark:divide-white/5">
              {filteredEmployees.length > 0 ? (
                filteredEmployees.map((emp, index) => (
                  <tr key={emp.id} className="hover:bg-earth-linen/30 dark:hover:bg-white/5 transition-colors group">
                    <td className="p-4 text-center text-sm text-earth-walnut/60 dark:text-earth-linen/60 border-r border-earth-walnut/5">{index + 1}</td>
                    
                    {/* NAMA / NIP */}
                    <td className="p-4 border-r border-earth-walnut/5">
                      <div className="font-bold text-earth-walnut dark:text-earth-linen text-sm">{emp.name}</div>
                      <div className="text-xs text-earth-walnut/60 dark:text-earth-linen/60 font-mono mt-1">{emp.nip}</div>
                    </td>

                    {/* TEMPAT / TGL LAHIR */}
                    <td className="p-4 text-sm text-earth-walnut/80 dark:text-earth-linen/80 border-r border-earth-walnut/5">
                      <div>{emp.birthPlace}</div>
                      <div className="text-xs opacity-70">{formatDate(emp.birthDate)}</div>
                    </td>

                    {/* JK */}
                    <td className="p-4 text-center text-sm text-earth-walnut/80 dark:text-earth-linen/80 border-r border-earth-walnut/5">{emp.gender}</td>
                    
                    {/* AGAMA */}
                    <td className="p-4 text-sm text-earth-walnut/80 dark:text-earth-linen/80 border-r border-earth-walnut/5">{emp.religion}</td>
                    
                    {/* PENDIDIKAN */}
                    <td className="p-4 text-sm border-r border-earth-walnut/5">
                      <div className="font-bold text-earth-walnut dark:text-earth-linen">{emp.educationLevel}</div>
                      <div className="text-xs text-earth-walnut/70 dark:text-earth-linen/70">{emp.educationMajor}</div>
                    </td>

                    {/* PANGKAT */}
                    <td className="p-4 text-sm text-earth-walnut/80 dark:text-earth-linen/80 border-r border-earth-walnut/5">{emp.rank}</td>
                    
                    {/* GOL */}
                    <td className="p-4 text-center border-r border-earth-walnut/5">
                      <span className="bg-earth-tan/10 dark:bg-white/10 text-earth-walnut dark:text-earth-linen px-2 py-1 rounded text-xs font-bold">{emp.class}</span>
                    </td>

                    {/* MASA KERJA */}
                    <td className="p-4 text-center text-sm border-r border-earth-walnut/5">
                      {emp.workingPeriodYear} Thn {emp.workingPeriodMonth} Bln
                    </td>

                    {/* SURAT KEPUTUSAN (COMPLEX) */}
                    <td className="p-4 text-xs border-r border-earth-walnut/5">
                      <div className="grid grid-cols-[60px_1fr] gap-1">
                          <span className="opacity-60">Pejabat:</span>
                          <span className="font-medium truncate">{emp.skOfficial}</span>
                          <span className="opacity-60">Nomor:</span>
                          <span className="font-medium truncate">{emp.skNumber}</span>
                          <span className="opacity-60">Tgl SK:</span>
                          <span>{formatDate(emp.skDate)}</span>
                          <span className="opacity-60 font-bold text-earth-tan">TMT:</span>
                          <span className="font-bold text-earth-tan">{formatDate(emp.tmtDate)}</span>
                      </div>
                    </td>

                    {/* JABATAN */}
                    <td className="p-4 text-sm text-earth-walnut/80 dark:text-earth-linen/80 border-r border-earth-walnut/5">
                      {emp.position}
                      <div className="text-xs opacity-60 mt-1">{emp.department}</div>
                    </td>

                    {/* STATUS */}
                    <td className="p-4 text-center border-r border-earth-walnut/5">
                      <span className={`px-2 py-1 rounded text-[10px] font-bold border uppercase ${
                        emp.status === 'PNS' ? 'bg-green-100 text-green-700 border-green-200' :
                        emp.status === 'CPNS' ? 'bg-blue-100 text-blue-700 border-blue-200' :
                        'bg-yellow-100 text-yellow-700 border-yellow-200'
                      }`}>
                        {emp.status}
                      </span>
                    </td>

                    {/* AKSI */}
                    <td className="p-4 text-center sticky right-0 bg-white dark:bg-[#1c1c1c] group-hover:bg-earth-linen/30 dark:group-hover:bg-white/5 shadow-[-4px_0_8px_-4px_rgba(0,0,0,0.1)]">
                      <div className="flex items-center justify-center gap-2">
                        <button 
                          onClick={() => onCreateLetter && onCreateLetter(emp.id, 'Surat Keterangan')}
                          className="p-1.5 rounded-lg bg-earth-tan/10 text-earth-tan hover:bg-earth-tan hover:text-white transition-colors"
                          title="Buat Surat"
                        >
                          <FileText className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleOpenModal(emp)}
                          className="p-1.5 rounded-lg bg-earth-tan/10 text-earth-walnut hover:bg-earth-tan hover:text-white transition-colors"
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(emp.id)}
                          className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                          title="Hapus"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={13} className="p-12 text-center text-earth-walnut/50 dark:text-earth-linen/50 italic">
                    Belum ada data pegawai. Silakan tambah data pegawai baru.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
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
              className="bg-earth-linen dark:bg-earth-granite w-full max-w-4xl max-h-[90vh] overflow-hidden rounded-3xl shadow-2xl flex flex-col border border-earth-walnut/10 dark:border-white/10"
            >
              <div className="p-6 border-b border-earth-walnut/10 dark:border-white/10 flex justify-between items-center bg-white dark:bg-white/5">
                <h3 className="text-xl font-bold text-earth-walnut dark:text-earth-linen flex items-center gap-2">
                  {isEditing ? <Edit2 className="w-5 h-5 text-earth-tan" /> : <Plus className="w-5 h-5 text-earth-tan" />}
                  {isEditing ? 'Edit Data Pegawai' : 'Tambah Pegawai Baru'}
                </h3>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition-colors">
                  <X className="w-5 h-5 text-earth-walnut dark:text-earth-linen" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  
                  {/* --- SECTION 1: IDENTITAS --- */}
                  <div className="col-span-full">
                    <h4 className="text-xs font-bold text-earth-walnut/50 dark:text-earth-linen/50 uppercase tracking-wider mb-2 flex items-center gap-2 border-b border-earth-walnut/10 pb-2">
                      <User className="w-4 h-4" /> Identitas Pegawai
                    </h4>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold">Nama Lengkap</label>
                    <input type="text" required value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="input-field w-full px-3 py-2 rounded-lg border bg-white/50" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold">NIP</label>
                    <input type="text" required value={formData.nip} onChange={(e) => setFormData({...formData, nip: e.target.value})} className="input-field w-full px-3 py-2 rounded-lg border bg-white/50 font-mono" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold">Jenis Kelamin</label>
                    <select value={formData.gender} onChange={(e) => setFormData({...formData, gender: e.target.value as 'L' | 'P'})} className="input-field w-full px-3 py-2 rounded-lg border bg-white/50">
                      <option value="L">Laki-laki</option>
                      <option value="P">Perempuan</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold">Tempat Lahir</label>
                    <input type="text" value={formData.birthPlace} onChange={(e) => setFormData({...formData, birthPlace: e.target.value})} className="input-field w-full px-3 py-2 rounded-lg border bg-white/50" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold">Tanggal Lahir</label>
                    <input type="date" value={formData.birthDate} onChange={(e) => setFormData({...formData, birthDate: e.target.value})} className="input-field w-full px-3 py-2 rounded-lg border bg-white/50" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold">Agama</label>
                    <select value={formData.religion} onChange={(e) => setFormData({...formData, religion: e.target.value})} className="input-field w-full px-3 py-2 rounded-lg border bg-white/50">
                      <option value="Kristen Protestan">Kristen Protestan</option>
                      <option value="Muslim">Muslim</option>
                      <option value="Katolik">Katolik</option>
                      <option value="Hindu">Hindu</option>
                      <option value="Budha">Budha</option>
                      <option value="Konghucu">Konghucu</option>
                    </select>
                  </div>

                  {/* --- SECTION 2: PENDIDIKAN & JABATAN --- */}
                  <div className="col-span-full mt-4">
                    <h4 className="text-xs font-bold text-earth-walnut/50 dark:text-earth-linen/50 uppercase tracking-wider mb-2 flex items-center gap-2 border-b border-earth-walnut/10 pb-2">
                      <GraduationCap className="w-4 h-4" /> Pendidikan & Jabatan
                    </h4>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold">Jenjang Pendidikan</label>
                    <input type="text" placeholder="S1, S2, SMA" value={formData.educationLevel} onChange={(e) => setFormData({...formData, educationLevel: e.target.value})} className="input-field w-full px-3 py-2 rounded-lg border bg-white/50" />
                  </div>
                  <div className="space-y-1 lg:col-span-2">
                    <label className="text-xs font-bold">Jurusan</label>
                    <input type="text" value={formData.educationMajor} onChange={(e) => setFormData({...formData, educationMajor: e.target.value})} className="input-field w-full px-3 py-2 rounded-lg border bg-white/50" />
                  </div>

                   <div className="space-y-1">
                    <label className="text-xs font-bold">Jabatan Terakhir</label>
                    <input type="text" value={formData.position} onChange={(e) => setFormData({...formData, position: e.target.value})} className="input-field w-full px-3 py-2 rounded-lg border bg-white/50" />
                  </div>
                   <div className="space-y-1">
                    <label className="text-xs font-bold">Status Kepegawaian</label>
                    <select value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value as any})} className="input-field w-full px-3 py-2 rounded-lg border bg-white/50">
                      <option value="PNS">PNS</option>
                      <option value="CPNS">CPNS</option>
                      <option value="PPPK">PPPK</option>
                      <option value="Honorer">Honorer</option>
                    </select>
                  </div>
                   <div className="space-y-1">
                    <label className="text-xs font-bold">Tipe Jabatan (Fungsi)</label>
                    <select value={formData.jobType} onChange={(e) => setFormData({...formData, jobType: e.target.value as any})} className="input-field w-full px-3 py-2 rounded-lg border bg-white/50">
                      <option value="General">Umum / Struktural Biasa</option>
                      <option value="Teacher">Guru / Tenaga Pendidik</option>
                      <option value="Medical">Dokter / Nakes</option>
                      <option value="Structural">Pejabat Tinggi (Eselon)</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold">Unit Kerja</label>
                    <input type="text" value={formData.department} onChange={(e) => setFormData({...formData, department: e.target.value})} className="input-field w-full px-3 py-2 rounded-lg border bg-white/50" />
                  </div>

                  {/* --- SECTION 3: PANGKAT & SK --- */}
                  <div className="col-span-full mt-4">
                    <h4 className="text-xs font-bold text-earth-walnut/50 dark:text-earth-linen/50 uppercase tracking-wider mb-2 flex items-center gap-2 border-b border-earth-walnut/10 pb-2">
                      <FileText className="w-4 h-4" /> Pangkat & SK Terakhir
                    </h4>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold">Pangkat Terakhir</label>
                    <input type="text" value={formData.rank} onChange={(e) => setFormData({...formData, rank: e.target.value})} className="input-field w-full px-3 py-2 rounded-lg border bg-white/50" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold">Golongan</label>
                    <input type="text" placeholder="IV/a" value={formData.class} onChange={(e) => setFormData({...formData, class: e.target.value})} className="input-field w-full px-3 py-2 rounded-lg border bg-white/50" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                        <label className="text-xs font-bold">MK Tahun</label>
                        <input type="number" value={formData.workingPeriodYear} onChange={(e) => setFormData({...formData, workingPeriodYear: parseInt(e.target.value)})} className="input-field w-full px-3 py-2 rounded-lg border bg-white/50" />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-bold">MK Bulan</label>
                        <input type="number" value={formData.workingPeriodMonth} onChange={(e) => setFormData({...formData, workingPeriodMonth: parseInt(e.target.value)})} className="input-field w-full px-3 py-2 rounded-lg border bg-white/50" />
                    </div>
                  </div>

                  <div className="space-y-1 lg:col-span-3 grid grid-cols-1 md:grid-cols-4 gap-4 bg-earth-tan/5 p-4 rounded-xl border border-earth-tan/10">
                      <div className="space-y-1">
                        <label className="text-xs font-bold">Pejabat SK</label>
                        <input type="text" value={formData.skOfficial} onChange={(e) => setFormData({...formData, skOfficial: e.target.value})} className="input-field w-full px-3 py-2 rounded-lg border bg-white" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-bold">Nomor SK</label>
                        <input type="text" value={formData.skNumber} onChange={(e) => setFormData({...formData, skNumber: e.target.value})} className="input-field w-full px-3 py-2 rounded-lg border bg-white" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-bold">Tanggal SK</label>
                        <input type="date" value={formData.skDate} onChange={(e) => setFormData({...formData, skDate: e.target.value})} className="input-field w-full px-3 py-2 rounded-lg border bg-white" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-earth-tan">TMT (Terhitung Mulai Tanggal)</label>
                        <input type="date" value={formData.tmtDate} onChange={(e) => setFormData({...formData, tmtDate: e.target.value})} className="input-field w-full px-3 py-2 rounded-lg border bg-white ring-1 ring-earth-tan/30" />
                      </div>
                  </div>

                </div>

                <div className="pt-8 mt-8 border-t border-earth-walnut/10 dark:border-white/10 flex justify-end gap-4">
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

export default EmployeeModule;