import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getTranslation } from '../utils/translations';
import { 
  translateCrop as translateCropHelper, 
  translateCategory as translateCategoryHelper,
  translateUnit as translateUnitHelper 
} from '../utils/cropTranslations';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [role, setRole] = useState(() => localStorage.getItem('kisan_role') || null);
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('kisan_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [language, setLanguageState] = useState(() => localStorage.getItem('kisan_lang') || 'English');

  const setLanguage = (newLang) => {
    setLanguageState(newLang);
    localStorage.setItem('kisan_lang', newLang);
  };

  const t = useCallback((key, fallback) => {
    return getTranslation(language, key, fallback);
  }, [language]);

  const translateCrop = useCallback((cropName) => {
    return translateCropHelper(cropName, language);
  }, [language]);

  const translateCategory = useCallback((catName) => {
    return translateCategoryHelper(catName, language);
  }, [language]);

  const translateUnit = useCallback((unitName) => {
    return translateUnitHelper(unitName, language);
  }, [language]);

  useEffect(() => {
    if (role) {
      localStorage.setItem('kisan_role', role);
    } else {
      localStorage.removeItem('kisan_role');
    }
  }, [role]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('kisan_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('kisan_user');
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('kisan_lang', language);
  }, [language]);

  const loginAs = (newRole, userData = {}) => {
    setRole(newRole);
    if (userData.language) {
      setLanguage(userData.language);
    }
    let defaultUser = {};

    if (newRole === 'farmer') {
      defaultUser = {
        id: "f-101",
        name: userData.name || "Rameshwar Patil",
        phone: userData.phone || "+91 98221 45012",
        village: "Pimpalgaon Baswant",
        district: "Nashik",
        state: "Maharashtra",
        verified: true,
        verificationType: userData.verificationType || "PM-KISAN",
        language: userData.language || language || "Hindi",
        avatar: "https://images.unsplash.com/photo-1544717305-2782549b5136?w=150&auto=format&fit=crop&q=80"
      };
    } else if (newRole === 'consumer') {
      defaultUser = {
        id: "c-201",
        name: userData.name || "Aditi Sharma",
        email: "aditi.sharma@example.com",
        phone: userData.phone || "+91 98112 33445",
        city: "Pune",
        state: "Maharashtra",
        language: userData.language || language || "Hindi",
        avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80"
      };
    } else if (newRole === 'exporter') {
      defaultUser = {
        id: "exp-301",
        companyName: userData.companyName || "Bharat Agro Exports Ltd",
        gstNumber: userData.gstNumber || "27AAACB1234A1Z5",
        city: "Mumbai",
        state: "Maharashtra",
        verified: true,
        avatar: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=150&auto=format&fit=crop&q=80"
      };
    }

    setUser(defaultUser);
  };

  const updateUser = (updatedFields) => {
    setUser(prev => {
      const updated = { ...prev, ...updatedFields };
      try {
        localStorage.setItem('kisan_user', JSON.stringify(updated));
      } catch (e) {
        console.warn('Failed to persist user in localStorage', e);
      }
      return updated;
    });
  };

  const logout = () => {
    setRole(null);
    setUser(null);
    localStorage.removeItem('kisan_role');
    localStorage.removeItem('kisan_user');
  };

  return (
    <AuthContext.Provider value={{ role, user, language, setLanguage, t, translateCrop, translateCategory, translateUnit, loginAs, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
