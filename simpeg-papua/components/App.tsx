
import React, { useState, useEffect, useRef, useMemo } from 'react';
import Navigation from './components/Navigation';
import Dashboard from './components/Dashboard';
import EmployeeModule from './components/EmployeeModule';
import FamilyModule from './components/FamilyModule';
import PayrollModule from './components/PayrollModule';
import LetterGenerator from './components/LetterGenerator';
import DigitalArchives from './components/DigitalArchives';
import PromotionSystem from './components/PromotionSystem';
import Login from './components/Login';
import { ViewMode, Notification, Employee, PayrollRecord, Promotion, K4Data, ArchiveFile, DashboardStats } from './types';
import { generateSystemNotifications } from './services/monitoringService';
import { db } from './services/database';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

const Toast = ({ notification, onClose }: { notification: Notification, onClose: () => void }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [notification, onClose]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 50, x: '-50%' }}
      animate={{ opacity: 1, y: 0, x: '-50%' }}
      exit={{ opacity: 0, y: 20, x: '-50%' }}
      className={`fixed bottom-8 left-1/2 transform -translate-x-1/2 z-[100] px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-4 min-w-[320px] max-w-lg backdrop-blur-md border border-white/10 ${
        notification.type === 'success' ? 'bg-green-900/95 text-green-100' :
        notification.type === 'warning' ? 'bg-yellow-900/95 text-yellow-100' :
        notification.type === 'danger' ? 'bg-red-900/95 text-red-100' :
        'bg-earth-walnut/95 text-earth-linen'
      }`}
    >
      <div className="flex-1">
        <h4 className="font-bold text-sm">{notification.title}</h4>
        <p className="text-xs opacity-90">{notification.message}</p>
      </div>
      <button onClick={onClose} className="opacity-70 hover:opacity-100 p-1 bg-white/10 rounded-full">
        <X size={14} />
      </button>
    </motion.div>
  )
}

const App: React.FC = () => {
  const [currentView, setView] = useState<ViewMode>(ViewMode.DASHBOARD);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  
  // Centralized Data State
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [payrollData, setPayrollData] = useState<PayrollRecord[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [familyData, setFamilyData] = useState<K4Data[]>([]);
  const [archives, setArchives] = useState<ArchiveFile[]>([]);
  
  // Notification State
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [activeToast, setActiveToast] = useState<Notification | null>(null);
  
  // State for passing data to Letter Generator
  const [letterGenData, setLetterGenData] = useState<{ employeeId: string, letterType: string } | null>(null);

  // Initialize theme
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // --- DATABASE INITIALIZATION ---
  useEffect(() => {
    // Load all data from local DB on mount
    const loadedEmployees = db.employees.seed(); // Loads or seeds if empty
    const loadedFamily = db.family.getAll();
    const loadedPayroll = db.payroll.getAll();
    const loadedArchives = db.archives.getAll();
    const loadedPromotions = db.promotions.getAll();

    setEmployees(loadedEmployees);
    setFamilyData(loadedFamily);
    setPayrollData(loadedPayroll);
    setArchives(loadedArchives);
    setPromotions(loadedPromotions);
    
    setIsDataLoaded(true);
  }, []);

  // --- DATA PERSISTENCE WATCHERS ---
  // Whenever state changes, save to DB automatically
  const isFirstRun = useRef(true);

  useEffect(() => {
    if (isFirstRun.current) { isFirstRun.current = false; return; }
    if (isDataLoaded) db.employees.saveAll(employees);
  }, [employees, isDataLoaded]);

  useEffect(() => { if (isDataLoaded) db.family.saveAll(familyData); }, [familyData, isDataLoaded]);
  useEffect(() => { if (isDataLoaded) db.payroll.saveAll(payrollData); }, [payrollData, isDataLoaded]);
  useEffect(() => { if (isDataLoaded) db.archives.saveAll(archives); }, [archives, isDataLoaded]);
  useEffect(() => { if (isDataLoaded) db.promotions.saveAll(promotions); }, [promotions, isDataLoaded]);

  // LIVE MONITORING SYSTEM
  useEffect(() => {
    if (isLoggedIn && isDataLoaded) {
        // Run comprehensive checks on all data
        // Include 'archives' in monitoring for empty file checks
        const systemNotifs = generateSystemNotifications(employees, familyData, promotions, archives);
        
        setNotifications(prev => {
            // Merge new system notifications with existing ones (avoiding duplicates by ID)
            const existingIds = new Set(prev.map(n => n.id));
            const newNotifs = systemNotifs.filter(n => !existingIds.has(n.id));
            
            return [...newNotifs, ...prev];
        });
    }
  }, [isLoggedIn, employees, familyData, promotions, archives, isDataLoaded]);

  // CALCULATE DASHBOARD STATS
  const dashboardStats: DashboardStats = useMemo(() => {
      return {
          employeeCount: employees.length,
          archiveCount: archives.length,
          promotionCount: promotions.filter(p => p.status !== 'Approved' && p.status !== 'Rejected').length,
          pendingLetters: 0 // Mock placeholder, or could track pending letters if state existed
      }
  }, [employees, archives, promotions]);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  const handleCreateLetter = (employeeId: string, letterType: string) => {
    setLetterGenData({ employeeId, letterType });
    setView(ViewMode.LETTERS);
  };

  const handleMarkNotifRead = (id: string) => {
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const handleClearNotifs = () => {
      setNotifications([]);
  };

  const handleAddNotification = (title: string, message: string, type: 'success' | 'warning' | 'danger' | 'info', relatedId?: string, actionLink?: ViewMode) => {
      const newNotif: Notification = {
          id: Date.now().toString(),
          title,
          message,
          type,
          date: new Date().toISOString(),
          isRead: false,
          relatedId,
          actionLink
      };
      
      // Add to persistent list
      setNotifications(prev => [newNotif, ...prev]);
      
      // Show as Toast
      setActiveToast(newNotif);
  };

  const pageVariants = {
    initial: { opacity: 0, y: 10, scale: 0.99 },
    in: { opacity: 1, y: 0, scale: 1 },
    out: { opacity: 0, y: -10, scale: 1.01 }
  };

  const pageTransition = {
    type: 'tween',
    ease: 'easeInOut',
    duration: 0.3
  } as const;

  const renderView = () => {
    switch (currentView) {
      case ViewMode.EMPLOYEES:
        return <EmployeeModule 
                  employees={employees} 
                  setEmployees={setEmployees} 
                  onCreateLetter={handleCreateLetter}
                  addNotification={handleAddNotification} 
               />;
      case ViewMode.FAMILY:
        return <FamilyModule 
                  familyData={familyData}
                  setFamilyData={setFamilyData}
                  employees={employees}
                  onCreateLetter={handleCreateLetter}
                  addNotification={handleAddNotification} 
               />;
      case ViewMode.PAYROLL:
        return <PayrollModule 
                  payrollData={payrollData} 
                  setPayrollData={setPayrollData}
                  employees={employees} 
                  familyData={familyData}
                  onCreateLetter={handleCreateLetter}
                  addNotification={handleAddNotification} 
               />;
      case ViewMode.LETTERS:
        return (
          <LetterGenerator 
            initialEmployeeId={letterGenData?.employeeId} 
            initialLetterType={letterGenData?.letterType}
            employees={employees}
            addNotification={handleAddNotification}
          />
        );
      case ViewMode.ARCHIVES:
        return <DigitalArchives 
                  archives={archives}
                  setArchives={setArchives}
                  employees={employees}
                  addNotification={handleAddNotification}
               />;
      case ViewMode.PROMOTION:
        return <PromotionSystem 
                  employees={employees}
                  setEmployees={setEmployees}
                  promotions={promotions}
                  setPromotions={setPromotions}
                  onCreateLetter={handleCreateLetter}
                  addNotification={handleAddNotification} 
               />;
      case ViewMode.DASHBOARD:
      default:
        return <Dashboard setView={setView} stats={dashboardStats} systemNotifications={notifications} />;
    }
  };

  if (!isLoggedIn) {
    return <Login onLogin={() => setIsLoggedIn(true)} />;
  }

  return (
    <div className="min-h-screen bg-earth-linen dark:bg-earth-granite text-earth-walnut dark:text-earth-linen transition-colors duration-300 relative">
      <Navigation 
        currentView={currentView} 
        setView={(view) => {
            setView(view);
            if(view !== ViewMode.LETTERS) setLetterGenData(null);
        }} 
        isDarkMode={isDarkMode}
        toggleTheme={toggleTheme}
        onLogout={() => setIsLoggedIn(false)}
        notifications={notifications}
        onMarkNotifRead={handleMarkNotifRead}
        onClearNotifs={handleClearNotifs}
      />
      
      <main className="pt-20 w-full min-h-screen relative pb-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
            className="w-full h-full"
          >
            {renderView()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Global Toast Notification */}
      <AnimatePresence>
        {activeToast && (
          <Toast 
            notification={activeToast} 
            onClose={() => setActiveToast(null)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
