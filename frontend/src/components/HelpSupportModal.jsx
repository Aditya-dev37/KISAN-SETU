import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  X, 
  HelpCircle, 
  PhoneCall, 
  Mail, 
  MessageSquare, 
  ChevronDown, 
  ChevronUp, 
  Search, 
  Copy, 
  Check, 
  ExternalLink,
  Clock, 
  ShieldCheck, 
  Sparkles, 
  Headphones,
  Send,
  Building2,
  FileQuestion,
  Info
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const HelpSupportModal = ({ isOpen, onClose }) => {
  const { user, role, t } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('contact'); // 'contact' | 'faqs'
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);

  // Quick ticket inquiry form state
  const [ticketData, setTicketData] = useState({
    name: user?.name || user?.companyName || '',
    phone: user?.phone || '',
    category: 'Voice Listing & Auto-fill Help',
    message: ''
  });
  const [ticketSubmitted, setTicketSubmitted] = useState(false);
  const [ticketId, setTicketId] = useState('');

  // FAQ search & active accordion
  const [faqSearch, setFaqSearch] = useState('');
  const [faqCategory, setFaqCategory] = useState('All');
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      const handleEscape = (e) => {
        if (e.key === 'Escape') onClose();
      };
      window.addEventListener('keydown', handleEscape);
      return () => {
        document.body.style.overflow = '';
        window.removeEventListener('keydown', handleEscape);
      };
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const TOLL_FREE_NUMBER = "1800-889-7388";
  const SECONDARY_HELPLINE = "1800-180-1551";
  const SUPPORT_EMAIL = "kisansetusupport@gmail.com";

  const handleCopy = (text, type) => {
    navigator.clipboard.writeText(text);
    if (type === 'email') {
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } else {
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 2000);
    }
    showToast?.(`Copied ${text} to clipboard`);
  };

  const handleTicketSubmit = (e) => {
    e.preventDefault();
    if (!ticketData.message.trim()) {
      showToast?.("Please write your query message", "error");
      return;
    }
    const generatedId = `KS-HELP-${Math.floor(1000 + Math.random() * 9000)}`;
    setTicketId(generatedId);
    setTicketSubmitted(true);
    showToast?.(`Support ticket ${generatedId} registered!`);
  };

  const faqs = [
    {
      q: "How does Voice Listing work in regional languages?",
      category: "Farmer",
      a: "Tap the 'Voice Listing' option or mic button, choose your preferred language (Hindi, Marathi, Punjabi, Tamil, Telugu, English), and speak your produce details naturally (e.g. '50 quintal wheat harvested yesterday, price 2400 per quintal'). Our AI listens, transcribes, and automatically populates the form after a 4-second pause."
    },
    {
      q: "How does 100% transparent pricing without middlemen work?",
      category: "General",
      a: "On Kisan Setu, farmers set their exact farmgate base price. Transport and logistics charges are calculated dynamically based on real distance (e.g. ₹3/kg for 10km). Direct consumers and exporters pay this exact transparent sum with zero hidden agent or broker commissions."
    },
    {
      q: "Where do live Mandi Prices and MSP figures come from?",
      category: "Farmer",
      a: "Our data engine integrates official Agmarknet and APMC daily market reports across Maharashtra, Punjab, Karnataka, Madhya Pradesh, and other states. MSP rates are referenced directly from the Commission for Agricultural Costs and Prices (CACP) for the current marketing season."
    },
    {
      q: "How are orders placed and delivered to consumers?",
      category: "Consumer",
      a: "When a consumer orders fresh produce on the Marketplace, the order is routed directly to the verified local farmer. The farmer harvests and packs the produce, and our integrated rural logistics partner picks it up for doorstep delivery within the scheduled transit window."
    },
    {
      q: "How do farmers receive payment for their crop?",
      category: "Farmer",
      a: "Payments are credited directly to your Aadhaar-linked bank account or UPI ID via Direct Benefit Transfer (DBT) as soon as the logistics partner verifies consignment pickup or delivery confirmation."
    },
    {
      q: "How do bulk demand tenders operate for exporters and institutional buyers?",
      category: "Exporter",
      a: "Exporters can post specific quantity demands (e.g. 50 MT Basmati Rice or 20 MT Red Onion) with quality specifications. Local farmers and FPOs receive instant notifications and can submit competitive quotes directly."
    },
    {
      q: "What should I do if I experience an issue with my listing or order?",
      category: "General",
      a: "You can call our 24x7 toll-free helpline at 1800-889-7388 (1800-889-SETU) or email us at kisansetusupport@gmail.com. We provide instant native language assistance."
    }
  ];

  const filteredFaqs = faqs.filter(f => {
    if (faqCategory !== 'All' && f.category !== faqCategory && f.category !== 'General') return false;
    if (faqSearch.trim()) {
      const q = faqSearch.toLowerCase();
      return f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q);
    }
    return true;
  });

  return createPortal(
    <div 
      className="fixed inset-0 z-[99999] overflow-y-auto p-3 sm:p-4 md:p-6 flex items-center justify-center bg-black/70 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div 
        className="relative bg-white rounded-2xl sm:rounded-3xl max-w-3xl w-full shadow-2xl border border-gray-100 animate-in zoom-in-95 duration-150 flex flex-col max-h-[88vh] min-h-0 my-auto overflow-hidden z-[100000]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="shrink-0 p-4 sm:p-5 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-green-50 via-white to-green-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-green-100 text-green-700 flex items-center justify-center font-bold shadow-2xs shrink-0">
              <Headphones className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold text-gray-900 leading-tight">
                  Kisan Setu Help & Support
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold bg-green-100 text-green-800 border border-green-200">
                  24x7 Assistance
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-gray-500 mt-0.5">
                सहायता और समर्थन • Official helpline, email support & frequently asked questions
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer shrink-0"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Top Tab Bar */}
        <div className="shrink-0 flex items-center border-b border-gray-100 bg-gray-50/70 px-4 sm:px-6 pt-2 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('contact')}
            className={`flex items-center gap-2 pb-2.5 sm:pb-3 px-3 sm:px-4 text-xs font-bold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'contact'
                ? 'border-green-600 text-green-800'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            <PhoneCall className="w-4 h-4" />
            <span>Contact Support & Helplines (संपर्क सहायता)</span>
          </button>

          <button
            onClick={() => setActiveTab('faqs')}
            className={`flex items-center gap-2 pb-2.5 sm:pb-3 px-3 sm:px-4 text-xs font-bold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'faqs'
                ? 'border-green-600 text-green-800'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            <FileQuestion className="w-4 h-4" />
            <span>FAQs & Guidance (अक्सर पूछे जाने वाले सवाल)</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-5 bg-white">
          {/* ========================================================================= */}
          {/* TAB 1: CONTACT SUPPORT & HELPLINES                                        */}
          {/* ========================================================================= */}
          {activeTab === 'contact' && (
            <div className="space-y-6">
              {/* Top Contact Highlight Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Toll-Free Card */}
                <div className="p-5 rounded-2xl bg-gradient-to-br from-green-50 to-emerald-50/40 border-2 border-green-200/80 shadow-xs relative overflow-hidden flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="w-10 h-10 rounded-xl bg-green-600 text-white flex items-center justify-center shadow-md shadow-green-600/20">
                        <PhoneCall className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-green-200/70 text-green-800">
                        Toll-Free 24x7
                      </span>
                    </div>

                    <p className="text-xs font-semibold text-gray-500">National Kisan Toll-Free Helpline</p>
                    <h4 className="text-xl font-black text-gray-900 mt-1 tracking-tight">
                      {TOLL_FREE_NUMBER}
                    </h4>
                    <p className="text-[11px] font-bold text-green-700 mt-0.5">
                      (1800-889-SETU)
                    </p>

                    <p className="text-[11px] text-gray-600 mt-2 leading-relaxed">
                      Free assistance in Hindi, Marathi, Tamil, Telugu, Punjabi, Bengali & English.
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-green-200/60 flex items-center gap-2">
                    <a
                      href={`tel:${TOLL_FREE_NUMBER.replace(/[^0-9]/g, '')}`}
                      className="flex-1 py-2 px-3 rounded-xl bg-green-600 hover:bg-green-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition-all text-center"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>Call Helpline</span>
                    </a>
                    <button
                      onClick={() => handleCopy(TOLL_FREE_NUMBER, 'phone')}
                      className="p-2 rounded-xl bg-white hover:bg-green-100 text-green-800 border border-green-200 transition-colors"
                      title="Copy Number"
                    >
                      {copiedPhone ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Email Support Card */}
                <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-50 to-sky-50/40 border-2 border-blue-200/80 shadow-xs relative overflow-hidden flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-600/20">
                        <Mail className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-200/70 text-blue-800">
                        Email Support
                      </span>
                    </div>

                    <p className="text-xs font-semibold text-gray-500">Official Company Support Email</p>
                    <h4 className="text-sm sm:text-base font-black text-gray-900 mt-1 truncate">
                      {SUPPORT_EMAIL}
                    </h4>
                    <p className="text-[11px] font-semibold text-blue-700 mt-0.5">
                      Response within 2 hours
                    </p>

                    <p className="text-[11px] text-gray-600 mt-2 leading-relaxed">
                      For grievance redressal, dispute resolution, logistics claims & partnership inquiries.
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-blue-200/60 flex items-center gap-2">
                    <a
                      href={`mailto:${SUPPORT_EMAIL}?subject=Support Request from ${encodeURIComponent(user?.name || 'Kisan Setu User')}`}
                      className="flex-1 py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition-all text-center"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Send Email</span>
                    </a>
                    <button
                      onClick={() => handleCopy(SUPPORT_EMAIL, 'email')}
                      className="p-2 rounded-xl bg-white hover:bg-blue-100 text-blue-800 border border-blue-200 transition-colors"
                      title="Copy Email"
                    >
                      {copiedEmail ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Secondary Helplines Strip */}
              <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-gray-600">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-gray-200 text-gray-700 flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-gray-800">Ministry of Agriculture Helpline: </span>
                    <span className="font-mono font-bold text-green-700">{SECONDARY_HELPLINE}</span>
                    <span className="text-[11px] text-gray-500 block sm:inline sm:ml-2">
                      (Kisan Call Centre • 6:00 AM – 10:00 PM Daily)
                    </span>
                  </div>
                </div>

                <a
                  href={`tel:${SECONDARY_HELPLINE.replace(/[^0-9]/g, '')}`}
                  className="px-3 py-1.5 rounded-lg bg-white border border-gray-300 text-gray-700 font-bold hover:bg-gray-100 self-start sm:self-auto shrink-0"
                >
                  Dial 1551
                </a>
              </div>

              {/* Quick Inquiry / Support Ticket Box */}
              <div className="p-5 rounded-2xl bg-white border border-gray-200 shadow-xs">
                <div className="flex items-center gap-2 mb-3">
                  <MessageSquare className="w-4 h-4 text-green-600" />
                  <h4 className="text-sm font-bold text-gray-900">
                    Raise a Quick Support Ticket (मदद टिकट दर्ज करें)
                  </h4>
                </div>

                {ticketSubmitted ? (
                  <div className="p-5 rounded-xl bg-green-50 border border-green-200 text-center space-y-2">
                    <div className="w-10 h-10 rounded-full bg-green-600 text-white flex items-center justify-center mx-auto">
                      <Check className="w-5 h-5" />
                    </div>
                    <h5 className="text-sm font-bold text-green-900">Ticket Submitted Successfully!</h5>
                    <p className="text-xs text-green-800 font-mono font-bold">
                      Ticket Reference ID: {ticketId}
                    </p>
                    <p className="text-xs text-gray-600 max-w-md mx-auto">
                      Our support officer has received your inquiry and will reach out to you within 2 hours at {ticketData.phone || SUPPORT_EMAIL}.
                    </p>
                    <button
                      onClick={() => {
                        setTicketSubmitted(false);
                        setTicketData(prev => ({ ...prev, message: '' }));
                      }}
                      className="mt-2 text-xs font-bold text-green-700 hover:underline"
                    >
                      Submit another query
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleTicketSubmit} className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1">
                          Your Name
                        </label>
                        <input
                          type="text"
                          value={ticketData.name}
                          onChange={(e) => setTicketData(prev => ({ ...prev, name: e.target.value }))}
                          className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-green-500"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1">
                          Issue Category
                        </label>
                        <select
                          value={ticketData.category}
                          onChange={(e) => setTicketData(prev => ({ ...prev, category: e.target.value }))}
                          className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-green-500 bg-white"
                        >
                          <option value="Voice Listing & Auto-fill Help">Voice Listing & Auto-fill Help</option>
                          <option value="Mandi & MSP Price Discrepancy">Mandi & MSP Price Discrepancy</option>
                          <option value="Order Dispatch & Logistics">Order Dispatch & Logistics</option>
                          <option value="Payment & Bank Credit">Payment & Bank Credit</option>
                          <option value="KYC & Verification">KYC & Verification</option>
                          <option value="General App Support">General App Support</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1">
                        Describe your issue or question *
                      </label>
                      <textarea
                        rows={3}
                        value={ticketData.message}
                        onChange={(e) => setTicketData(prev => ({ ...prev, message: e.target.value }))}
                        placeholder="Explain what happened or what help you need..."
                        className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-green-500"
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white text-xs font-black flex items-center justify-center gap-2 shadow-sm transition-all"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Submit Support Ticket (टिकट भेजें)</span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 2: FAQS & GUIDANCE                                                    */}
          {/* ========================================================================= */}
          {activeTab === 'faqs' && (
            <div className="space-y-4">
              {/* Search & Category Filter */}
              <div className="space-y-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={faqSearch}
                    onChange={(e) => setFaqSearch(e.target.value)}
                    placeholder="Search FAQs by question or keyword (e.g. voice, payment, mandi)..."
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-green-500"
                  />
                  {faqSearch && (
                    <button
                      onClick={() => setFaqSearch('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs"
                    >
                      Clear
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  {['All', 'Farmer', 'Consumer', 'Exporter', 'General'].map(cat => (
                    <button
                      key={cat}
                      onClick={() => setFaqCategory(cat)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                        faqCategory === cat
                          ? 'bg-green-600 text-white shadow-2xs'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* FAQ Accordion List */}
              <div className="divide-y divide-gray-100 border border-gray-200 rounded-2xl overflow-hidden">
                {filteredFaqs.length === 0 ? (
                  <div className="p-8 text-center text-xs text-gray-500">
                    No FAQs matched your search query. Call our toll-free number 1800-889-7388 for instant help.
                  </div>
                ) : (
                  filteredFaqs.map((item, idx) => {
                    const isOpen = expandedFaq === idx;
                    return (
                      <div key={idx} className="transition-colors">
                        <button
                          type="button"
                          onClick={() => setExpandedFaq(isOpen ? null : idx)}
                          className="w-full p-4 text-left flex items-center justify-between gap-3 hover:bg-gray-50/80 transition-colors cursor-pointer"
                        >
                          <span className="text-xs font-bold text-gray-900 leading-snug">
                            {item.q}
                          </span>
                          <span className="p-1 rounded-lg bg-gray-100 text-gray-600 shrink-0">
                            {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                          </span>
                        </button>
                        {isOpen && (
                          <div className="px-4 pb-4 text-xs text-gray-600 leading-relaxed bg-gray-50/50 border-t border-gray-100">
                            <p className="pt-2">{item.a}</p>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="shrink-0 p-3.5 sm:p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
          <span className="flex items-center gap-1.5 font-medium text-[11px] sm:text-xs">
            <ShieldCheck className="w-4 h-4 text-green-600 shrink-0" />
            <span>Kisan Setu Grievance Redressal</span>
          </span>

          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl border border-gray-300 hover:bg-white text-gray-700 font-bold transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};
