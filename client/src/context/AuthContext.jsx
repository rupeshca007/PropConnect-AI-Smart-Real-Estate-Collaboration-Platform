import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

const DEMO_USER = {
  id: 'u1',
  name: 'Aarav Patel',
  email: 'demo@propconnect.ai',
  role: 'buyer', // 'buyer' | 'broker' | 'owner' | 'admin'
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

const DEMO_OWNER = {
  id: 'o1',
  name: 'Suresh Reddy',
  email: 'owner@propconnect.ai',
  role: 'owner',
  avatar: 'SR',
  phone: '+91 98765 55555',
  savedProperties: [],
  savedSearches: [],
};

const DEMO_ADMIN = {
  id: 'a1',
  name: 'Admin Master',
  email: 'admin@propconnect.ai',
  role: 'admin',
  avatar: 'AU',
  phone: '+91 00000 00000',
  savedProperties: [],
  savedSearches: [],
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem('propconnect_user');
    const savedToken = localStorage.getItem('propconnect_token');
    if (saved) {
      try {
        setUser(JSON.parse(saved));
        setToken(savedToken);
      } catch {}
    }
    setLoading(false);
  }, []);

  const login = async (email, password, role = 'buyer') => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role }),
      });
      const data = await res.json();
      if (data.success && data.user) {
        const u = data.user;
        setUser(u);
        setToken(data.token);
        localStorage.setItem('propconnect_user', JSON.stringify(u));
        if (data.token) localStorage.setItem('propconnect_token', data.token);
        return u;
      }
    } catch {}

    // Fallback demo user
    let u;
    if (role === 'owner' || email.includes('owner')) u = DEMO_OWNER;
    else if (role === 'broker' || email.includes('broker')) u = DEMO_BROKER;
    else if (role === 'admin' || email.includes('admin')) u = DEMO_ADMIN;
    else u = DEMO_USER;

    setUser(u);
    localStorage.setItem('propconnect_user', JSON.stringify(u));
    return u;
  };

  const register = async (data) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const resData = await res.json();
      if (resData.success && resData.user) {
        const u = resData.user;
        setUser(u);
        setToken(resData.token);
        localStorage.setItem('propconnect_user', JSON.stringify(u));
        if (resData.token) localStorage.setItem('propconnect_token', resData.token);
        return u;
      }
    } catch {}

    const u = { ...DEMO_USER, name: data.name, email: data.email, role: data.role || 'buyer' };
    setUser(u);
    localStorage.setItem('propconnect_user', JSON.stringify(u));
    return u;
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('propconnect_user');
    localStorage.removeItem('propconnect_token');
  };

  const toggleSaveProperty = (propertyId) => {
    setUser(prev => {
      if (!prev) return prev;
      const saved = prev.savedProperties?.includes(propertyId)
        ? prev.savedProperties.filter(id => id !== propertyId)
        : [...(prev.savedProperties || []), propertyId];
      const updated = { ...prev, savedProperties: saved };
      localStorage.setItem('propconnect_user', JSON.stringify(updated));
      return updated;
    });
  };

  const switchRole = (role) => {
    const map = { buyer: DEMO_USER, broker: DEMO_BROKER, owner: DEMO_OWNER, admin: DEMO_ADMIN };
    const u = map[role] || DEMO_USER;
    setUser(u);
    localStorage.setItem('propconnect_user', JSON.stringify(u));
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, toggleSaveProperty, switchRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
