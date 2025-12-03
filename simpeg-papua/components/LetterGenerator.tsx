
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Send, Loader2, Download, Printer, User, Info, X, Table, PenTool, ChevronDown, ChevronUp, History, Trash2, Edit } from 'lucide-react';
import { generateLetterDraft } from '../services/geminiService';
import { Employee, LetterGeneratorProps, LetterTemplate } from '../types';

const LETTER_TYPES = [
  { id: 1, name: 'SK Pengangkatan CPNS', desc: 'Untuk pegawai baru (Calon PNS)' },
  { id: 2, name: 'SK Pengangkatan PNS', desc: 'Diterbitkan setelah pegawai lulus Prajab' },
  { id: 3, name: 'SK Kenaikan Pangkat', desc: 'Kenaikan golongan secara reguler maupun prestasi' },
  { id: 4, name: 'SK Kenaikan Gaji Berkala (KGB)', desc: 'Penyesuaian gaji sesuai masa kerja' },
  { id: 5, name: 'SK Mutasi / Pemindahan', desc: 'Perpindahan pegawai antar bagian atau dinas' },
  { id: 6, name: 'SK Penugasan Jabatan', desc: 'Penugasan sementara / Plh / Plt' },
  { id: 7, name: 'SK Pelantikan Jabatan', desc: 'Penetapan jabatan struktural definitif' },
  { id: 8, name: 'SK Cuti Pegawai', desc: 'Cuti Tahunan, Melahirkan, Sakit, Menikah' },
  { id: 9, name: 'Surat Tugas', desc: 'Penugasan pekerjaan atau perjalanan dinas' },
  { id: 10, name: 'SPPD', desc: 'Dasar pelaksanaan dinas luar daerah' },
  { id: 11, name: 'SK Tunjangan Keluarga (K4)', desc: 'Penambahan tanggungan (menikah / anak)' },
  { id: 12, name: 'SK Pemberhentian', desc: 'Pensiun, meninggal, atau pelanggaran' },
  { id: 99, name: 'Draft AI (Custom)', desc: 'Generate isi surat otomatis dengan AI' },
];

const LetterGenerator: React.FC<LetterGeneratorProps> = ({ initialEmployeeId, initialLetterType, employees, addNotification }) => {
  const [selectedType, setSelectedType] = useState(LETTER_TYPES[0].name);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [letterNumber, setLetterNumber] = useState('800/111/2025');
  const [letterDate, setLetterDate] = useState(new Date().toISOString().split('T')[0]);
  const [customContext, setCustomContext] = useState('');
  
  // Paraph Configuration State (Role Labels Only)
  const [paraphConfig, setParaphConfig] = useState({
    role1: 'Kabag Administrasi', // Atas
    role2: 'Kasubag Kepegawaian', // Tengah
    role3: 'Pelaksana' // Bawah
  });
  const [isParaphOpen, setIsParaphOpen] = useState(true);

  const [generatedContent, setGeneratedContent] = useState('');
  const [loading, setLoading] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);

  // Handle Initial Data from other modules
  useEffect(() => {
    if (initialLetterType) {
      const match = LETTER_TYPES.find(t => t.name === initialLetterType) || 
                    LETTER_TYPES.find(t => t.name.includes(initialLetterType)) ||
                    LETTER_TYPES[0];
      setSelectedType(match.name);
    }
    
    if (initialEmployeeId) {
      const emp = (employees || []).find(e => e.id === initialEmployeeId);
      if (emp) {
        setSelectedEmployee(emp);
      }
    }
  }, [initialEmployeeId, initialLetterType, employees]);

  // Set default content when type or employee changes
  useEffect(() => {
    if (selectedEmployee) {
      // Basic template logic to simulate generation
      const content = `
        <p class="mb-4 text-justify">Berdasarkan kebutuhan organisasi dan ketentuan peraturan perundang-undangan yang berlaku di lingkungan Pemerintah Provinsi Papua, dengan ini:</p>
        
        <div class="text-center font-bold mb-4">MEMUTUSKAN</div>
        
        <p class="mb-2">Menetapkan:</p>
        <table style="width: 100%; margin-bottom: 20px; border-collapse: collapse;">
          <tr><td style="width: 150px; padding: 4px 0;">Nama</td><td>: <b>${selectedEmployee.name}</b></td></tr>
          <tr><td style="padding: 4px 0;">NIP</td><td>: ${selectedEmployee.nip}</td></tr>
          <tr><td style="padding: 4px 0;">Pangkat/Gol</td><td>: ${selectedEmployee.rank} (${selectedEmployee.class})</td></tr>
          <tr><td style="padding: 4px 0;">Jabatan</td><td>: ${selectedEmployee.position}</td></tr>
          <tr><td style="padding: 4px 0;">Unit Kerja</td><td>: ${selectedEmployee.department}</td></tr>
        </table>
        
        <p class="mb-4 text-justify">Terhitung mulai tanggal <b>${selectedEmployee.tmtDate ? new Date(selectedEmployee.tmtDate).toLocaleDateString('id-ID', {day: 'numeric', month: 'long', year: 'numeric'}) : new Date().toLocaleDateString('id-ID', {day: 'numeric', month: 'long', year: 'numeric'})}</b>, ditetapkan dalam status/jabatan baru sesuai dengan ketentuan yang berlaku.</p>
        
        <p class="text-justify">Demikian Surat Keputusan ini dibuat untuk dipergunakan sebagaimana mestinya, dan apabila dikemudian hari terdapat kekeliruan dalam keputusan ini, akan diadakan perbaikan sebagaimana mestinya.</p>
      `;
      setGeneratedContent(content);
    } else {
        setGeneratedContent('<p class="text-center text-gray-400 italic mt-10">Silakan pilih pegawai untuk melihat preview surat.</p>');
    }
  }, [selectedEmployee, selectedType]);

  const handleAIGenerate = async () => {
    if (!selectedEmployee) return;
    setLoading(true);
    const context = `
      Pegawai: ${selectedEmployee.name}
      NIP: ${selectedEmployee.nip}
      Pangkat: ${selectedEmployee.rank}
      Jabatan: ${selectedEmployee.position}
      Keperluan: ${customContext || selectedType}
    `;
    const result = await generateLetterDraft(selectedType, 'Pihak Terkait', context);
    // Basic formatting for the AI result
    setGeneratedContent(result.replace(/\n/g, '<br/>'));
    setLoading(false);
  };

  const getFooterDate = () => {
    return new Date(letterDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  const handlePrint = () => {
    const printContent = previewRef.current?.innerHTML;
    if (printContent) {
      const win = window.open('', '', 'height=700,width=900');
      if (win) {
        win.document.write('<html><head><title>Cetak Surat</title>');
        win.document.write('<script src="https://cdn.tailwindcss.com"></script>');
        win.document.write('</head><body class="p-10 font-serif">');
        win.document.write(printContent);
        win.document.write('</body></html>');
        win.document.close();
        win.print();
        if(addNotification) addNotification('Sukses', 'Dokumen dikirim ke antrian cetak', 'success');
      }
    }
  };

  const handleExportWord = () => {
      // Simulation of docx export
      if(addNotification) addNotification('Sukses', 'SK berhasil di-generate ke format Word (.docx)', 'success');
  };

  return (
    <div className="p-4 md:p-8 max-w-[95vw] mx-auto h-[calc(100vh-5rem)] flex flex-col">
       <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-earth-walnut dark:text-earth-linen">E-Surat & SK</h2>
          <p className="text-earth-walnut/60 dark:text-earth-linen/60 text-sm font-medium">Generator Surat Keputusan Otomatis dengan AI.</p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 h-full overflow-hidden">
        {/* LEFT PANEL: CONFIGURATION */}
        <div className="w-full lg:w-1/3 bg-white dark:bg-white/5 rounded-3xl border border-earth-walnut/10 dark:border-white/10 shadow-sm flex flex-col overflow-hidden">
            <div className="p-6 border-b border-earth-walnut/10 dark:border-white/10 bg-earth-linen dark:bg-black/20">
                <h3 className="font-bold text-earth-walnut dark:text-earth-linen flex items-center gap-2">
                    <PenTool className="w-4 h-4" /> Konfigurasi Surat
                </h3>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
                {/* 1. Select Type */}
                <div>
                    <label className="block text-xs font-bold text-earth-walnut/60 dark:text-earth-linen/60 uppercase mb-2">Jenis Surat</label>
                    <div className="relative">
                        <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 opacity-50" />
                        <select 
                            value={selectedType}
                            onChange={(e) => setSelectedType(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-earth-walnut/10 bg-earth-linen/20 focus:ring-2 focus:ring-earth-tan focus:outline-none dark:bg-black/20 dark:border-white/10"
                        >
                            {LETTER_TYPES.map(t => (
                                <option key={t.id} value={t.name}>{t.name}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* 2. Select Employee */}
                <div>
                    <label className="block text-xs font-bold text-earth-walnut/60 dark:text-earth-linen/60 uppercase mb-2">Pilih Pegawai</label>
                    <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 opacity-50" />
                        <select 
                            value={selectedEmployee?.id || ''}
                            onChange={(e) => {
                                const emp = employees.find(em => em.id === e.target.value);
                                setSelectedEmployee(emp || null);
                            }}
                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-earth-walnut/10 bg-earth-linen/20 focus:ring-2 focus:ring-earth-tan focus:outline-none dark:bg-black/20 dark:border-white/10"
                        >
                            <option value="">-- Pilih Pegawai --</option>
                            {employees.map(emp => (
                                <option key={emp.id} value={emp.id}>{emp.name} - {emp.nip}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* 3. Letter Details */}
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-bold text-earth-walnut/60 dark:text-earth-linen/60 uppercase mb-2">Nomor Surat</label>
                        <input 
                            type="text" 
                            value={letterNumber}
                            onChange={(e) => setLetterNumber(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-earth-walnut/10 bg-white dark:bg-black/20"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-earth-walnut/60 dark:text-earth-linen/60 uppercase mb-2">Tanggal</label>
                        <input 
                            type="date" 
                            value={letterDate}
                            onChange={(e) => setLetterDate(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-earth-walnut/10 bg-white dark:bg-black/20"
                        />
                    </div>
                </div>

                {/* 4. Hierarchy Paraph Config */}
                <div className="border rounded-xl border-earth-walnut/10 dark:border-white/10 overflow-hidden">
                    <button 
                        onClick={() => setIsParaphOpen(!isParaphOpen)}
                        className="w-full flex justify-between items-center p-3 bg-earth-linen/30 dark:bg-white/5 hover:bg-earth-linen/50 transition-colors"
                    >
                        <span className="text-xs font-bold uppercase flex items-center gap-2">
                            <Table className="w-3 h-3" /> Paraf Hierarki
                        </span>
                        {isParaphOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                    </button>
                    
                    <AnimatePresence>
                        {isParaphOpen && (
                            <motion.div 
                                initial={{ height: 0 }} 
                                animate={{ height: 'auto' }} 
                                exit={{ height: 0 }} 
                                className="overflow-hidden bg-white dark:bg-black/10"
                            >
                                <div className="p-3 space-y-3">
                                    <div>
                                        <label className="text-[10px] font-bold opacity-60">Atas (Paraf 1)</label>
                                        <input 
                                            type="text" 
                                            value={paraphConfig.role1}
                                            onChange={(e) => setParaphConfig({...paraphConfig, role1: e.target.value})}
                                            className="w-full px-2 py-1 text-sm border rounded bg-transparent"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-bold opacity-60">Tengah (Paraf 2)</label>
                                        <input 
                                            type="text" 
                                            value={paraphConfig.role2}
                                            onChange={(e) => setParaphConfig({...paraphConfig, role2: e.target.value})}
                                            className="w-full px-2 py-1 text-sm border rounded bg-transparent"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-bold opacity-60">Bawah (Paraf 3)</label>
                                        <input 
                                            type="text" 
                                            value={paraphConfig.role3}
                                            onChange={(e) => setParaphConfig({...paraphConfig, role3: e.target.value})}
                                            className="w-full px-2 py-1 text-sm border rounded bg-transparent"
                                        />
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* 5. AI Prompt (Optional) */}
                <div>
                     <label className="block text-xs font-bold text-earth-walnut/60 dark:text-earth-linen/60 uppercase mb-2">
                        Konteks Tambahan (AI)
                    </label>
                    <textarea 
                        value={customContext}
                        onChange={(e) => setCustomContext(e.target.value)}
                        placeholder="Contoh: Tambahkan poin menimbang tentang prestasi kerja..."
                        className="w-full px-3 py-2 rounded-lg border border-earth-walnut/10 bg-white dark:bg-black/20 text-sm h-20 resize-none"
                    />
                     <button 
                        onClick={handleAIGenerate}
                        disabled={loading || !selectedEmployee}
                        className="mt-2 w-full py-2 bg-earth-walnut text-earth-linen rounded-lg text-sm font-bold flex items-center justify-center gap-2 hover:bg-earth-walnut/90 disabled:opacity-50 transition-colors"
                    >
                        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                        Generate Isi Surat
                    </button>
                </div>
            </div>
        </div>

        {/* RIGHT PANEL: PREVIEW */}
        <div className="flex-1 bg-gray-100 dark:bg-black/20 rounded-3xl border border-earth-walnut/10 dark:border-white/10 flex flex-col overflow-hidden relative">
             <div className="p-4 bg-white dark:bg-white/5 border-b border-earth-walnut/10 dark:border-white/10 flex justify-between items-center shadow-sm z-10">
                <h3 className="font-bold text-earth-walnut dark:text-earth-linen flex items-center gap-2">
                    Preview Dokumen
                </h3>
                <div className="flex gap-2">
                    <button onClick={handleExportWord} className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 transition-colors">
                        <Download className="w-3 h-3" /> Export Word
                    </button>
                    <button onClick={handlePrint} className="flex items-center gap-2 px-3 py-1.5 bg-earth-walnut text-white rounded-lg text-xs font-bold hover:bg-earth-granite transition-colors">
                        <Printer className="w-3 h-3" /> Print
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-auto p-8 bg-gray-200 dark:bg-black/40 flex justify-center">
                <div 
                    ref={previewRef}
                    className="bg-white text-black w-[210mm] min-h-[297mm] shadow-xl p-[25mm] relative"
                    contentEditable
                    suppressContentEditableWarning
                >
                    {/* KOP SURAT (No Logo as requested) */}
                    <div className="text-center border-b-4 border-double border-black pb-4 mb-8">
                        <h2 className="text-xl font-bold uppercase tracking-wider">Pemerintah Provinsi Papua</h2>
                        <h3 className="text-2xl font-bold uppercase tracking-widest mt-1">Sekretariat Daerah</h3>
                        <h4 className="text-sm font-bold uppercase tracking-wide mt-1">Biro Umum & Administrasi Pimpinan</h4>
                        <p className="text-xs font-medium mt-1 italic">Jalan Soa Siu Dok II Bawah, Jayapura - Papua</p>
                    </div>

                    {/* NOMOR SURAT & HAL */}
                    <div className="text-center mb-8">
                        <h2 className="font-bold underline text-lg uppercase">KEPUTUSAN GUBERNUR PAPUA</h2>
                        <p className="font-bold">NOMOR: {letterNumber}</p>
                        <p className="mt-2 font-bold uppercase">TENTANG</p>
                        <p className="font-bold uppercase max-w-md mx-auto">{selectedType.replace('SK ', '')}</p>
                    </div>

                    {/* BODY CONTENT */}
                    <div 
                        className="text-sm leading-relaxed font-serif min-h-[300px]"
                        dangerouslySetInnerHTML={{ __html: generatedContent }}
                    />

                    {/* FOOTER & SIGNATURE */}
                    <div className="mt-12 flex justify-between items-end">
                         {/* PARAF KOORDINASI (Left Bottom) */}
                        <div className="mb-4">
                             <div className="border border-black text-[10px] w-[180px]">
                                <div className="border-b border-black bg-gray-100 text-center font-bold py-1">PARAF KOORDINASI</div>
                                <div className="grid grid-cols-[1fr_30px] border-black">
                                     <div className="border-r border-b border-black px-2 py-2 flex items-center h-8">{paraphConfig.role1}</div>
                                     <div className="border-b border-black h-8"></div>

                                     <div className="border-r border-b border-black px-2 py-2 flex items-center h-8">{paraphConfig.role2}</div>
                                     <div className="border-b border-black h-8"></div>

                                     <div className="border-r border-black px-2 py-2 flex items-center h-8">{paraphConfig.role3}</div>
                                     <div className="h-8"></div>
                                </div>
                             </div>
                        </div>

                        {/* OFFICIAL SIGNATURE (Right Bottom) */}
                        <div className="text-center w-[250px]">
                            <p className="mb-1">Ditetapkan di Jayapura</p>
                            <p className="mb-4">Pada tanggal {getFooterDate()}</p>
                            <p className="font-bold uppercase mb-20">a.n. GUBERNUR PAPUA<br/>SEKRETARIS DAERAH,</p>
                            
                            <p className="font-bold underline uppercase">DEREK HEGEMUR, SH, MH</p>
                            <p>Pembina Utama Madya</p>
                            <p>NIP. 19661202 199903 1 001</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default LetterGenerator;
