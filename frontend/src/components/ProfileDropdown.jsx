import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  User, 
  HelpCircle, 
  LogOut, 
  ChevronDown, 
  CheckCircle2, 
  Headphones, 
  ShieldCheck, 
  PhoneCall, 
  Mail, 
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { MyDetailsModal } from './MyDetailsModal';
import { HelpSupportModal } from './HelpSupportModal';

export const ProfileDropdown = ({ role, compact = false }) => {
  const { user, logout, t } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const dropdownRef = useRef(null);

  // Click outside and Escape key handler
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleLogout = () => {
    setIsOpen(false);
    logout();
    navigate('/');
  };

  const roleMeta = {
    farmer: {
      title: "Farmer",
      badge: "Verified Producer",
      color: "bg-green-100 text-green-800 border-green-200"
    },
    consumer: {
      title: "Consumer",
      badge: "Direct Buyer",
      color: "bg-blue-100 text-blue-800 border-blue-200"
    },
    exporter: {
      title: "Exporter",
      badge: "Institutional B2B",
      color: "bg-amber-100 text-amber-800 border-amber-200"
    }
  };

  const meta = roleMeta[role] || roleMeta.farmer;

  return (
    <>
      <div className="relative inline-block text-left" ref={dropdownRef}>
        {/* Profile Trigger Button */}
        <button
          type="button"
          onClick={() => setIsOpen(prev => !prev)}
          className={`flex items-center gap-2 p-1.5 sm:px-3 sm:py-2 rounded-xl border transition-all duration-150 outline-none cursor-pointer ${
            isOpen 
              ? 'bg-green-50 border-green-300 ring-2 ring-green-500/20 shadow-xs' 
              : 'bg-white hover:bg-gray-50 border-gray-200 shadow-2xs hover:border-gray-300'
          }`}
          aria-expanded={isOpen}
          aria-haspopup="true"
        >
          {/* User Avatar */}
          {user?.avatar ? (
            <img 
              src={user.avatar} 
              alt={user.name || user.companyName} 
              className="w-8 h-8 rounded-full object-cover border border-gray-200 shadow-2xs" 
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-green-100 text-green-800 font-bold text-xs flex items-center justify-center border border-green-200 shadow-2xs">
              {(user?.name || user?.companyName || 'U').charAt(0)}
            </div>
          )}

          {/* Name & Location (Hidden on compact/mobile) */}
          <div className="text-left hidden md:block">
            <div className="flex items-center gap-1">
              <span className="text-xs font-bold text-gray-900 leading-tight">
                {user?.name || user?.companyName || 'Kisan User'}
              </span>
              <CheckCircle2 className="w-3.5 h-3.5 text-green-600 shrink-0" />
            </div>
            <p className="text-[10px] text-gray-400 font-medium leading-tight">
              {user?.village || user?.city || 'Verified'}
            </p>
          </div>

          <ChevronDown className={`w-3.5 h-3.5 text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180 text-green-700' : ''}`} />
        </button>

        {/* Dropdown Menu */}
        {isOpen && (
          <div 
            className="absolute right-0 mt-2 w-72 sm:w-80 bg-white rounded-2xl shadow-2xl border border-gray-200/90 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150 origin-top-right divide-y divide-gray-100"
            role="menu"
          >
            {/* User Profile Header in Dropdown */}
            <div className="p-4 bg-gradient-to-br from-gray-50 to-white">
              <div className="flex items-center gap-3">
                {user?.avatar ? (
                  <img 
                    src={user.avatar} 
                    alt={user.name || user.companyName} 
                    className="w-10 h-10 rounded-full object-cover border border-gray-200 shadow-xs" 
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-green-100 text-green-800 font-bold text-sm flex items-center justify-center border border-green-200 shadow-xs">
                    {(user?.name || user?.companyName || 'U').charAt(0)}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1">
                    <h4 className="text-xs font-bold text-gray-900 truncate">
                      {user?.name || user?.companyName || 'Kisan User'}
                    </h4>
                    <CheckCircle2 className="w-3.5 h-3.5 text-green-600 shrink-0" />
                  </div>
                  <p className="text-[11px] text-gray-500 truncate">
                    {user?.phone || user?.email || 'Verified Member'}
                  </p>
                  <span className={`mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border ${meta.color}`}>
                    {meta.title} • {meta.badge}
                  </span>
                </div>
              </div>
            </div>

            {/* Menu Options */}
            <div className="p-2 space-y-1">
              {/* Option 1: My Details */}
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  setShowDetailsModal(true);
                }}
                className="w-full flex items-start gap-3 p-3 rounded-xl hover:bg-green-50/60 text-left transition-colors group cursor-pointer"
                role="menuitem"
              >
                <div className="w-9 h-9 rounded-xl bg-green-100 text-green-700 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <User className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <h5 className="text-xs font-bold text-gray-900 group-hover:text-green-800 flex items-center justify-between">
                    <span>My Details (मेरे विवरण)</span>
                    <span className="text-[10px] text-green-600 font-semibold opacity-0 group-hover:opacity-100 transition-opacity">View →</span>
                  </h5>
                  <p className="text-[11px] text-gray-500 mt-0.5 leading-snug">
                    View & update your profile, contact number, farm size, address & account credentials
                  </p>
                </div>
              </button>

              {/* Option 2: Help / Support */}
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  setShowHelpModal(true);
                }}
                className="w-full flex items-start gap-3 p-3 rounded-xl hover:bg-blue-50/60 text-left transition-colors group cursor-pointer"
                role="menuitem"
              >
                <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <Headphones className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h5 className="text-xs font-bold text-gray-900 group-hover:text-blue-800">
                      Help / Support (सहायता और समर्थन)
                    </h5>
                    <span className="text-[10px] text-blue-600 font-semibold opacity-0 group-hover:opacity-100 transition-opacity">Help →</span>
                  </div>
                  <p className="text-[11px] text-gray-500 mt-0.5 leading-snug">
                    App FAQs, 24x7 toll-free helpline (1800-889-7388) & company email support
                  </p>
                </div>
              </button>
            </div>

            {/* Quick Contact Helpline Info in Dropdown */}
            <div className="px-4 py-2.5 bg-gray-50/80 text-[11px] text-gray-500 flex items-center justify-between">
              <span className="flex items-center gap-1 font-semibold text-green-800">
                <PhoneCall className="w-3 h-3 text-green-600" />
                <span>1800-889-7388</span>
              </span>
              <span className="text-[10px] text-gray-400">Toll-Free Helpline</span>
            </div>

            {/* Logout / Switch Role Option */}
            <div className="p-2">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                role="menuitem"
              >
                <LogOut className="w-4 h-4" />
                <span>{t('switchRole', 'Switch Role / Exit')}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Embedded Modals */}
      <MyDetailsModal 
        isOpen={showDetailsModal} 
        onClose={() => setShowDetailsModal(false)} 
      />

      <HelpSupportModal 
        isOpen={showHelpModal} 
        onClose={() => setShowHelpModal(false)} 
      />
    </>
  );
};
