import React, { useEffect, useState } from 'react';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  UploadCloud, 
  Loader2, 
  AlertTriangle, 
  CheckCircle2, 
  Filter, 
  Calendar,
  Sparkles,
  Mic,
  MicOff,
  Languages,
  Clock,
  RotateCcw
} from 'lucide-react';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition';
import { nlpService } from '../../services/nlpService';
import { productService } from '../../services/productService';
import { formatPrice, formatIndianDate } from '../../utils/formatters';
import { Drawer } from '../../components/Drawer';
import { Modal } from '../../components/Modal';
import { QualityBadge } from '../../components/Badge';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { EmptyState } from '../../components/EmptyState';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { ProducePhotoUpload } from '../../components/ProducePhotoUpload';

export const MyStore = () => {
  const { showToast } = useToast();
  const { t, translateCrop, translateCategory, translateUnit } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState('All');

  // Drawer state
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete modal state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Voice Assistant state for Add Crop drawer
  const [voiceLang, setVoiceLang] = useState('hi-IN');
  const [isProcessingVoice, setIsProcessingVoice] = useState(false);
  const [voiceTranscriptText, setVoiceTranscriptText] = useState('');
  const [voiceError, setVoiceError] = useState(null);
  const [voiceSuccess, setVoiceSuccess] = useState(null);
  const [pauseCountdown, setPauseCountdown] = useState(null);

  const pauseTimerRef = React.useRef(null);
  const countdownIntervalRef = React.useRef(null);

  const {
    isListening,
    transcript,
    interimTranscript,
    startListening,
    stopListening,
    resetTranscript
  } = useSpeechRecognition(voiceLang);

  const clearStorePauseTimers = () => {
    if (pauseTimerRef.current) {
      clearTimeout(pauseTimerRef.current);
      pauseTimerRef.current = null;
    }
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    setPauseCountdown(null);
  };

  useEffect(() => {
    if (transcript || interimTranscript) {
      setVoiceTranscriptText((transcript + ' ' + interimTranscript).trim());
    }
  }, [transcript, interimTranscript]);

  // 4-SECOND PAUSE DETECTION:
  // When farmer speaks and then pauses for 4 seconds, auto-fill the form fields automatically!
  useEffect(() => {
    if (!isListening) {
      clearStorePauseTimers();
      return;
    }

    const currentText = (transcript + ' ' + interimTranscript).trim();
    if (currentText.length < 3) {
      clearStorePauseTimers();
      return;
    }

    clearStorePauseTimers();
    let secondsLeft = 4;
    setPauseCountdown(secondsLeft);

    countdownIntervalRef.current = setInterval(() => {
      secondsLeft -= 1;
      if (secondsLeft > 0) {
        setPauseCountdown(secondsLeft);
      } else {
        clearInterval(countdownIntervalRef.current);
        countdownIntervalRef.current = null;
        setPauseCountdown(null);
      }
    }, 1000);

    pauseTimerRef.current = setTimeout(() => {
      // 4-second silence completed! Auto-fill without manual click!
      handleVoiceFill();
    }, 4000);

    return () => {
      clearStorePauseTimers();
    };
  }, [transcript, interimTranscript, isListening]);

  const handleStartVoiceRecording = () => {
    clearStorePauseTimers();
    resetTranscript();
    setVoiceTranscriptText('');
    setVoiceError(null);
    setVoiceSuccess(null);
    startListening(voiceLang);
  };

  const handleVoiceFill = async () => {
    clearStorePauseTimers();
    stopListening();
    const spoken = (voiceTranscriptText || transcript).trim();
    if (!spoken) {
      showToast("No speech detected. Please speak into the mic.", "error");
      return;
    }

    setIsProcessingVoice(true);
    setVoiceError(null);
    setVoiceSuccess(null);

    try {
      const res = await nlpService.standardizeVoiceListing(spoken, voiceLang.split('-')[0]);

      // Check if out of context / invalid produce
      if (res && res.isOutOfContext) {
        setVoiceError(res.error || "No agricultural produce recognized. Please specify your crop name and quantity.");
        setVoiceSuccess(null);
        return;
      }

      if (res && res.success && res.data) {
        const d = res.data;
        setFormData(prev => ({
          ...prev,
          name: d.name || (d.variety + ' ' + d.crop),
          category: d.category || 'Vegetables',
          quantity: d.quantity || '',
          unit: d.unit || 'kg',
          farmerPrice: d.farmerPrice || d.expectedPrice || '',
          qualityGrade: d.qualityGrade || 'A',
          harvestDate: d.harvestDate || formatIndianDate(new Date()),
          description: d.description || ('Fresh ' + d.crop + ' from farm.'),
          image: d.image || prev.image
        }));
        setVoiceSuccess(`Auto-filled ${d.name || d.crop} (${d.quantity} ${d.unit}, ₹${d.farmerPrice || d.expectedPrice}) from your voice!`);
        showToast('Auto-filled ' + (d.name || d.crop) + ' from your voice!');
      } else {
        throw new Error(res?.error || "Could not extract produce parameters");
      }
    } catch (err) {
      console.error("Voice fill error:", err);
      setVoiceError("Could not recognize crop details from: \"" + spoken + "\". Please record again mentioning your crop and quantity.");
    } finally {
      setIsProcessingVoice(false);
    }
  };

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    category: 'Vegetables',
    quantity: '',
    unit: 'kg',
    farmerPrice: '',
    qualityGrade: 'A',
    harvestDate: formatIndianDate(new Date()),
    description: '',
    image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=600&auto=format&fit=crop&q=80'
  });

  const loadProducts = () => {
    setLoading(true);
    productService.getProducts()
      .then(res => setProducts(res))
      .catch(err => console.error("Error loading products", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    setTimeout(async () => {
      try {
        const created = await productService.addProduct({
          ...formData,
          farmerName: "Rameshwar Patil",
          village: "Pimpalgaon Baswant",
          district: "Nashik"
        });
        setProducts(prev => [created, ...prev]);
        showToast("Product listed successfully in My Store");
        setIsDrawerOpen(false);
        setFormData({
          name: '',
          category: 'Vegetables',
          quantity: '',
          unit: 'kg',
          farmerPrice: '',
          qualityGrade: 'A',
          harvestDate: formatIndianDate(new Date()),
          description: '',
          image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=600&auto=format&fit=crop&q=80'
        });
      } catch (err) {
        showToast("Failed to list product", "error");
      } finally {
        setIsSubmitting(false);
      }
    }, 500);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await productService.deleteProduct(deleteTarget.id);
      setProducts(prev => prev.filter(p => p.id !== deleteTarget.id));
      showToast("Product removed from inventory");
      setDeleteTarget(null);
    } catch (err) {
      showToast("Could not delete product", "error");
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredProducts = filterCategory === 'All'
    ? products
    : products.filter(p => p.category.toLowerCase() === filterCategory.toLowerCase());

  return (
    <div className="space-y-6">
      {/* Top Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
            {t('myStoreTitle', 'My Farm Produce & Store')}
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {t('myStoreSubtitle', 'Manage your active crop listings, inventory availability, and consumer-facing retail rates.')}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setIsDrawerOpen(true);
              resetTranscript();
              setVoiceTranscriptText('');
              setTimeout(() => {
                startListening(voiceLang);
              }, 300);
            }}
            className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold text-sm transition-all shadow-xs active:scale-98"
          >
            <Mic className="w-4 h-4 text-emerald-600 animate-pulse" />
            <span>Voice Add (बोलकर जोड़ें)</span>
          </button>

          <button
            onClick={() => setIsDrawerOpen(true)}
            className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold text-sm transition-all shadow-md shadow-green-600/20 active:scale-98"
          >
            <Plus className="w-5 h-5" />
            <span>{t('addNewCrop', 'Add New Crop')}</span>
          </button>
        </div>
      </div>

      {/* Category Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {[
          { id: 'All', label: t('categoryAll', 'All Produce') },
          { id: 'Vegetables', label: t('categoryVeg', 'Fresh Vegetables') },
          { id: 'Fruits', label: t('categoryFruit', 'Fresh Fruits') },
          { id: 'Dairy', label: t('categoryDairy', 'Dairy Products') }
        ].map((cat) => (
          <button
            key={cat.id}
            onClick={() => setFilterCategory(cat.id)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
              filterCategory === cat.id
                ? 'bg-green-600 text-white shadow-xs'
                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Product Grid: 3 Columns */}
      {loading ? (
        <LoadingSpinner text="Fetching store items..." />
      ) : filteredProducts.length === 0 ? (
        <EmptyState
          title={t('noProductsCategory', 'No products in this category')}
          message={t('clickAddProductPrompt', "Click 'Add New Crop' to list your harvested crop or dairy items.")}
          actionLabel={t('listFirstProduct', 'List First Product')}
          onAction={() => setIsDrawerOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((p) => (
            <div
              key={p.id}
              className="bg-white rounded-2xl border border-gray-200/80 shadow-xs hover:shadow-md transition-shadow overflow-hidden flex flex-col justify-between"
            >
              <div>
                {/* Image + Badges Overlay */}
                <div className="relative h-48 w-full overflow-hidden bg-gray-100">
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-3 left-3">
                    <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-white/95 text-gray-800 shadow-xs backdrop-blur-xs">
                      {translateCategory(p.category)}
                    </span>
                  </div>
                  <div className="absolute top-3 right-3">
                    <QualityBadge grade={p.qualityGrade} />
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-5">
                  <h3 className="font-bold text-gray-900 text-lg leading-snug">{translateCrop(p.name)}</h3>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">{p.description}</p>

                  <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                    <span>{t('availableQuantity', 'Available Quantity:')}</span>
                    <span className="font-bold text-gray-900 text-sm">
                      {p.quantity} {translateUnit(p.unit)}
                    </span>
                  </div>

                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="text-xs font-semibold text-gray-500 uppercase">{t('farmerBasePrice', 'Base Price')}</span>
                    <span className="text-xl font-extrabold text-green-700">
                      {formatPrice(p.farmerPrice)}
                      <span className="text-xs text-gray-400 font-normal">/{translateUnit(p.unit)}</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="px-5 pb-5 pt-2 flex items-center gap-2 border-t border-gray-50">
                <button
                  onClick={() => {
                    setFormData({
                      name: p.name,
                      category: p.category,
                      quantity: p.quantity,
                      unit: p.unit,
                      farmerPrice: p.farmerPrice,
                      qualityGrade: p.qualityGrade,
                      harvestDate: p.harvestDate,
                      description: p.description,
                      image: p.image
                    });
                    setIsDrawerOpen(true);
                  }}
                  className="flex-1 py-2 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{t('btnEdit', 'Edit')}</span>
                </button>
                <button
                  onClick={() => setDeleteTarget(p)}
                  className="p-2 rounded-xl border border-red-100 text-red-600 hover:bg-red-50 text-xs font-semibold transition-colors"
                  aria-label="Delete product"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          Right-Side Drawer: Add Product Form
      ───────────────────────────────────────────────────────────── */}
      <Drawer
        isOpen={isDrawerOpen}
        onClose={() => {
          if (isListening) stopListening();
          setIsDrawerOpen(false);
        }}
        title="List New Farm Produce"
      >
        <form onSubmit={handleAddSubmit} className="space-y-4">
          {/* Dedicated Voice Assistant Mic Section */}
          <div className={'p-4 rounded-2xl border transition-all ' + (
            isListening 
              ? 'bg-rose-50/90 border-rose-300 ring-2 ring-rose-400 shadow-md' 
              : voiceError 
                ? 'bg-rose-50/80 border-rose-300'
                : voiceSuccess
                  ? 'bg-emerald-50/80 border-emerald-300'
                  : 'bg-gradient-to-r from-emerald-50/80 via-teal-50/40 to-white border-emerald-200'
          )}>
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <div className={'w-8 h-8 rounded-full flex items-center justify-center ' + (
                  isListening ? 'bg-rose-600 text-white animate-pulse' : 'bg-emerald-600 text-white shadow-xs'
                )}>
                  <Mic className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-gray-900 flex items-center gap-1.5">
                    <span>Fill with Voice (बोलकर भरें)</span>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.2 rounded">4s Auto-Fill</span>
                  </h4>
                  <p className="text-[10px] text-gray-500">
                    {isListening ? "Listening... Speak crop, qty & price" : "Pause 4s when done to auto-fill form"}
                  </p>
                </div>
              </div>

              {/* Language Selector */}
              <select
                value={voiceLang}
                onChange={(e) => setVoiceLang(e.target.value)}
                disabled={isListening}
                className="text-[11px] font-semibold bg-white border border-gray-200 rounded-lg px-2 py-1 text-gray-700"
              >
                <option value="hi-IN">Hindi (हिंदी)</option>
                <option value="mr-IN">Marathi (मराठी)</option>
                <option value="pa-IN">Punjabi (ਪੰਜਾਬੀ)</option>
                <option value="en-IN">English</option>
                <option value="ta-IN">Tamil (தமிழ்)</option>
                <option value="te-IN">Telugu (తెలుగు)</option>
              </select>
            </div>

            {/* Live speech feedback & actions */}
            {isListening ? (
              <div className="space-y-2 pt-1">
                {/* 4-Second Silence Countdown Indicator */}
                {pauseCountdown !== null && (
                  <div className="flex items-center justify-center gap-1.5 py-1 px-3 bg-amber-100 text-amber-900 border border-amber-300 rounded-full text-xs font-bold animate-pulse">
                    <Clock className="w-3.5 h-3.5 text-amber-700" />
                    <span>Pause detected: Auto-filling in {pauseCountdown}s...</span>
                  </div>
                )}

                {/* Audio Waves */}
                <div className="flex items-center justify-center gap-1 h-6">
                  {[40, 80, 30, 95, 60, 85, 45, 90, 35, 75, 55, 80].map((h, i) => (
                    <span
                      key={i}
                      className="w-1 bg-rose-500 rounded-full animate-pulse"
                      style={{ height: h + '%', animationDelay: (i * 90) + 'ms' }}
                    />
                  ))}
                </div>

                <div className="p-2.5 rounded-xl bg-white/90 border border-rose-200 text-xs font-semibold text-gray-800 italic">
                  "{voiceTranscriptText || 'Speak now (e.g. Mere paas 100 kilo Desi Pyaz hai, bhav 28 rupaye)...'}"
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleVoiceFill}
                    className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Fill Now (or pause 4s)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      clearStorePauseTimers();
                      stopListening();
                      resetTranscript();
                      setVoiceTranscriptText('');
                    }}
                    className="px-3 py-2 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-100 text-xs font-semibold transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : isProcessingVoice ? (
              <div className="py-2 text-center flex items-center justify-center gap-2 text-xs font-semibold text-emerald-700">
                <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
                <span>Extracting & Auto-filling fields...</span>
              </div>
            ) : voiceError ? (
              <div className="pt-2 space-y-2">
                <div className="p-3 bg-rose-100/90 border border-rose-300 rounded-xl text-xs space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-rose-900">
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>Invalid or Out-of-Context Details</span>
                  </div>
                  <p className="text-rose-800 text-[11px] leading-relaxed">{voiceError}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleStartVoiceRecording}
                    className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 shadow-xs"
                  >
                    <Mic className="w-3.5 h-3.5" />
                    <span>Record Again (दोबारा बोलें)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setVoiceError(null)}
                    className="px-3 py-2 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 text-xs"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            ) : voiceSuccess ? (
              <div className="pt-2 space-y-2">
                <div className="p-2.5 bg-emerald-100/80 border border-emerald-300 rounded-xl text-xs flex items-center justify-between text-emerald-900">
                  <span className="font-bold flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                    <span>{voiceSuccess}</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleStartVoiceRecording}
                    className="text-emerald-800 hover:text-emerald-950 font-bold underline text-[11px] flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Speak Again</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2 pt-1">
                <p className="text-[11px] text-gray-500 italic truncate max-w-[200px]">
                  e.g. "100 kilo tamatar, bhav 30 rupaye"
                </p>
                <button
                  type="button"
                  onClick={handleStartVoiceRecording}
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 active:scale-95 cursor-pointer"
                >
                  <Mic className="w-3.5 h-3.5" />
                  <span>Start Mic</span>
                </button>
              </div>
            )}
          </div>
          {/* Interactive Produce Photo Upload & Live Camera Capture */}
          <ProducePhotoUpload
            value={formData.image}
            onChange={(newImg) => setFormData(prev => ({ ...prev, image: newImg }))}
            label="Produce Photo / फसल की फोटो"
          />

          {/* Product Name */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
              Product Name *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="e.g. Nashik Red Onion / Fresh A2 Milk"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-green-500"
              required
            />
          </div>

          {/* Category & Unit in 2 cols */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Category
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-green-500 bg-white"
              >
                <option value="Vegetables">Vegetables</option>
                <option value="Fruits">Fruits</option>
                <option value="Dairy">Dairy</option>
                <option value="Grains">Grains</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Unit
              </label>
              <select
                name="unit"
                value={formData.unit}
                onChange={handleInputChange}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-green-500 bg-white"
              >
                <option value="kg">kg</option>
                <option value="quintal">quintal</option>
                <option value="dozen">dozen</option>
                <option value="litre">litre</option>
              </select>
            </div>
          </div>

          {/* Quantity & Base Price in 2 cols */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Quantity Available *
              </label>
              <input
                type="number"
                name="quantity"
                value={formData.quantity}
                onChange={handleInputChange}
                placeholder="e.g. 200"
                min="1"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-green-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                Base Price per Unit (₹) *
              </label>
              <input
                type="number"
                name="farmerPrice"
                value={formData.farmerPrice}
                onChange={handleInputChange}
                placeholder="e.g. 32"
                min="1"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-green-500"
                required
              />
            </div>
          </div>

          {/* Quality Grade Radio */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              Quality Grade Declaration
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { grade: 'A', label: 'Grade A (Export / Prime)' },
                { grade: 'B', label: 'Grade B (Standard)' },
                { grade: 'C', label: 'Grade C (Processing)' }
              ].map((g) => (
                <label
                  key={g.grade}
                  className={`p-2.5 rounded-xl border text-center cursor-pointer transition-colors ${
                    formData.qualityGrade === g.grade
                      ? 'border-green-600 bg-green-50 text-green-900 font-bold'
                      : 'border-gray-200 hover:border-gray-300 text-gray-700'
                  }`}
                >
                  <input
                    type="radio"
                    name="qualityGrade"
                    value={g.grade}
                    checked={formData.qualityGrade === g.grade}
                    onChange={handleInputChange}
                    className="sr-only"
                  />
                  <span className="text-xs">{g.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Harvest Date */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
              Harvest / Production Date (DD/MM/YYYY)
            </label>
            <input
              type="text"
              name="harvestDate"
              value={formData.harvestDate}
              onChange={handleInputChange}
              placeholder="DD/MM/YYYY (e.g. 15/03/2025)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm font-semibold text-gray-900 focus:ring-2 focus:ring-green-500 bg-white"
            />
            <p className="text-[10px] text-gray-400 mt-1">Indian date format: Day/Month/Year (supports 1+ year stored crops & grains)</p>
          </div>

          {/* Short Description */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
              Short Description
            </label>
            <textarea
              name="description"
              rows={3}
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Freshly picked, sorted by size, natural farming practices..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-green-500"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 rounded-xl bg-green-600 hover:bg-green-700 text-white font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-md shadow-green-600/20"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Listing Product...</span>
              </>
            ) : (
              <span>List Product to Marketplace</span>
            )}
          </button>
        </form>
      </Drawer>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Confirm Removal"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3 bg-red-50 rounded-xl text-red-800 text-sm">
            <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
            <p>
              Are you sure you want to remove <span className="font-bold">{deleteTarget?.name}</span> from your store inventory?
            </p>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              onClick={() => setDeleteTarget(null)}
              className="px-4 py-2 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 text-sm font-medium"
            >
              Cancel
            </button>
            <button
              onClick={confirmDelete}
              disabled={isDeleting}
              className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold flex items-center gap-2"
            >
              {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
              <span>Delete Product</span>
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
