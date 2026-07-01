import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

const DEMO_USER = {
  id: 'u1',
  name: 'Aarav Patel',
  email: 'demo@propconnect.ai',
  role: 'buyer', // 'buyer' | 'broker' | 'admin'
  avatar: 'AP',
  phone: '+91 98765 00001',
  savedProperties: ['1', '3'],
  savedSearches: [
    { id: 's1', label: '2 BHK under ₹70L in Koramangala', criteria: { bedrooms: 2, maxPrice: 7000000, locality: 'Koramangala' } },
  ],
};

const DEMO_BROKER = {
  id: 'b1',
  name: 'Rajesh Kumar',
  email: 'broker@propconnect.ai',
  role: 'broker',
  avatar: 'RK',
  phone: '+91 98765 43210',
  savedProperties: [],
  savedSearches: [],
};

const DEMO_ADMIN = {
  id: 'a1',
  name: 'Admin User',
  email: 'admin@propconnect.ai',
  role: 'admin',
  avatar: 'AU',
  phone: '+91 00000 00000',
  savedProperties: [],
  savedSearches: [],
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check localStorage for saved session
    const saved = localStorage.getItem('propconnect_user');
    if (saved) {
      try { setUser(JSON.parse(saved)); } catch {}
    }
    setLoading(false);
  }, []);

  const login = async (email, password, role = 'buyer') => {
    // Demo login
    await new Promise(r => setTimeout(r, 800));
    let u;
    if (role === 'broker' || email.includes('broker')) u = DEMO_BROKER;
    else if (role === 'admin' || email.includes('admin')) u = DEMO_ADMIN;
    else u = DEMO_USER;

    setUser(u);
    localStorage.setItem('propconnect_user', JSON.stringify(u));
    return u;
  };

  const register = async (data) => {
    await new Promise(r => setTimeout(r, 1000));
    const u = { ...DEMO_USER, name: data.name, email: data.email };
    setUser(u);
    localStorage.setItem('propconnect_user', JSON.stringify(u));
    return u;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('propconnect_user');
  };

  const toggleSaveProperty = (propertyId) => {
    setUser(prev => {
      if (!prev) return prev;
      const saved = prev.savedProperties.includes(propertyId)
        ? prev.savedProperties.filter(id => id !== propertyId)
        : [...prev.savedProperties, propertyId];
      const updated = { ...prev, savedProperties: saved };
      localStorage.setItem('propconnect_user', JSON.stringify(updated));
      return updated;
    });
  };

  const switchRole = (role) => {
    const map = { buyer: DEMO_USER, broker: DEMO_BROKER, admin: DEMO_ADMIN };
    const u = map[role] || DEMO_USER;
    setUser(u);
    localStorage.setItem('propconnect_user', JSON.stringify(u));
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, toggleSaveProperty, switchRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
