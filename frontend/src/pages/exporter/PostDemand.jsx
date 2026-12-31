import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Building2, 
  Send, 
  Loader2, 
  HelpCircle, 
  CheckCircle2, 
  ShieldCheck, 
  FileText, 
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { demandService } from '../../services/demandService';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';

export const PostDemand = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { t } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  const indianStates = [
    "Maharashtra", "Punjab", "Gujarat", "Madhya Pradesh", "Karnataka",
    "Haryana", "Rajasthan", "Uttar Pradesh", "Tamil Nadu", "Andhra Pradesh",
    "Telangana", "Bihar", "West Bengal", "Odisha", "Kerala", "Assam"
  ];

  const commonCrops = [
    "Nashik Red Onion", "Thomson Seedless Grapes", "Traditional Basmati 1121 Rice",
    "Saurashtra Bold Groundnut", "Yellow Soybean (JS-9560)", "Desi Chana (Gram)",
    "Hybrid Tomatoes", "Medium Staple Cotton", "Sharbati Wheat", "Alphonso Mango"
  ];

  const [formData, setFormData] = useState({
    crop: '',
    requiredQuantity: '',
    unit: 'tonne',
    qualityGrade: 'A',
    description: '',
    preferredState: 'Maharashtra',
    preferredDistrict: 'Nashik',
    targetPrice: '',
    minQuantity: '',
    deadline: ''
  });

  const [suggestions, setSuggestions] = useState([]);

  const handleCropInput = (val) => {
    setFormData(prev => ({ ...prev, crop: val }));
    if (val.length > 1) {
      setSuggestions(commonCrops.filter(c => c.toLowerCase().includes(val.toLowerCase())));
    } else {
      setSuggestions([]);
    }
  };

  const handleSelectSuggestion = (cropName) => {
    setFormData(prev => ({ ...prev, crop: cropName }));
    setSuggestions([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await demandService.createDemand({
        ...formData,
        buyerName: "Bharat Agro Exports Ltd",
        buyerType: "Verified Buyer"
      });

      setTimeout(() => {
        setSubmitting(false);
        showToast("Demand posted — farmers in your preferred region will be notified");
        navigate('/exporter/orders');
      }, 1000);
    } catch (err) {
      setSubmitting(false);
      showToast("Failed to publish procurement demand", "error");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-200 mb-2">
          <Building2 className="w-3.5 h-3.5" />
          <span>Exporter Bulk Procurement Desk</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          {t('postDemandTitle', 'List Your Buying Requirement')}
        </h1>
        <p className="text-sm text-gray-500 mt-0.5">
          {t('postDemandSubtitle', 'Publish institutional crop demand with target pricing to receive direct verified farm bids.')}
        </p>
      </div>

      {/* Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Form (7 Cols) */}
        <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-3xl border border-gray-200/80 shadow-xs">
          <form onSubmit={handleSubmit} className="space-y-4 text-sm">
            {/* Crop Name with Autocomplete */}
            <div className="relative">
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Crop / Product Name *
              </label>
              <input
                type="text"
                value={formData.crop}
                onChange={(e) => handleCropInput(e.target.value)}
                placeholder="Type crop name (e.g. Nashik Red Onion)..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm font-medium focus:ring-2 focus:ring-green-500"
                required
              />
              {suggestions.length > 0 && (
                <div className="absolute z-20 top-full left-0 right-0 mt-1 bg-white rounded-xl border border-gray-200 shadow-xl overflow-hidden divide-y divide-gray-100">
                  {suggestions.map((s, i) => (
                    <div
                      key={i}
                      onClick={() => handleSelectSuggestion(s)}
                      className="px-4 py-2.5 hover:bg-green-50 cursor-pointer text-xs font-semibold text-gray-800"
                    >
                      {s}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Required Quantity & Unit in 2 Cols */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Required Volume *
                </label>
                <input
                  type="number"
                  min="1"
                  value={formData.requiredQuantity}
                  onChange={(e) => setFormData(prev => ({ ...prev, requiredQuantity: e.target.value }))}
                  placeholder="e.g. 50"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm font-medium"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Unit
                </label>
                <select
                  value={formData.unit}
                  onChange={(e) => setFormData(prev => ({ ...prev, unit: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm font-medium bg-white"
                >
                  <option value="tonne">tonne</option>
                  <option value="quintal">quintal</option>
                  <option value="kg">kg</option>
                  <option value="dozen">dozen</option>
                </select>
              </div>
            </div>

            {/* Quality Grade Radio */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Quality Grade
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['A', 'B', 'C'].map((grade) => (
                  <label
                    key={grade}
                    className={`p-2.5 rounded-xl border text-center cursor-pointer transition-colors ${
                      formData.qualityGrade === grade
                        ? 'border-green-600 bg-green-50 text-green-900 font-bold'
                        : 'border-gray-200 hover:border-gray-300 text-gray-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name="grade"
                      checked={formData.qualityGrade === grade}
                      onChange={() => setFormData(prev => ({ ...prev, qualityGrade: grade }))}
                      className="sr-only"
                    />
                    <span className="text-xs">Grade {grade}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Specifications Textarea */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Specification / Packaging Notes
              </label>
              <textarea
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Specify size diameter, maximum moisture %, packaging in 25kg mesh bags, export certificates needed..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm"
              />
            </div>

            {/* State & District */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Preferred State
                </label>
                <select
                  value={formData.preferredState}
                  onChange={(e) => setFormData(prev => ({ ...prev, preferredState: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm font-medium bg-white"
                >
                  {indianStates.map(st => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Preferred District
                </label>
                <input
                  type="text"
                  value={formData.preferredDistrict}
                  onChange={(e) => setFormData(prev => ({ ...prev, preferredDistrict: e.target.value }))}
                  placeholder="e.g. Nashik"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm font-medium"
                />
              </div>
            </div>

            {/* Price & Min Quantity */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Expected Purchase Price (₹/quintal) *
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-sm font-bold text-gray-400">
                    ₹
                  </span>
                  <input
                    type="number"
                    value={formData.targetPrice}
                    onChange={(e) => setFormData(prev => ({ ...prev, targetPrice: e.target.value }))}
                    placeholder="2800"
                    className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-gray-300 text-sm font-medium"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                  Min Acceptable Quantity ({formData.unit})
                </label>
                <input
                  type="number"
                  min="1"
                  value={formData.minQuantity}
                  onChange={(e) => setFormData(prev => ({ ...prev, minQuantity: e.target.value }))}
                  placeholder="e.g. 5"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm font-medium"
                />
              </div>
            </div>

            {/* Deadline */}
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Delivery Deadline Date *
              </label>
              <input
                type="date"
                value={formData.deadline}
                onChange={(e) => setFormData(prev => ({ ...prev, deadline: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm font-medium bg-white"
                required
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 rounded-2xl bg-green-600 hover:bg-green-700 text-white font-extrabold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-green-600/20 active:scale-98"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Broadcasting Demand to Local Farmers...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Post Demand to Regional Network</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Column: Helper Guide & Reference Examples (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-gray-200/80 shadow-xs space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
              <Sparkles className="w-5 h-5 text-amber-600" />
              <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider">
                How Bulk Sourcing Works
              </h2>
            </div>

            <div className="space-y-3 text-xs text-gray-600 leading-relaxed">
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                <strong className="text-gray-900 block mb-0.5">1. Target Geofencing</strong>
                Requirements are broadcasted only to verified farmers cultivating your specified crop in the chosen district.
              </div>

              <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                <strong className="text-gray-900 block mb-0.5">2. Match-Scored Farmer Bids</strong>
                Farmers respond with their available quantity, farm gate price, and moisture grading.
              </div>

              <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
                <strong className="text-gray-900 block mb-0.5">3. One-Click Offer Acceptance</strong>
                Review responses in your orders dashboard, accept matching lots, and schedule consolidated logistics.
              </div>
            </div>
          </div>

          {/* Example Reference Cards */}
          <div className="bg-white p-6 rounded-3xl border border-gray-200/80 shadow-xs space-y-3">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              Recent Benchmark Contracts
            </h3>

            <div className="p-3 rounded-2xl bg-amber-50/50 border border-amber-200/60 text-xs space-y-1">
              <div className="flex justify-between font-bold text-amber-900">
                <span>Nashik Red Onion</span>
                <span>25 Tonnes</span>
              </div>
              <p className="text-amber-800">Bharat Agro Exports Ltd • Target: ₹2,750/q • 4 Responses</p>
            </div>

            <div className="p-3 rounded-2xl bg-blue-50/50 border border-blue-200/60 text-xs space-y-1">
              <div className="flex justify-between font-bold text-blue-900">
                <span>Thomson Grapes</span>
                <span>10 Tonnes</span>
              </div>
              <p className="text-blue-800">Indo-Gulf Fresh Produce • Target: ₹8,200/q • 3 Responses</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
