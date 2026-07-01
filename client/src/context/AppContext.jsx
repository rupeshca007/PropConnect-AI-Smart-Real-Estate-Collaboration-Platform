import { createContext, useContext, useState, useCallback } from 'react';
import { NOTIFICATIONS } from '../utils/mockData';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [notifications, setNotifications] = useState(NOTIFICATIONS);
  const [compareList, setCompareList] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllRead = () => setNotifications(ns => ns.map(n => ({ ...n, read: true })));
  const markRead = (id) => setNotifications(ns => ns.map(n => n.id === id ? { ...n, read: true } : n));

  const addToCompare = useCallback((property) => {
    setCompareList(prev => {
      if (prev.find(p => p.id === property.id)) return prev;
      if (prev.length >= 4) return prev; // max 4
      return [...prev, property];
    });
  }, []);

  const removeFromCompare = useCallback((id) => {
    setCompareList(prev => prev.filter(p => p.id !== id));
  }, []);

  const clearCompare = () => setCompareList([]);

  const addNotification = (notif) => {
    setNotifications(prev => [{ id: Date.now().toString(), read: false, time: 'Just now', ...notif }, ...prev]);
  };

  return (
    <AppContext.Provider value={{
      notifications, unreadCount, markAllRead, markRead, addNotification,
      compareList, addToCompare, removeFromCompare, clearCompare,
      sidebarOpen, setSidebarOpen,
      searchQuery, setSearchQuery,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
