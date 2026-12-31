import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Sprout, 
  ShoppingBag, 
  Building2, 
  ArrowRight, 
  CheckCircle2, 
  ShieldCheck, 
  Phone, 
  Languages, 
  FileCheck, 
  Loader2, 
  AlertCircle 
} from 'lucide-react';
import { Modal } from '../components/Modal';
import { NotificationPopover } from '../components/NotificationPopover';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const LandingPage = () => {
  const navigate = useNavigate();
  const { loginAs, setLanguage, language, t } = useAuth();
  const { showToast } = useToast();

  // Active role signup modal
  const [activeModal, setActiveModal] = useState(null); // 'farmer' | 'consumer' | 'exporter' | null

  // ---------------------------------------------
  // Farmer Signup State
  // ---------------------------------------------
  const [farmerStep, setFarmerStep] = useState(1); // 1: Mobile & OTP, 2: Language, 3: KYC Verification
  const [farmerPhone, setFarmerPhone] = useState('9822145012');
  const [farmerPhoneError, setFarmerPhoneError] = useState('');
  const [farmerOtp, setFarmerOtp] = useState('1234');
  const [selectedLanguage, setSelectedLang] = useState(language || 'Hindi');
  const [kycType, setKycType] = useState('PM-KISAN');
  const [kycNumber, setKycNumber] = useState('PMK-MH-2026-99214');
  const [farmerVerifying, setFarmerVerifying] = useState(false);
  const [farmerVerified, setFarmerVerified] = useState(false);

  // ---------------------------------------------
  // Consumer Signup State
  // ---------------------------------------------
  const [consumerStep, setConsumerStep] = useState(1); // 1: Method (Google or OTP), 2: Language
  const [consumerPhone, setConsumerPhone] = useState('9811233445');
  const [consumerPhoneError, setConsumerPhoneError] = useState('');
  const [consumerOtp, setConsumerOtp] = useState('1234');
  const [consumerMethod, setConsumerMethod] = useState(null); // 'google' | 'otp'

  // Phone input helpers: only digits allowed, exactly 10 digits
  const handlePhoneChange = (val, setPhone, setError) => {
    // Only numbers (0-9) allowed
    const digitsOnly = val.replace(/\D/g, '');
    // Limit to max 10 digits
    const limited = digitsOnly.slice(0, 10);
    setPhone(limited);

    if (limited.length === 0) {
      setError('Mobile number is required');
    } else if (limited.length < 10) {
      setError(`Mobile number must be exactly 10 digits (${limited.length}/10)`);
    } else {
      setError('');
    }
  };

  const handlePhoneKeyDown = (e) => {
    // Allow navigation and edit control keys
    if (
      ['Backspace', 'Tab', 'Delete', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'Enter'].includes(e.key) ||
      (e.ctrlKey || e.metaKey)
    ) {
      return;
    }
    // Block non-digit keys
    if (!/^[0-9]$/.test(e.key)) {
      e.preventDefault();
    }
  };

  // ---------------------------------------------
  // Exporter Signup State
  // ---------------------------------------------
  const [exporterCompany, setExporterCompany] = useState('Bharat Agro Exports Ltd');
  const [exporterGst, setExporterGst] = useState('27AAACB1234A1Z5');
  const [gstError, setGstError] = useState('');
  const [exporterVerifying, setExporterVerifying] = useState(false);
  const [exporterVerified, setExporterVerified] = useState(false);

  const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

  const languages = [
    { name: 'Hindi', native: 'हिंदी' },
    { name: 'Marathi', native: 'मराठी' },
    { name: 'Tamil', native: 'தமிழ்' },
    { name: 'Telugu', native: 'తెలుగు' },
    { name: 'Punjabi', native: 'ਪੰਜਾਬੀ' },
    { name: 'English', native: 'English' },
  ];

  // ---------------------------------------------
  // Farmer Handlers
  // ---------------------------------------------
  const handleFarmerOtpVerify = (e) => {
    e.preventDefault();
    if (farmerPhone.length !== 10) {
      setFarmerPhoneError("Mobile number must be exactly 10 digits");
      showToast("Please enter a valid 10-digit mobile number", "error");
      return;
    }
    setFarmerPhoneError('');
    setFarmerStep(2); // move to language
  };

  const handleFarmerLanguageSelect = (lang) => {
    setSelectedLang(lang);
    setLanguage(lang);
    setFarmerStep(3); // move to verification
  };

  const handleFarmerVerifyKyc = () => {
    setFarmerVerifying(true);
    setTimeout(() => {
      setFarmerVerifying(false);
      setFarmerVerified(true);
      showToast("Identity verified successfully! Welcome to Kisan Setu.");

      setTimeout(() => {
        loginAs('farmer', {
          phone: `+91 ${farmerPhone}`,
          language: selectedLanguage,
          verificationType: kycType
        });
        setActiveModal(null);
        navigate('/farmer/dashboard');
      }, 1000);
    }, 1500);
  };

  // ---------------------------------------------
  // Consumer Handlers
  // ---------------------------------------------
  const handleConsumerGoogle = () => {
    setConsumerMethod('google');
    setConsumerStep(2); // move to language selection
  };

  const handleConsumerOtpVerify = (e) => {
    e.preventDefault();
    if (consumerPhone.length !== 10) {
      setConsumerPhoneError("Mobile number must be exactly 10 digits");
      showToast("Please enter a valid 10-digit mobile number", "error");
      return;
    }
    setConsumerPhoneError('');
    setConsumerStep(2); // move to language
  };

  const handleConsumerLanguageSelect = (lang) => {
    setSelectedLang(lang);
    setLanguage(lang);
    showToast("Signed in as Consumer! Welcome to the Fresh Marketplace.");
    loginAs('consumer', {
      phone: `+91 ${consumerPhone}`,
      language: lang
    });
    setActiveModal(null);
    navigate('/consumer/marketplace');
  };

  // ---------------------------------------------
  // Exporter Handlers
  // ---------------------------------------------
  const handleExporterSubmit = (e) => {
    e.preventDefault();
    const cleanGst = exporterGst.trim().toUpperCase();

    if (!gstRegex.test(cleanGst)) {
      setGstError("Invalid GST format. Must be 15 characters (e.g. 27AAACB1234A1Z5)");
      return;
    }

    setGstError('');
    setExporterVerifying(true);

    setTimeout(() => {
      setExporterVerifying(false);
      setExporterVerified(true);
      showToast("GST Verified ✓! Exporter portal unlocked.");

      setTimeout(() => {
        loginAs('exporter', {
          companyName: exporterCompany,
          gstNumber: cleanGst,
          language: selectedLanguage
        });
        setActiveModal(null);
        navigate('/exporter/orders');
      }, 1000);
    }, 1500);
  };

  const resetModals = () => {
    setActiveModal(null);
    setFarmerStep(1);
    setFarmerVerified(false);
    setFarmerVerifying(false);
    setFarmerPhoneError('');
    setConsumerStep(1);
    setConsumerMethod(null);
    setConsumerPhoneError('');
    setExporterVerifying(false);
    setExporterVerified(false);
    setGstError('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50/50 via-white to-gray-50 flex flex-col justify-between">
      {/* Top Header */}
      <header className="w-full border-b border-gray-100 bg-white/80 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-green-700 to-green-500 flex items-center justify-center text-white shadow-md shadow-green-600/20">
              <Sprout className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-gray-900 tracking-tight">
                Kisan <span className="text-green-600">Setu</span>
              </h1>
              <p className="text-xs font-medium text-gray-500">{t('hackathonTag', 'Smart India Hackathon 2026 • SIH26033')}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800 border border-green-200">
              {t('prototypeMode', 'Prototype Mode • Simulated Auth')}
            </span>

            {/* Global Notification Bell */}
            <NotificationPopover role="farmer" />

            {/* Global Language Selector Dropdown */}
            <div className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-xl border border-gray-200 shadow-2xs hover:border-green-400 transition-colors">
              <Languages className="w-4 h-4 text-green-600" />
              <select
                value={language}
                onChange={(e) => {
                  setLanguage(e.target.value);
                  setSelectedLang(e.target.value);
                }}
                className="text-xs font-bold text-gray-800 bg-transparent focus:outline-none cursor-pointer"
                title={t('selectLanguage', 'Language / भाषा')}
              >
                {languages.map((l) => (
                  <option key={l.name} value={l.name}>
                    {l.native} ({l.name})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-6 py-12 lg:py-16 flex-1 flex flex-col justify-center">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-green-50 border border-green-200/80 text-green-700 text-xs font-semibold mb-6 shadow-xs">
            <ShieldCheck className="w-4 h-4" />
            {t('heroBadge', 'Hyperlocal Farmer-to-Market Unified Ecosystem')}
          </div>
          <h2 className="text-4xl sm:text-5xl font-extrabold text-gray-900 tracking-tight leading-tight">
            {t('heroTitle', "Farmer's Bridge to")}{" "}
            <span className="text-green-600">{t('heroTitleHighlight', 'Direct Markets')}</span>
          </h2>
          <p className="mt-4 text-lg text-gray-600 leading-relaxed font-normal">
            {t('heroSubtitle', 'Eliminating middlemen through transparent logistics pricing, voice-enabled vernacular crop listings, AI-backed mandi intelligence, and direct institutional procurement.')}
          </p>
        </div>

        {/* 3 Role Selection Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto w-full">
          {/* Card 1: Farmer */}
          <div 
            onClick={() => { resetModals(); setActiveModal('farmer'); }}
            className="group relative bg-white rounded-3xl p-8 border-2 border-gray-100 hover:border-green-500 shadow-sm hover:shadow-xl hover:shadow-green-500/10 transition-all duration-200 cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="w-16 h-16 rounded-2xl bg-green-50 text-green-600 flex items-center justify-center mb-6 group-hover:scale-105 transition-transform">
                <Sprout className="w-8 h-8" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-green-600">{t('roleProducer', 'Producers')}</span>
              <h3 className="text-2xl font-bold text-gray-900 mt-1 mb-2">{t('roleFarmerTitle', 'Farmer')}</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                {t('roleFarmerDesc', 'Sell harvest directly, access live Mandi & MSP intelligence, and list produce by speaking in your native language.')}
              </p>
            </div>
            <div className="mt-8 pt-4 border-t border-gray-50 flex items-center justify-between text-green-600 font-semibold text-sm group-hover:translate-x-1 transition-transform">
              <span>{t('enterFarmerPortal', 'Enter Farmer Portal')}</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>

          {/* Card 2: Consumer */}
          <div 
            onClick={() => { resetModals(); setActiveModal('consumer'); }}
            className="group relative bg-white rounded-3xl p-8 border-2 border-gray-100 hover:border-blue-500 shadow-sm hover:shadow-xl hover:shadow-blue-500/10 transition-all duration-200 cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-6 group-hover:scale-105 transition-transform">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600">{t('roleBuyer', 'Direct Buyers')}</span>
              <h3 className="text-2xl font-bold text-gray-900 mt-1 mb-2">{t('roleConsumerTitle', 'Consumer')}</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                {t('roleConsumerDesc', 'Order fresh produce from verified local farmers with 100% transparent base and logistics cost breakdowns.')}
              </p>
            </div>
            <div className="mt-8 pt-4 border-t border-gray-50 flex items-center justify-between text-blue-600 font-semibold text-sm group-hover:translate-x-1 transition-transform">
              <span>{t('browseMarketplace', 'Browse Marketplace')}</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>

          {/* Card 3: Exporter */}
          <div 
            onClick={() => { resetModals(); setActiveModal('exporter'); }}
            className="group relative bg-white rounded-3xl p-8 border-2 border-gray-100 hover:border-amber-500 shadow-sm hover:shadow-xl hover:shadow-amber-500/10 transition-all duration-200 cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-6 group-hover:scale-105 transition-transform">
                <Building2 className="w-8 h-8" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-600">{t('roleInstitutional', 'Institutional')}</span>
              <h3 className="text-2xl font-bold text-gray-900 mt-1 mb-2">{t('roleExporterTitle', 'Exporter')}</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                {t('roleExporterDesc', 'Publish high-volume commodity requirements, review matched farmer bids, and procure export-grade batches.')}
              </p>
            </div>
            <div className="mt-8 pt-4 border-t border-gray-50 flex items-center justify-between text-amber-600 font-semibold text-sm group-hover:translate-x-1 transition-transform">
              <span>{t('postBuyingDemand', 'Post Buying Demand')}</span>
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-gray-200 bg-white py-6 text-center text-xs text-gray-500">
        <p>© 2026 Kisan Setu • Built for Smart India Hackathon 2026 (Problem Statement SIH26033)</p>
      </footer>

      {/* ─────────────────────────────────────────────────────────────
          1. FARMER SIGNUP MODAL
          Step 1: Mobile & Prefilled OTP 1234
          Step 2: Preferred Language 3-column grid
          Step 3: Verification (Aadhaar / KCC / PM-KISAN, 1.5s simulated loading, Verified ✓ badge)
      ───────────────────────────────────────────────────────────── */}
      <Modal 
        isOpen={activeModal === 'farmer'} 
        onClose={resetModals} 
        title={
          farmerStep === 1 ? t('modalFarmerLogin', "Farmer Sign In / Registration") :
          farmerStep === 2 ? t('modalSelectLang', "Select Preferred Language") :
          t('modalFarmerKyc', "Farmer Identity Verification")
        }
      >
        {farmerStep === 1 && (
          <form onSubmit={handleFarmerOtpVerify} className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  {t('mobileNumber', 'Mobile Number')}
                </label>
                <span className={`text-[11px] font-mono font-bold ${
                  farmerPhone.length === 10 ? 'text-green-600' : 'text-gray-400'
                }`}>
                  {farmerPhone.length}/10 digits
                </span>
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-sm font-semibold text-gray-500 pointer-events-none">
                  +91
                </span>
                <input
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]{10}"
                  maxLength={10}
                  value={farmerPhone}
                  onKeyDown={handlePhoneKeyDown}
                  onChange={(e) => handlePhoneChange(e.target.value, setFarmerPhone, setFarmerPhoneError)}
                  className={`w-full pl-12 pr-4 py-2.5 rounded-xl border text-sm font-medium tracking-wide transition-colors ${
                    farmerPhoneError
                      ? 'border-red-400 focus:ring-2 focus:ring-red-400 focus:border-red-400 bg-red-50/20'
                      : farmerPhone.length === 10
                      ? 'border-green-400 focus:ring-2 focus:ring-green-500 focus:border-green-500 bg-green-50/10 text-gray-900'
                      : 'border-gray-300 focus:ring-2 focus:ring-green-500 focus:border-green-500 text-gray-900'
                  }`}
                  placeholder="Enter 10-digit mobile number"
                  required
                />
              </div>
              {farmerPhoneError ? (
                <p className="text-xs text-red-600 mt-1.5 font-medium flex items-center gap-1">
                  <span>⚠</span> {farmerPhoneError}
                </p>
              ) : farmerPhone.length === 10 ? (
                <p className="text-xs text-green-700 mt-1 font-medium flex items-center gap-1">
                  <span>✓</span> Valid 10-digit mobile number
                </p>
              ) : (
                <p className="text-[11px] text-gray-400 mt-1">
                  Must be exactly 10 digits (numbers only, no spaces or letters)
                </p>
              )}
            </div>

            <div className="p-3.5 bg-green-50/70 border border-green-100 rounded-xl">
              <label className="block text-xs font-semibold text-green-900 mb-1">
                {t('enterOtp', '4-Digit OTP (Simulated for Prototype)')}
              </label>
              <input
                type="text"
                value={farmerOtp}
                onChange={(e) => setFarmerOtp(e.target.value.replace(/\D/g, '').slice(0, 4))}
                maxLength={4}
                className="w-full tracking-widest text-center text-lg font-bold py-2 rounded-lg border border-green-300 bg-white text-green-800"
              />
              <p className="text-[11px] text-green-700 mt-1.5">
                {t('demoOtpNotice', 'Pre-filled with dummy OTP "1234". No real SMS sent.')}
              </p>
            </div>

            <button
              type="submit"
              disabled={farmerPhone.length !== 10}
              className={`w-full py-3 rounded-xl font-semibold text-sm transition-all shadow-md ${
                farmerPhone.length === 10
                  ? 'bg-green-600 hover:bg-green-700 text-white shadow-green-600/20 cursor-pointer'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none'
              }`}
            >
              {t('verifyContinue', 'Verify & Continue')}
            </button>
          </form>
        )}

        {farmerStep === 2 && (
          <div className="space-y-4">
            <p className="text-xs text-gray-600">
              {t('chooseLangSub', 'Choose the language you are most comfortable speaking and reading in:')}
            </p>
            <div className="grid grid-cols-3 gap-3">
              {languages.map((lang) => (
                <button
                  key={lang.name}
                  type="button"
                  onClick={() => handleFarmerLanguageSelect(lang.name)}
                  className={`p-3 rounded-xl border text-center transition-all ${
                    selectedLanguage === lang.name
                      ? 'border-green-600 bg-green-50 text-green-900 font-bold shadow-xs'
                      : 'border-gray-200 hover:border-gray-300 bg-white text-gray-700'
                  }`}
                >
                  <p className="text-sm font-semibold">{lang.name}</p>
                  <p className="text-xs text-gray-500">{lang.native}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {farmerStep === 3 && (
          <div className="space-y-4">
            <p className="text-xs text-gray-600">
              {t('selectKycType', 'Select your government agricultural verification method to earn the verified farmer badge:')}
            </p>

            <div className="space-y-2">
              {[
                { id: "Aadhaar e-KYC", title: t('aadhaarNumber', "Aadhaar e-KYC"), desc: "Simulated instant biometric KYC" },
                { id: "KCC", title: t('kccNumber', "Kisan Credit Card Number"), desc: "Linked bank crop credit limit" },
                { id: "PM-KISAN", title: t('pmKisanId', "PM-KISAN Registration"), desc: "Farmer welfare beneficiary ID" }
              ].map((m) => (
                <div
                  key={m.id}
                  onClick={() => setKycType(m.id)}
                  className={`p-3 rounded-xl border cursor-pointer transition-colors flex items-center justify-between ${
                    kycType === m.id
                      ? 'border-green-600 bg-green-50/50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{m.title}</p>
                    <p className="text-xs text-gray-500">{m.desc}</p>
                  </div>
                  <input
                    type="radio"
                    name="kyc"
                    checked={kycType === m.id}
                    onChange={() => setKycType(m.id)}
                    className="text-green-600 focus:ring-green-500"
                  />
                </div>
              ))}
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                {t('registrationNumber', 'ID / Registration Number')} ({kycType})
              </label>
              <input
                type="text"
                value={kycNumber}
                onChange={(e) => setKycNumber(e.target.value)}
                placeholder={`Enter ${kycType} reference`}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-green-500 text-gray-900"
              />
              <p className="text-[11px] text-gray-400 mt-1">
                Accepts any dummy input. Real identity data is never stored in prototype.
              </p>
            </div>

            {farmerVerified ? (
              <div className="p-4 rounded-xl bg-green-100 border border-green-300 flex items-center justify-center gap-2 text-green-800 font-bold text-sm">
                <CheckCircle2 className="w-5 h-5" />
                <span>{t('verifiedSuccess', 'Verified ✓ — Redirecting to Dashboard...')}</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleFarmerVerifyKyc}
                disabled={farmerVerifying}
                className="w-full py-3 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 shadow-md shadow-green-600/20"
              >
                {farmerVerifying ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{t('verifyingGovt', 'Verifying with Government Portal (1.5s)...')}</span>
                  </>
                ) : (
                  <span>{t('verifyAndEnter', 'Verify Identity & Open Dashboard')}</span>
                )}
              </button>
            )}
          </div>
        )}
      </Modal>

      {/* ─────────────────────────────────────────────────────────────
          2. CONSUMER SIGNUP MODAL
          Option 1: Continue with Google (simulate instant navigate)
          Option 2: Mobile + OTP (prefilled '1234') -> Language -> Dashboard
      ───────────────────────────────────────────────────────────── */}
      <Modal
        isOpen={activeModal === 'consumer'}
        onClose={resetModals}
        title={consumerStep === 1 ? t('modalConsumerLogin', "Consumer Sign In") : t('modalSelectLang', "Select Preferred Language")}
      >
        {consumerStep === 1 && (
          <div className="space-y-4">
            {/* Google Option */}
            <button
              onClick={handleConsumerGoogle}
              type="button"
              className="w-full py-3 px-4 rounded-xl border-2 border-gray-200 hover:border-gray-300 bg-white hover:bg-gray-50 flex items-center justify-center gap-3 font-semibold text-sm text-gray-800 transition-colors shadow-xs"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
              </svg>
              <span>{t('continueGoogle', 'Continue with Google (Simulated)')}</span>
            </button>

            <div className="relative flex items-center justify-center my-4">
              <div className="border-t border-gray-200 w-full" />
              <span className="bg-white px-3 text-xs font-semibold uppercase text-gray-400">{t('orPhoneOtp', 'or with mobile')}</span>
              <div className="border-t border-gray-200 w-full" />
            </div>

            {/* Mobile + OTP Option */}
            <form onSubmit={handleConsumerOtpVerify} className="space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    {t('mobileNumber', 'Mobile Number')}
                  </label>
                  <span className={`text-[11px] font-mono font-bold ${
                    consumerPhone.length === 10 ? 'text-blue-600' : 'text-gray-400'
                  }`}>
                    {consumerPhone.length}/10 digits
                  </span>
                </div>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-sm font-semibold text-gray-500 pointer-events-none">
                    +91
                  </span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    pattern="[0-9]{10}"
                    maxLength={10}
                    value={consumerPhone}
                    onKeyDown={handlePhoneKeyDown}
                    onChange={(e) => handlePhoneChange(e.target.value, setConsumerPhone, setConsumerPhoneError)}
                    className={`w-full pl-12 pr-4 py-2.5 rounded-xl border text-sm font-medium tracking-wide transition-colors ${
                      consumerPhoneError
                        ? 'border-red-400 focus:ring-2 focus:ring-red-400 focus:border-red-400 bg-red-50/20'
                        : consumerPhone.length === 10
                        ? 'border-blue-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-blue-50/10 text-gray-900'
                        : 'border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900'
                    }`}
                    placeholder="Enter 10-digit mobile number"
                    required
                  />
                </div>
                {consumerPhoneError ? (
                  <p className="text-xs text-red-600 mt-1 font-medium flex items-center gap-1">
                    <span>⚠</span> {consumerPhoneError}
                  </p>
                ) : consumerPhone.length === 10 ? (
                  <p className="text-xs text-blue-700 mt-1 font-medium flex items-center gap-1">
                    <span>✓</span> Valid 10-digit mobile number
                  </p>
                ) : (
                  <p className="text-[11px] text-gray-400 mt-1">
                    Must be exactly 10 digits (numbers only, no spaces or letters)
                  </p>
                )}
              </div>

              <div className="p-3 bg-blue-50/70 border border-blue-100 rounded-xl">
                <label className="block text-xs font-semibold text-blue-900 mb-1">
                  {t('enterOtp', '4-Digit OTP (Simulated)')}
                </label>
                <input
                  type="text"
                  value={consumerOtp}
                  onChange={(e) => setConsumerOtp(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  maxLength={4}
                  className="w-full tracking-widest text-center text-lg font-bold py-1.5 rounded-lg border border-blue-300 bg-white text-blue-800"
                />
              </div>

              <button
                type="submit"
                disabled={consumerPhone.length !== 10}
                className={`w-full py-2.5 rounded-xl font-semibold text-sm transition-all shadow-md ${
                  consumerPhone.length === 10
                    ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-600/20 cursor-pointer'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none'
                }`}
              >
                {t('verifyContinue', 'Verify & Continue')}
              </button>
            </form>
          </div>
        )}

        {consumerStep === 2 && (
          <div className="space-y-4">
            <p className="text-xs text-gray-600">{t('chooseLangSub', 'Select your preferred display language:')}</p>
            <div className="grid grid-cols-3 gap-3">
              {languages.map((lang) => (
                <button
                  key={lang.name}
                  type="button"
                  onClick={() => handleConsumerLanguageSelect(lang.name)}
                  className="p-3 rounded-xl border border-gray-200 hover:border-blue-500 hover:bg-blue-50 text-center transition-all text-gray-800 font-medium text-sm"
                >
                  <p className="font-semibold">{lang.name}</p>
                  <p className="text-xs text-gray-500">{lang.native}</p>
                </button>
              ))}
            </div>
          </div>
        )}
      </Modal>

      {/* ─────────────────────────────────────────────────────────────
          3. EXPORTER SIGNUP MODAL
          Company name input, GST input with regex validation:
          ^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$
          Simulate 1.5s verification loading -> "GST Verified ✓"
      ───────────────────────────────────────────────────────────── */}
      <Modal
        isOpen={activeModal === 'exporter'}
        onClose={resetModals}
        title={t('modalExporterLogin', "Exporter / Bulk Buyer Verification")}
      >
        <form onSubmit={handleExporterSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
              {t('companyName', 'Company / Firm Name')}
            </label>
            <input
              type="text"
              value={exporterCompany}
              onChange={(e) => setExporterCompany(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-amber-500 text-sm font-medium"
              placeholder="e.g. Bharat Agro Exports Ltd"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
              {t('gstinNumber', 'GST Number (15 Digits)')}
            </label>
            <input
              type="text"
              value={exporterGst}
              onChange={(e) => {
                setExporterGst(e.target.value.toUpperCase());
                if (gstError) setGstError('');
              }}
              maxLength={15}
              className={`w-full px-3.5 py-2.5 font-mono tracking-wide rounded-xl border text-sm uppercase ${
                gstError ? 'border-red-500 bg-red-50/50' : 'border-gray-300 focus:ring-2 focus:ring-amber-500'
              }`}
              placeholder="27AAACB1234A1Z5"
              required
            />
            {gstError ? (
              <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {gstError}
              </p>
            ) : (
              <p className="text-[11px] text-gray-400 mt-1">
                Sample format: <span className="font-mono text-gray-600">27AAACB1234A1Z5</span> (State code + PAN + entity + check digit)
              </p>
            )}
          </div>

          {exporterVerified ? (
            <div className="p-4 rounded-xl bg-amber-100 border border-amber-300 flex items-center justify-center gap-2 text-amber-900 font-bold text-sm">
              <CheckCircle2 className="w-5 h-5 text-amber-700" />
              <span>{t('verifiedSuccess', 'GST Verified ✓ — Redirecting to Exporter Portal...')}</span>
            </div>
          ) : (
            <button
              type="submit"
              disabled={exporterVerifying}
              className="w-full py-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 shadow-md shadow-amber-600/20"
            >
              {exporterVerifying ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{t('verifyingGst', 'Validating GSTIN with GSTN Portal (1.5s)...')}</span>
                </>
              ) : (
                <span>{t('verifyGstEnter', 'Verify GST & Enter Portal')}</span>
              )}
            </button>
          )}
        </form>
      </Modal>
    </div>
  );
};
