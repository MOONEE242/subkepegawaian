
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, CheckCircle, AlertTriangle, XCircle, Info, Trash2, X } from 'lucide-react';
import { Notification, ViewMode } from '../types';

interface NotificationCenterProps {
  notifications: Notification[];
  isOpen: boolean;
  onClose: () => void;
  onMarkAsRead: (id: string) => void;
  onClearAll: () => void;
  onNavigate: (view: ViewMode) => void;
}

const NotificationCenter: React.FC<NotificationCenterProps> = ({ 
  notifications, 
  isOpen, 
  onClose, 
  onMarkAsRead, 
  onClearAll,
  onNavigate
}) => {
  
  // Added safety check: (notifications || [])
  const unreadCount = (notifications || []).filter(n => !n.isRead).length;

  const getIcon = (type: string) => {
    switch (type) {
        case 'success': return <CheckCircle className="w-5 h-5 text-green-500" />;
        case 'warning': return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
        case 'danger': return <XCircle className="w-5 h-5 text-red-500" />;
        default: return <Info className="w-5 h-5 text-blue-500" />;
    }
  };

  const getBgColor = (type: string) => {
      switch (type) {
        case 'success': return 'bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-800';
        case 'warning': return 'bg-yellow-50 dark:bg-yellow-900/10 border-yellow-200 dark:border-yellow-800';
        case 'danger': return 'bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-800';
        default: return 'bg-blue-50 dark:bg-blue-900/10 border-blue-200 dark:border-blue-800';
      }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop for mobile */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-transparent"
          />
          
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 top-16 mt-2 w-full md:w-96 bg-white dark:bg-earth-granite border border-earth-walnut/10 dark:border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden"
          >
            <div className="p-4 border-b border-earth-walnut/10 dark:border-white/10 flex justify-between items-center bg-earth-linen dark:bg-black/20">
                <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4 text-earth-tan" />
                    <h3 className="font-bold text-earth-walnut dark:text-earth-linen">Notifikasi</h3>
                    {unreadCount > 0 && (
                        <span className="bg-red-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold">
                            {unreadCount} Baru
                        </span>
                    )}
                </div>
                <div className="flex gap-2">
                    <button 
                        onClick={onClearAll}
                        className="text-xs text-earth-walnut/60 dark:text-earth-linen/60 hover:text-red-500 flex items-center gap-1 transition-colors"
                    >
                        <Trash2 className="w-3 h-3" /> Bersihkan
                    </button>
                    <button onClick={onClose} className="text-earth-walnut/60 hover:text-earth-walnut">
                        <X className="w-4 h-4" />
                    </button>
                </div>
            </div>

            <div className="max-h-[400px] overflow-y-auto custom-scrollbar p-2 space-y-2">
                {(!notifications || notifications.length === 0) ? (
                    <div className="p-8 text-center text-earth-walnut/40 dark:text-earth-linen/40">
                        <Bell className="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">Tidak ada notifikasi baru</p>
                    </div>
                ) : (
                    notifications.map((notif) => (
                        <div 
                            key={notif.id}
                            onClick={() => {
                                onMarkAsRead(notif.id);
                                if(notif.actionLink) {
                                    onNavigate(notif.actionLink);
                                    onClose();
                                }
                            }}
                            className={`p-3 rounded-xl border cursor-pointer transition-all hover:shadow-md relative group ${getBgColor(notif.type)} ${notif.isRead ? 'opacity-60' : 'opacity-100'}`}
                        >
                            <div className="flex gap-3">
                                <div className="mt-1 flex-shrink-0">
                                    {getIcon(notif.type)}
                                </div>
                                <div className="flex-1">
                                    <h4 className="text-sm font-bold text-earth-walnut dark:text-earth-linen mb-0.5">
                                        {notif.title}
                                    </h4>
                                    <p className="text-xs text-earth-walnut/80 dark:text-earth-linen/80 leading-relaxed">
                                        {notif.message}
                                    </p>
                                    <p className="text-[10px] text-earth-walnut/40 dark:text-earth-linen/40 mt-2 font-mono">
                                        {new Date(notif.date).toLocaleString('id-ID')}
                                    </p>
                                </div>
                            </div>
                            {!notif.isRead && (
                                <div className="absolute top-3 right-3 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                            )}
                        </div>
                    ))
                )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default NotificationCenter;
