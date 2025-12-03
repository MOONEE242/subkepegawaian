
import React from 'react';
import { motion } from 'framer-motion';
import { Users, FileText, AlertCircle, TrendingUp, Clock, Calendar, Bell, ArrowRight } from 'lucide-react';
import { ViewMode, DashboardStats, Notification } from '../types';

interface DashboardProps {
  setView: (view: ViewMode) => void;
  stats: DashboardStats;
  systemNotifications: Notification[];
}

const Dashboard: React.FC<DashboardProps> = ({ setView, stats, systemNotifications }) => {
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  const statItems = [
    { label: 'Total Pegawai', value: stats.employeeCount.toString(), icon: Users, color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400', action: ViewMode.EMPLOYEES },
    { label: 'Total Arsip (File)', value: stats.archiveCount.toString(), icon: FileText, color: 'text-earth-tan bg-earth-tan/10 dark:bg-earth-tan/20', action: ViewMode.ARCHIVES },
    { label: 'Usulan Pangkat', value: stats.promotionCount.toString(), icon: TrendingUp, color: 'text-purple-600 bg-purple-100 dark:bg-purple-900/30 dark:text-purple-400', action: ViewMode.PROMOTION },
    { label: 'Draft SK Pending', value: stats.pendingLetters.toString(), icon: AlertCircle, color: 'text-red-600 bg-red-100 dark:bg-red-900/30 dark:text-red-400', action: ViewMode.LETTERS },
  ];

  // Filter important warnings for dashboard (warning/danger types)
  const importantNotifs = systemNotifications.filter(n => n.type === 'warning' || n.type === 'danger').slice(0, 5);

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-7xl mx-auto">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold text-earth-walnut dark:text-earth-linen">Selamat Datang, Admin</h1>
          <p className="text-earth-walnut/60 dark:text-earth-linen/60 mt-1 font-medium">
            Dashboard Sistem Kepegawaian (Data Real-Time)
          </p>
        </div>
        <div className="flex items-center gap-4 text-sm text-earth-walnut/80 dark:text-earth-linen/80 bg-white dark:bg-white/5 px-5 py-2.5 rounded-full border border-earth-walnut/10 dark:border-white/10 shadow-sm font-medium">
            <Clock className="w-4 h-4 text-earth-tan" />
            <span>{new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIT</span>
            <div className="w-px h-4 bg-earth-walnut/20 dark:bg-white/20"></div>
            <Calendar className="w-4 h-4 text-earth-tan" />
            <span>{new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {statItems.map((stat, idx) => (
          <motion.div
            key={idx}
            variants={item}
            whileHover={{ y: -5 }}
            onClick={() => setView(stat.action)}
            className="bg-white dark:bg-white/5 border border-earth-walnut/10 dark:border-white/5 p-6 rounded-3xl shadow-sm hover:shadow-md transition-all cursor-pointer group"
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-bold text-earth-walnut/50 dark:text-earth-linen/50 uppercase tracking-wide">{stat.label}</p>
                <h3 className="text-3xl font-bold text-earth-walnut dark:text-earth-linen mt-2 group-hover:text-earth-tan transition-colors">{stat.value}</h3>
              </div>
              <div className={`${stat.color} p-3.5 rounded-2xl`}>
                <stat.icon className="w-6 h-6" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-xs font-bold text-earth-walnut/40 dark:text-earth-linen/40 bg-earth-linen/50 dark:bg-white/5 w-fit px-2 py-1 rounded-lg">
               Klik untuk kelola
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Early Warning & Recent Activity */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="grid grid-cols-1 lg:grid-cols-3 gap-8"
      >
        <div className="lg:col-span-2 bg-white dark:bg-white/5 rounded-3xl border border-earth-walnut/10 dark:border-white/5 p-8 shadow-sm">
          <div className="flex justify-between items-center mb-6">
             <h2 className="text-lg font-bold text-earth-walnut dark:text-earth-linen flex items-center gap-2">
                <span className="w-2 h-6 bg-earth-tan rounded-full"></span>
                Peringatan Dini Sistem
            </h2>
            <span className="text-xs font-bold text-earth-tan bg-earth-tan/10 px-3 py-1 rounded-full animate-pulse">Live Monitoring</span>
          </div>
          
          <div className="space-y-4">
              {importantNotifs.length > 0 ? (
                  importantNotifs.map((w, i) => (
                    <div 
                        key={i} 
                        onClick={() => w.actionLink && setView(w.actionLink)}
                        className={`flex items-start gap-3 p-4 rounded-2xl border cursor-pointer hover:opacity-80 transition-opacity ${w.type === 'danger' ? 'bg-red-50 border-red-100 text-red-800 dark:bg-red-900/10 dark:text-red-300' : 'bg-yellow-50 border-yellow-100 text-yellow-800 dark:bg-yellow-900/10 dark:text-yellow-300'}`}
                    >
                        <Bell className="w-5 h-5 mt-0.5 flex-shrink-0" />
                        <div className="flex-1">
                            <h4 className="font-bold text-sm">{w.title}</h4>
                            <p className="text-sm opacity-80">{w.message}</p>
                        </div>
                        <ArrowRight className="w-4 h-4 mt-1 opacity-50" />
                    </div>
                ))
              ) : (
                  <div className="p-8 text-center border-2 border-dashed border-earth-walnut/10 rounded-2xl text-earth-walnut/40">
                      <p>Sistem Aman. Tidak ada peringatan kritis.</p>
                  </div>
              )}
          </div>
        </div>

        <div className="bg-gradient-to-br from-earth-granite to-earth-walnut rounded-3xl p-8 text-white shadow-xl relative overflow-hidden flex flex-col justify-between">
            <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-earth-tan/20 rounded-full blur-3xl pointer-events-none"></div>
            
            <div>
              <h2 className="text-xl font-bold mb-2 relative z-10 text-earth-linen">Status Database</h2>
              <p className="text-earth-linen/70 mb-8 relative z-10 text-sm">Monitoring integritas data pegawai.</p>
            </div>
            
            <div className="space-y-5 relative z-10">
                <div className="flex justify-between items-center text-sm font-medium">
                    <span className="text-earth-linen/80">Koneksi Database</span>
                    <span className="bg-green-500/20 text-green-300 px-2 py-0.5 rounded text-xs">Aktif</span>
                </div>
                <div className="flex justify-between items-center text-sm font-medium">
                    <span className="text-earth-linen/80">Sinkronisasi</span>
                    <span className="bg-earth-tan text-earth-walnut px-2 py-0.5 rounded text-xs font-bold">Real-time</span>
                </div>
                <div>
                  <div className="flex justify-between text-xs text-earth-linen/60 mb-1">
                      <span>Kapasitas Penyimpanan Lokal</span>
                      <span>15%</span>
                  </div>
                  <div className="w-full bg-black/30 rounded-full h-2">
                      <div className="bg-earth-tan w-[15%] h-full rounded-full shadow-lg shadow-earth-tan/50"></div>
                  </div>
                </div>
            </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Dashboard;
