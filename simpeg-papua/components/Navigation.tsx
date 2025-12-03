
import React from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  FileText, 
  Archive, 
  DollarSign, 
  TrendingUp, 
  LayoutDashboard, 
  LogOut,
  Sun,
  Moon,
  Menu,
  X,
  Bell,
  Baby
} from 'lucide-react';
import { ViewMode, Notification } from '../types';
import NotificationCenter from './NotificationCenter';

interface NavigationProps {
  currentView: ViewMode;
  setView: (view: ViewMode) => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
  onLogout: () => void;
  notifications: Notification[];
  onMarkNotifRead: (id: string) => void;
  onClearNotifs: () => void;
}

const Navigation: React.FC<NavigationProps> = ({ 
  currentView, 
  setView, 
  isDarkMode, 
  toggleTheme, 
  onLogout,
  notifications,
  onMarkNotifRead,
  onClearNotifs
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const [isNotifOpen, setIsNotifOpen] = React.useState(false);

  const navItems = [
    { id: ViewMode.DASHBOARD, label: 'Dashboard', icon: LayoutDashboard },
    { id: ViewMode.EMPLOYEES, label: 'Data Pegawai', icon: Users },
    { id: ViewMode.FAMILY, label: 'Data Keluarga (K4)', icon: Baby },
    { id: ViewMode.PAYROLL, label: 'Gaji & TPP', icon: DollarSign },
    { id: ViewMode.PROMOTION, label: 'Kenaikan Pangkat', icon: TrendingUp },
    { id: ViewMode.LETTERS, label: 'E-Surat', icon: FileText },
    { id: ViewMode.ARCHIVES, label: 'Arsip Digital', icon: Archive },
  ];

  // Added safety check: (notifications || [])
  const unreadCount = (notifications || []).filter(n => !n.isRead).length;

  const PapuaLogo = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="earthGradientNav" x1="0" y1="0" x2="100" y2="100">
          <stop offset="0%" stopColor="#5f6f65" /> 
          <stop offset="100%" stopColor="#c9a77c" /> 
        </linearGradient>
      </defs>
      <path d="M50 5 L90 25 V50 C90 75 50 95 50 95 C50 95 10 75 10 50 V25 L50 5 Z" fill="url(#earthGradientNav)" />
      <path d="M50 15 L80 30 V50 C80 70 50 85 50 85 C50 85 20 70 20 50 V30 L50 15 Z" stroke="#f4f1e8" strokeWidth="2" fill="none" opacity="0.5"/>
      <path d="M50 35 V75" stroke="#f4f1e8" strokeWidth="6" strokeLinecap="round" />
      <path d="M50 55 L30 40" stroke="#f4f1e8" strokeWidth="6" strokeLinecap="round" />
      <path d="M50 55 L70 40" stroke="#f4f1e8" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-earth-linen/90 dark:bg-earth-granite/90 backdrop-blur-md border-b border-earth-walnut/10 dark:border-white/5 transition-colors duration-300 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <div 
            className="flex items-center gap-4 cursor-pointer group"
            onClick={() => setView(ViewMode.DASHBOARD)}
          >
            <div className="w-10 h-10 transition-transform group-hover:scale-110">
               <PapuaLogo className="w-full h-full drop-shadow-md" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold text-earth-walnut dark:text-earth-linen leading-tight tracking-wide">
                PEMPROV PAPUA
              </span>
              <span className="text-[10px] text-earth-walnut/70 dark:text-earth-linen/70 font-medium">
                Biro Umum & Adm. Pimpinan
              </span>
            </div>
          </div>

          {/* Desktop Menu */}
          <div className="hidden lg:flex items-center space-x-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setView(item.id)}
                className={`relative px-4 py-2 rounded-lg text-xs font-bold transition-all duration-300 flex items-center gap-2 ${
                  currentView === item.id 
                    ? 'text-earth-walnut dark:text-earth-linen bg-white dark:bg-white/10 shadow-sm' 
                    : 'text-earth-walnut/60 dark:text-earth-linen/60 hover:text-earth-walnut dark:hover:text-white hover:bg-earth-walnut/5 dark:hover:bg-white/5'
                }`}
              >
                <item.icon className={`w-4 h-4 ${currentView === item.id ? 'text-earth-tan' : ''}`} />
                {item.label}
              </button>
            ))}
          </div>

          {/* Right Actions */}
          <div className="hidden lg:flex items-center gap-3 relative">
            
            {/* Notification Bell */}
            <div className="relative">
                <button
                onClick={() => setIsNotifOpen(!isNotifOpen)}
                className="p-2.5 rounded-full text-earth-walnut/70 dark:text-earth-linen/70 hover:bg-earth-walnut/5 dark:hover:bg-white/5 transition-colors relative"
                >
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                        <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-earth-linen dark:border-earth-granite"></span>
                    )}
                </button>
                <NotificationCenter 
                    isOpen={isNotifOpen} 
                    onClose={() => setIsNotifOpen(false)}
                    notifications={notifications || []} 
                    onMarkAsRead={onMarkNotifRead}
                    onClearAll={onClearNotifs}
                    onNavigate={setView}
                />
            </div>

            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-full text-earth-walnut/70 dark:text-earth-linen/70 hover:bg-earth-walnut/5 dark:hover:bg-white/5 transition-colors bg-white/50 dark:bg-white/5"
            >
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <div className="h-8 w-px bg-earth-walnut/10 dark:bg-white/10 mx-1" />
            <button
              onClick={onLogout}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Keluar
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="lg:hidden flex items-center gap-4">
             <button
              onClick={() => setIsNotifOpen(!isNotifOpen)}
              className="p-2 rounded-full text-earth-walnut/70 dark:text-earth-linen/70 relative"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border border-earth-linen"></span>
              )}
            </button>
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-earth-walnut dark:text-earth-linen p-2"
            >
              {isMobileMenuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </div>
       
       {/* Mobile Notification Center Dropdown */}
       <div className="lg:hidden">
            <NotificationCenter 
                isOpen={isNotifOpen} 
                onClose={() => setIsNotifOpen(false)}
                notifications={notifications || []}
                onMarkAsRead={onMarkNotifRead}
                onClearAll={onClearNotifs}
                onNavigate={setView}
            />
       </div>

      {/* Mobile Menu Dropdown */}
      <motion.div
        initial={false}
        animate={isMobileMenuOpen ? { height: 'auto', opacity: 1 } : { height: 0, opacity: 0 }}
        className="lg:hidden overflow-hidden bg-earth-linen dark:bg-earth-granite border-b border-earth-walnut/10 dark:border-white/5"
      >
        <div className="px-2 pt-2 pb-3 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setView(item.id);
                setIsMobileMenuOpen(false);
              }}
              className={`block w-full text-left px-4 py-3 rounded-lg text-base font-medium ${
                currentView === item.id
                  ? 'bg-white dark:bg-white/10 text-earth-walnut dark:text-earth-linen shadow-sm'
                  : 'text-earth-walnut/70 dark:text-earth-linen/70 hover:bg-white/50 dark:hover:bg-white/5'
              }`}
            >
              <div className="flex items-center gap-3">
                <item.icon className={`w-5 h-5 ${currentView === item.id ? 'text-earth-tan' : ''}`} />
                {item.label}
              </div>
            </button>
          ))}
          <div className="border-t border-earth-walnut/10 dark:border-white/10 my-2 pt-2">
            <button
                onClick={toggleTheme}
                className="w-full text-left px-4 py-3 rounded-lg text-base font-medium text-earth-walnut dark:text-earth-linen hover:bg-white/50 dark:hover:bg-white/5 flex items-center gap-3"
            >
                {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                {isDarkMode ? 'Mode Terang' : 'Mode Gelap'}
            </button>
            <button
              onClick={onLogout}
              className="w-full text-left px-4 py-3 rounded-lg text-base font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-3"
            >
              <LogOut className="w-5 h-5" />
              Keluar Aplikasi
            </button>
          </div>
        </div>
      </motion.div>
    </nav>
  );
};

export default Navigation;
