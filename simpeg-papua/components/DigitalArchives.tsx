import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Archive, File, Download, Search, Plus, Trash2, Edit2, X, Upload, User, Filter, FileText, Save } from 'lucide-react';
import { ArchiveFile, Employee, ModuleProps } from '../types';

// Defined Document Types based on user request
const DOCUMENT_TYPES = [
  { id: 1, name: 'SK Pengangkatan CPNS', desc: 'Untuk pegawai baru (Calon PNS)' },
  { id: 2, name: 'SK Pengangkatan PNS', desc: 'Pengangkatan resmi setelah lulus Prajabatan' },
  { id: 3, name: 'SK Kenaikan Pangkat', desc: 'Rutin atau prestasi' },
  { id: 4, name: 'SK Mutasi / Pindah Unit', desc: 'Untuk pegawai yang dipindah antar unit kerja' },
  { id: 5, name: 'SK Penugasan Khusus', desc: 'Penugasan proyek atau tugas luar kota' },
  { id: 6, name: 'SK Pemberhentian Sementara', desc: 'Untuk cuti panjang, sakit, atau tugas luar' },
  { id: 7, name: 'SK Pensiun / Pemberhentian PNS', desc: 'Pegawai yang pensiun atau diberhentikan' },
  { id: 8, name: 'Ijazah / Transkrip', desc: 'Bukti pendidikan terakhir' },
  { id: 9, name: 'KTP / KK', desc: 'Identitas resmi pegawai' },
  { id: 10, name: 'NPWP', desc: 'Administrasi pajak pribadi' },
  { id: 11, name: 'Pas Foto', desc: 'Untuk administrasi kepegawaian' },
  { id: 12, name: 'SKCK', desc: 'Untuk administrasi keamanan dan kelengkapan berkas' },
  { id: 13, name: 'Dokumen Tunjangan', desc: 'Bukti hak tunjangan keluarga / fungsional' },
];

interface DigitalArchivesProps extends ModuleProps {
    archives: ArchiveFile[];
    setArchives: (files: ArchiveFile[]) => void;
    employees: Employee[];
}

const DigitalArchives: React.FC<DigitalArchivesProps> = ({ archives, setArchives, employees, addNotification }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState('');
  
  // Modal States
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingFile, setEditingFile] = useState<ArchiveFile | null>(null);

  // Upload Form State
  const [uploadForm, setUploadForm] = useState({
    employeeId: '',
    documentType: '',
    label: '',
    file: null as File | null
  });

  // Filter Logic
  const filteredArchives = (archives || []).filter(file => {
    const matchesSearch = file.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          file.label.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedTypeFilter ? file.documentType === selectedTypeFilter : true;
    return matchesSearch && matchesType;
  });

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadForm.employeeId || !uploadForm.documentType || !uploadForm.label) return;

    // VALIDATION: Check file size (Mocking the check since we might not have a real file object in this prototype, 
    // but assuming uploadForm.file is populated via input type='file')
    if (uploadForm.file && uploadForm.file.size > 5 * 1024 * 1024) {
        alert("Gagal Upload: Ukuran file melebihi 5MB.");
        return;
    }

    const emp = (employees || []).find(e => e.id === uploadForm.employeeId);
    
    const newFile: ArchiveFile = {
        id: Date.now().toString(),
        employeeId: uploadForm.employeeId,
        employeeName: emp ? emp.name : 'Unknown',
        documentType: uploadForm.documentType,
        label: uploadForm.label,
        uploadDate: new Date().toISOString().split('T')[0],
        size: uploadForm.file ? `${(uploadForm.file.size / 1024 / 1024).toFixed(2)} MB` : '1.5 MB',
        fileType: 'PDF'
    };

    setArchives([newFile, ...(archives || [])]);
    setIsUploadModalOpen(false);
    
    if(addNotification) {
        addNotification('Sukses', 'Berkas berhasil diunggah', 'success', newFile.id);
        addNotification('Info', 'Arsip tersimpan dalam folder pegawai', 'success', newFile.id);
    }

    // Reset form
    setUploadForm({ employeeId: '', documentType: '', label: '', file: null });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFile) return;

    setArchives((archives || []).map(a => a.id === editingFile.id ? editingFile : a));
    setIsEditModalOpen(false);
    setEditingFile(null);
    
    if(addNotification) addNotification('Sukses', 'Label berkas berhasil diperbarui', 'success');
  };

  const handleDelete = (id: string) => {
    if(window.confirm('Apakah anda yakin ingin menghapus berkas ini?')) {
        setArchives((archives || []).filter(a => a.id !== id));
        if(addNotification) addNotification('Sukses', 'Berkas berhasil dihapus', 'success');
    }
  };

  const handleDownload = (file: ArchiveFile) => {
    // Mock download
    alert(`Mengunduh file: ${file.label}.pdf`);
  };

  return (
    <div className="p-4 md:p-8 max-w-[95vw] mx-auto h-[calc(100vh-5rem)] flex flex-col">
       <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-earth-walnut dark:text-earth-linen">Arsip Digital Pegawai</h2>
          <p className="text-earth-walnut/60 dark:text-earth-linen/60 text-sm font-medium">Manajemen Dokumen & SK Kepegawaian (PDF).</p>
        </div>
        <button 
            onClick={() => setIsUploadModalOpen(true)}
            className="flex items-center gap-2 bg-earth-tan hover:bg-earth-tan/90 text-earth-walnut px-5 py-2.5 rounded-xl font-bold transition-colors shadow-lg shadow-earth-tan/20"
        >
            <Upload className="w-4 h-4" /> Upload Berkas
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-earth-walnut/40 dark:text-earth-linen/40 w-5 h-5" />
          <input
            type="text"
            placeholder="Cari Nama Pegawai atau Label Berkas..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-earth-walnut/10 dark:border-white/10 bg-white dark:bg-white/5 text-earth-walnut dark:text-earth-linen focus:outline-none focus:ring-2 focus:ring-earth-tan transition-all"
          />
        </div>
        
        <div className="relative min-w-[250px]">
             <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-earth-walnut/40 dark:text-earth-linen/40 w-4 h-4" />
             <select
                value={selectedTypeFilter}
                onChange={(e) => setSelectedTypeFilter(e.target.value)}
                className="w-full pl-9 pr-8 py-3 rounded-xl border border-earth-walnut/10 dark:border-white/10 bg-white dark:bg-white/5 text-earth-walnut dark:text-earth-linen focus:outline-none focus:ring-2 focus:ring-earth-tan transition-all appearance-none"
             >
                <option value="">Semua Jenis Berkas</option>
                {DOCUMENT_TYPES.map(type => (
                    <option key={type.id} value={type.name}>{type.name}</option>
                ))}
             </select>
        </div>
      </div>

      {/* Table Container */}
      <div className="flex-1 bg-white dark:bg-white/5 rounded-3xl border border-earth-walnut/10 dark:border-white/10 shadow-sm flex flex-col overflow-hidden">
        <div className="overflow-auto flex-1 w-full custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[1000px]">
            <thead className="bg-earth-linen dark:bg-black/20 sticky top-0 z-10">
              <tr>
                <th className="p-4 text-xs font-bold text-earth-walnut dark:text-earth-linen uppercase tracking-wider border-b border-earth-walnut/10 dark:border-white/10 w-12 text-center">No</th>
                <th className="p-4 text-xs font-bold text-earth-walnut dark:text-earth-linen uppercase tracking-wider border-b border-earth-walnut/10 dark:border-white/10 min-w-[200px]">Pemilik Berkas</th>
                <th className="p-4 text-xs font-bold text-earth-walnut dark:text-earth-linen uppercase tracking-wider border-b border-earth-walnut/10 dark:border-white/10">Jenis Berkas / SK</th>
                <th className="p-4 text-xs font-bold text-earth-walnut dark:text-earth-linen uppercase tracking-wider border-b border-earth-walnut/10 dark:border-white/10">Label / Keterangan</th>
                <th className="p-4 text-xs font-bold text-earth-walnut dark:text-earth-linen uppercase tracking-wider border-b border-earth-walnut/10 dark:border-white/10 w-24">Tanggal</th>
                <th className="p-4 text-xs font-bold text-earth-walnut dark:text-earth-linen uppercase tracking-wider border-b border-earth-walnut/10 dark:border-white/10 w-24">Ukuran</th>
                <th className="p-4 text-xs font-bold text-earth-walnut dark:text-earth-linen uppercase tracking-wider border-b border-earth-walnut/10 dark:border-white/10 w-32 text-center sticky right-0 bg-earth-linen dark:bg-black/20 shadow-[-4px_0_8px_-4px_rgba(0,0,0,0.1)]">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-earth-walnut/5 dark:divide-white/5">
              {filteredArchives.length > 0 ? (
                filteredArchives.map((file, index) => (
                  <tr key={file.id} className="hover:bg-earth-linen/30 dark:hover:bg-white/5 transition-colors group">
                    <td className="p-4 text-center text-sm text-earth-walnut/60 dark:text-earth-linen/60">{index + 1}</td>
                    
                    <td className="p-4">
                      <div className="font-bold text-earth-walnut dark:text-earth-linen text-sm">{file.employeeName}</div>
                    </td>

                    <td className="p-4 text-sm text-earth-walnut/80 dark:text-earth-linen/80">
                        <span className="flex items-center gap-2 px-2 py-1 rounded bg-earth-walnut/5 dark:bg-white/5 w-fit">
                            <FileText className="w-3 h-3 text-earth-tan" />
                            {file.documentType}
                        </span>
                    </td>

                    <td className="p-4 text-sm font-medium text-earth-walnut dark:text-earth-linen">
                        {file.label}
                    </td>
                    
                    <td className="p-4 text-sm text-earth-walnut/60 dark:text-earth-linen/60 whitespace-nowrap">
                        {new Date(file.uploadDate).toLocaleDateString('id-ID')}
                    </td>
                    
                    <td className="p-4 text-sm text-earth-walnut/60 dark:text-earth-linen/60">
                        {file.size}
                    </td>

                    <td className="p-4 text-center sticky right-0 bg-white dark:bg-[#1c1c1c] group-hover:bg-earth-linen/30 dark:group-hover:bg-white/5 shadow-[-4px_0_8px_-4px_rgba(0,0,0,0.1)] transition-colors">
                      <div className="flex items-center justify-center gap-2">
                         <button 
                          onClick={() => handleDownload(file)}
                          className="p-1.5 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 transition-colors"
                          title="Download PDF"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => { setEditingFile(file); setIsEditModalOpen(true); }}
                          className="p-1.5 rounded-lg bg-earth-tan/10 text-earth-walnut hover:bg-earth-tan hover:text-white transition-colors"
                          title="Edit Label"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(file.id)}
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
                  <td colSpan={7} className="p-12 text-center text-earth-walnut/50 dark:text-earth-linen/50 italic">
                    Belum ada arsip digital. Gunakan tombol Upload untuk menambah berkas.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

       {/* Upload Modal */}
       <AnimatePresence>
        {isUploadModalOpen && (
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
              className="bg-earth-linen dark:bg-earth-granite w-full max-w-lg rounded-3xl shadow-2xl flex flex-col border border-earth-walnut/10 dark:border-white/10"
            >
              <div className="p-6 border-b border-earth-walnut/10 dark:border-white/10 flex justify-between items-center bg-white dark:bg-white/5">
                <h3 className="text-xl font-bold text-earth-walnut dark:text-earth-linen flex items-center gap-2">
                  <Upload className="w-5 h-5 text-earth-tan" /> Upload Berkas
                </h3>
                <button onClick={() => setIsUploadModalOpen(false)} className="p-2 hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition-colors">
                  <X className="w-5 h-5 text-earth-walnut dark:text-earth-linen" />
                </button>
              </div>

              <form onSubmit={handleUploadSubmit} className="p-8 space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-earth-walnut/80 dark:text-earth-linen/80 mb-2">Pilih Pegawai</label>
                    <div className="relative">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 opacity-50" />
                        <select 
                            required
                            value={uploadForm.employeeId}
                            onChange={(e) => setUploadForm({...uploadForm, employeeId: e.target.value})}
                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-earth-walnut/10 dark:border-white/10 bg-white dark:bg-black/20 text-earth-walnut dark:text-earth-linen focus:ring-2 focus:ring-earth-tan focus:outline-none"
                        >
                            <option value="">-- Pilih Pegawai --</option>
                            {employees.map(emp => (
                                <option key={emp.id} value={emp.id}>{emp.name} - {emp.nip}</option>
                            ))}
                        </select>
                    </div>
                  </div>

                   <div>
                    <label className="block text-sm font-bold text-earth-walnut/80 dark:text-earth-linen/80 mb-2">Jenis Dokumen</label>
                    <select 
                        required
                        value={uploadForm.documentType}
                        onChange={(e) => setUploadForm({...uploadForm, documentType: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl border border-earth-walnut/10 dark:border-white/10 bg-white dark:bg-black/20 text-earth-walnut dark:text-earth-linen focus:ring-2 focus:ring-earth-tan focus:outline-none"
                    >
                        <option value="">-- Pilih Jenis --</option>
                        {DOCUMENT_TYPES.map(type => (
                            <option key={type.id} value={type.name}>{type.name}</option>
                        ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-earth-walnut/80 dark:text-earth-linen/80 mb-2">Label / Keterangan</label>
                    <input 
                        type="text" 
                        required
                        placeholder="Contoh: SK Pangkat 2025"
                        value={uploadForm.label}
                        onChange={(e) => setUploadForm({...uploadForm, label: e.target.value})}
                        className="w-full px-4 py-3 rounded-xl border border-earth-walnut/10 dark:border-white/10 bg-white dark:bg-black/20 text-earth-walnut dark:text-earth-linen focus:ring-2 focus:ring-earth-tan focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-earth-walnut/80 dark:text-earth-linen/80 mb-2">File (PDF, Max 5MB)</label>
                    <div className="border-2 border-dashed border-earth-walnut/20 dark:border-white/20 rounded-xl p-6 text-center hover:bg-earth-linen/50 transition-colors">
                        <input 
                            type="file" 
                            accept=".pdf"
                            required
                            onChange={(e) => setUploadForm({...uploadForm, file: e.target.files ? e.target.files[0] : null})}
                            className="w-full"
                        />
                    </div>
                  </div>

                  <div className="pt-4 flex justify-end gap-4">
                     <button 
                        type="button"
                        onClick={() => setIsUploadModalOpen(false)}
                        className="px-6 py-3 rounded-xl font-bold text-earth-walnut/60 dark:text-earth-linen/60 hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
                    >
                        Batal
                    </button>
                    <button 
                        type="submit"
                        className="px-8 py-3 rounded-xl bg-earth-tan hover:bg-earth-tan/90 text-earth-walnut font-bold shadow-lg shadow-earth-tan/20 transition-all transform hover:scale-105 active:scale-95 flex items-center gap-2"
                    >
                        <Upload className="w-4 h-4" /> Upload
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

export default DigitalArchives;