import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Sparkles, 
  Mic, 
  MicOff, 
  TrendingUp, 
  Truck, 
  Building2, 
  Store, 
  IndianRupee, 
  Award, 
  CheckCircle2, 
  AlertCircle, 
  HelpCircle, 
  ArrowRight, 
  Calendar, 
  RefreshCw, 
  ShieldCheck, 
  Camera, 
  Upload, 
  Layers, 
  ChevronRight,
  ChevronDown,
  Info,
  BadgePercent,
  Phone,
  Scale
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { smartSellService } from '../../services/smartSellService';
import { nlpService } from '../../services/nlpService';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition';
import { ProducePhotoUpload } from '../../components/ProducePhotoUpload';

export const SmartSell = () => {
  const { user, language, t } = useAuth();
  const { showToast } = useToast();

  // Form State
  const [crop, setCrop] = useState('Onion');
  const [quantity, setQuantity] = useState(50);
  const [unit, setUnit] = useState('quintal');
  const [qualityGrade, setQualityGrade] = useState('A');
  const [harvestDate, setHarvestDate] = useState('15/03/2026');
  const [cultivationCost, setCultivationCost] = useState(950); // Cost put in to grow per unit (₹)
  const [image, setImage] = useState('https://images.unsplash.com/photo-1508747703725-719777637510?w=600&auto=format&fit=crop&q=80');
  const [showPhotoModal, setShowPhotoModal] = useState(false);

  // Robust Speech Recognition using custom hook
  const selectedLangCode = language === 'Hindi' ? 'hi-IN' : language === 'Marathi' ? 'mr-IN' : 'en-IN';
  const {
    isListening,
    transcript,
    interimTranscript,
    error: speechError,
    startListening,
    stopListening,
    resetTranscript,
    isSupported
  } = useSpeechRecognition(selectedLangCode);

  const [activeSpeechText, setActiveSpeechText] = useState('');
  const [isProcessingNlp, setIsProcessingNlp] = useState(false);
  const [countdown, setCountdown] = useState(null);
  const silenceTimerRef = useRef(null);
  const countdownIntervalRef = useRef(null);

  // Recommendation State
  const [loading, setLoading] = useState(false);
  const [recommendation, setRecommendation] = useState(null);
  const [selectedChannel, setSelectedChannel] = useState(null);
  const [successModal, setSuccessModal] = useState(null);
  const activeRequestRef = useRef(0);

  // Popular Indian crops list
  const popularCrops = [
    { name: 'Onion', defaultCost: 950, img: 'https://images.unsplash.com/photo-1508747703725-719777637510?w=600&auto=format&fit=crop&q=80' },
    { name: 'Tomato', defaultCost: 850, img: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=600&auto=format&fit=crop&q=80' },
    { name: 'Wheat', defaultCost: 1250, img: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=600&auto=format&fit=crop&q=80' },
    { name: 'Rice', defaultCost: 1600, img: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&auto=format&fit=crop&q=80' },
    { name: 'Potato', defaultCost: 750, img: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=600&auto=format&fit=crop&q=80' },
    { name: 'Soybean', defaultCost: 2200, img: 'https://images.unsplash.com/photo-1599940824399-b87987ceb72a?w=600&auto=format&fit=crop&q=80' },
    { name: 'Cotton', defaultCost: 3100, img: 'https://images.unsplash.com/photo-1606041008023-472dfb5e530f?w=600&auto=format&fit=crop&q=80' },
    { name: 'Garlic', defaultCost: 2800, img: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=600&auto=format&fit=crop&q=80' }
  ];

  // Keep full accumulated transcript in sync
  useEffect(() => {
    if (transcript || interimTranscript) {
      const fullText = (transcript + ' ' + interimTranscript).trim();
      setActiveSpeechText(fullText);
    }
  }, [transcript, interimTranscript]);

  // 4-Second Silence Auto-Fill Detection
  useEffect(() => {
    if (!isListening) {
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
      setCountdown(null);
      return;
    }

    const currentText = (transcript + ' ' + interimTranscript).trim();
    if (currentText.length < 3) return;

    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);

    let timeLeft = 4;
    setCountdown(timeLeft);

    countdownIntervalRef.current = setInterval(() => {
      timeLeft -= 1;
      if (timeLeft > 0) {
        setCountdown(timeLeft);
      } else {
        clearInterval(countdownIntervalRef.current);
        setCountdown(null);
      }
    }, 1000);

    silenceTimerRef.current = setTimeout(() => {
      handleStopAndProcess();
    }, 4000);

    return () => {
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    };
  }, [transcript, interimTranscript, isListening]);

  const handleStartRecording = () => {
    if (!isSupported) {
      showToast("Speech recognition is not supported in this browser. Please enter details manually.", "error");
      return;
    }
    resetTranscript();
    setActiveSpeechText('');
    startListening(selectedLangCode);
  };

  const handleStopAndProcess = async () => {
    stopListening();
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    setCountdown(null);

    const fullSpokenText = (transcript + ' ' + interimTranscript || activeSpeechText).trim();
    if (!fullSpokenText || fullSpokenText.length < 3) return;

    setIsProcessingNlp(true);
    try {
      const langCode = selectedLangCode.split('-')[0];
      const res = await nlpService.standardizeVoiceListing(fullSpokenText, langCode);

      if (res && res.success && res.data) {
        const d = res.data;
        if (d.crop) setCrop(d.crop);
        if (d.quantity) setQuantity(d.quantity);
        if (d.unit) setUnit(d.unit);
        if (d.harvestDate) setHarvestDate(d.harvestDate);
        if (d.cultivationCost !== undefined && d.cultivationCost !== null) {
          setCultivationCost(d.cultivationCost);
        }
        if (d.qualityGrade) setQualityGrade(d.qualityGrade);
        if (d.image) setImage(d.image);

        showToast(`✨ Auto-filled: ${d.crop} (${d.quantity} ${d.unit}) • Cost: ₹${d.cultivationCost || cultivationCost}/${d.unit}`, "success");

        // Immediately update recommendation with extracted values
        runSmartSellAnalysis({
          crop: d.crop,
          quantity: d.quantity,
          unit: d.unit,
          qualityGrade: d.qualityGrade,
          cultivationCost: d.cultivationCost
        });
      } else if (res && res.isOutOfContext) {
        showToast(res.error || "Please mention crop name, quantity, and cost to grow clearly.", "warning");
      }
    } catch (err) {
      console.error('NLP speech process error:', err);
      showToast("Could not recognize speech. Please speak clearly into the mic.", "error");
    } finally {
      setIsProcessingNlp(false);
    }
  };

  // Run Smart Sell Analysis with non-blocking request tracking
  const runSmartSellAnalysis = useCallback(async (overrides = {}) => {
    const requestId = Date.now();
    activeRequestRef.current = requestId;
    setLoading(true);

    try {
      const targetCrop = overrides.crop || crop;
      const targetQty = overrides.quantity !== undefined ? overrides.quantity : quantity;
      const targetUnit = overrides.unit || unit;
      const targetGrade = overrides.qualityGrade || qualityGrade;
      const targetCost = overrides.cultivationCost !== undefined ? overrides.cultivationCost : cultivationCost;

      const payload = {
        crop: targetCrop,
        quantity: targetQty,
        unit: targetUnit,
        qualityGrade: targetGrade,
        cultivationCost: targetCost,
        farmerState: user?.state || 'Maharashtra',
        farmerDistrict: user?.district || 'Nashik',
        language: language || 'English'
      };

      const res = await smartSellService.getRecommendation(payload);
      if (activeRequestRef.current === requestId && res.success && res.data) {
        setRecommendation(res.data);
      }
    } catch (err) {
      console.error('Smart sell error:', err);
      showToast("Failed to update recommendation. Please retry.", "error");
    } finally {
      if (activeRequestRef.current === requestId) {
        setLoading(false);
      }
    }
  }, [crop, quantity, unit, qualityGrade, cultivationCost, user, language]);

  // Initial load
  useEffect(() => {
    runSmartSellAnalysis();
  }, []);

  // Smooth unit change with auto-conversion
  const handleUnitChange = (newUnit) => {
    if (newUnit === unit) return;

    let convertedQty = quantity;
    let convertedCost = cultivationCost;

    if (unit === 'quintal' && newUnit === 'kg') {
      convertedQty = quantity * 100;
      convertedCost = +(cultivationCost / 100).toFixed(1);
    } else if (unit === 'quintal' && newUnit === 'tonne') {
      convertedQty = +(quantity / 10).toFixed(2);
      convertedCost = Math.round(cultivationCost * 10);
    } else if (unit === 'kg' && newUnit === 'quintal') {
      convertedQty = +(quantity / 100).toFixed(2);
      convertedCost = Math.round(cultivationCost * 100);
    } else if (unit === 'kg' && newUnit === 'tonne') {
      convertedQty = +(quantity / 1000).toFixed(2);
      convertedCost = Math.round(cultivationCost * 1000);
    } else if (unit === 'tonne' && newUnit === 'quintal') {
      convertedQty = quantity * 10;
      convertedCost = Math.round(cultivationCost / 10);
    } else if (unit === 'tonne' && newUnit === 'kg') {
      convertedQty = quantity * 1000;
      convertedCost = +(cultivationCost / 1000).toFixed(1);
    }

    setUnit(newUnit);
    setQuantity(convertedQty);
    setCultivationCost(convertedCost);

    runSmartSellAnalysis({
      unit: newUnit,
      quantity: convertedQty,
      cultivationCost: convertedCost
    });
  };

  const handleCropChange = (selectedCropName) => {
    setCrop(selectedCropName);
    const found = popularCrops.find(c => c.name === selectedCropName);
    let newCost = cultivationCost;
    let newImg = image;
    if (found) {
      newCost = unit === 'kg' ? +(found.defaultCost / 100).toFixed(1) : 
                unit === 'tonne' ? found.defaultCost * 10 : 
                found.defaultCost;
      setCultivationCost(newCost);
      newImg = found.img;
      setImage(newImg);
    }

    runSmartSellAnalysis({
      crop: selectedCropName,
      cultivationCost: newCost
    });
  };

  const handleActionClick = (channel) => {
    setSelectedChannel(channel);
    setSuccessModal(channel);
  };

  const totalCost = Math.round(quantity * cultivationCost);

  return (
    <div className="space-y-6 pb-16">
      {/* ========================================================================= */}
      {/* HEADER SECTION */}
      {/* ========================================================================= */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-green-800 via-emerald-800 to-green-700 p-6 rounded-3xl text-white shadow-lg">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-bold text-yellow-300 flex items-center gap-1.5 border border-white/20">
              <Sparkles className="w-3.5 h-3.5" />
              Smart Sell Assistant
            </span>
            <span className="text-xs text-green-200">Powered by Gemini AI</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Where Should You Sell to Earn <span className="text-yellow-300">Maximum Profit?</span>
          </h1>
          <p className="text-sm text-green-100/90 mt-1 max-w-2xl">
            Enter your crop details and cost to grow. Our AI compares nearby mandis, regional wholesale terminal markets, and bulk exporters to calculate transport costs and recommend the highest profit in your pocket!
          </p>
        </div>

        {/* Live Status Pill */}
        <div className="flex items-center gap-3 bg-black/20 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/10 shrink-0">
          <div className="w-3 h-3 rounded-full bg-emerald-400 animate-ping" />
          <div className="text-xs">
            <p className="font-bold text-white">Live Market Sync</p>
            <p className="text-green-200">APMC & Exporter Demands Active</p>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MAIN TWO-COLUMN WORKSPACE */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ======================================================================= */}
        {/* LEFT COLUMN: CROP & COST INPUT FORM (5 COLS) */}
        {/* ======================================================================= */}
        <div className="lg:col-span-5 space-y-5">
          {/* Voice Input Banner */}
          <div className="bg-white p-5 rounded-3xl border border-gray-200/90 shadow-sm relative overflow-hidden">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-green-100 text-green-700 flex items-center justify-center">
                  <Mic className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-gray-900">Voice Assistant (Speak Crop Details)</h3>
                  <p className="text-[11px] text-gray-500">Auto-fills crop name, quantity, and cost to grow</p>
                </div>
              </div>

              {countdown !== null && (
                <span className="px-2.5 py-1 bg-red-50 text-red-600 rounded-full text-xs font-bold animate-pulse border border-red-200">
                  Auto-fill in {countdown}s
                </span>
              )}
            </div>

            {/* Mic Trigger */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={isListening ? handleStopAndProcess : handleStartRecording}
                className={`flex-1 py-3 px-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer ${
                  isListening 
                    ? 'bg-red-600 hover:bg-red-700 text-white animate-bounce' 
                    : 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white'
                }`}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                <span>{isListening ? "Stop & Process Speech" : "Tap to Speak (e.g. 50 quintals onion, cost 950)"}</span>
              </button>
            </div>

            {/* Transcript Display */}
            {activeSpeechText && (
              <div className="mt-3 p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs text-gray-700 italic">
                "{activeSpeechText}"
              </div>
            )}
            {isProcessingNlp && (
              <p className="text-xs text-green-600 font-semibold mt-2 flex items-center gap-1.5 animate-pulse">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                Filling form details automatically...
              </p>
            )}
          </div>

          {/* Detailed Input Card */}
          <div className="bg-white p-6 rounded-3xl border border-gray-200/90 shadow-sm space-y-5">
            <h3 className="font-bold text-base text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-3">
              <Layers className="w-4 h-4 text-green-600" />
              <span>Crop & Production Details</span>
            </h3>

            {/* Quick Crop Selector Pills */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-2">Select Crop</label>
              <div className="grid grid-cols-4 gap-2">
                {popularCrops.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => handleCropChange(c.name)}
                    className={`p-2 rounded-xl text-center border transition-all cursor-pointer ${
                      crop.toLowerCase() === c.name.toLowerCase()
                        ? 'bg-green-50 border-green-500 text-green-900 font-bold shadow-2xs'
                        : 'bg-gray-50/70 border-gray-200 text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <p className="text-xs truncate font-semibold">{c.name}</p>
                    <p className="text-[10px] text-gray-500">₹{c.defaultCost}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Crop Name input fallback */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Crop Name</label>
              <input
                type="text"
                value={crop}
                onChange={(e) => setCrop(e.target.value)}
                placeholder="e.g. Onion, Wheat, Tomato..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-green-500 focus:border-green-500 bg-white font-medium"
              />
            </div>

            {/* Quantity & Unit with Smooth Auto-Conversion */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Quantity</label>
                <input
                  type="number"
                  min="0.1"
                  step="any"
                  value={quantity}
                  onChange={(e) => setQuantity(parseFloat(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-green-500 font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Unit</label>
                <select
                  value={unit}
                  onChange={(e) => handleUnitChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-green-500 bg-white font-medium cursor-pointer"
                >
                  <option value="quintal">Quintal (100 kg)</option>
                  <option value="kg">Kilogram (kg)</option>
                  <option value="tonne">Tonne (1000 kg)</option>
                </select>
              </div>
            </div>

            {/* SIMPLE TERM: COST PUT IN TO GROW */}
            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/90 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-extrabold text-amber-950 flex items-center gap-1.5">
                  <IndianRupee className="w-4 h-4 text-amber-600" />
                  <span>Cost Put in to Grow (Seeds, Fertilizer, Labor)</span>
                </label>
                <span className="text-[11px] font-bold text-amber-800 bg-amber-100/80 px-2 py-0.5 rounded-full border border-amber-300">
                  Per {unit}
                </span>
              </div>
              <p className="text-[11px] text-amber-900/80">
                Total money spent on seeds, fertilizer, tractor, water, and harvesting.
              </p>

              <div className="relative mt-1">
                <span className="absolute left-3.5 top-2.5 text-gray-500 font-bold text-sm">₹</span>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={cultivationCost}
                  onChange={(e) => setCultivationCost(parseFloat(e.target.value) || 0)}
                  className="w-full pl-8 pr-3.5 py-2.5 rounded-xl border border-amber-300 text-sm font-black text-gray-900 focus:ring-2 focus:ring-amber-500 bg-white"
                />
              </div>

              <div className="flex items-center justify-between text-[11px] text-amber-900 pt-1">
                <span>Total Production Cost:</span>
                <span className="font-extrabold text-amber-950">₹{totalCost.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Quality Grade & Harvest Date */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Quality Grade</label>
                <select
                  value={qualityGrade}
                  onChange={(e) => {
                    setQualityGrade(e.target.value);
                    runSmartSellAnalysis({ qualityGrade: e.target.value });
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs font-semibold focus:ring-2 focus:ring-green-500 bg-white cursor-pointer"
                >
                  <option value="A">Grade A (Export / Prime Quality)</option>
                  <option value="B">Grade B (Standard Mandi Quality)</option>
                  <option value="C">Grade C (Processing / Local)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Harvest Date</label>
                <input
                  type="text"
                  value={harvestDate}
                  onChange={(e) => setHarvestDate(e.target.value)}
                  placeholder="DD/MM/YYYY"
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs font-semibold focus:ring-2 focus:ring-green-500 bg-white"
                />
              </div>
            </div>

            {/* CROP PHOTO UPLOAD / CAMERA */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">Crop Image</label>
              <div 
                onClick={() => setShowPhotoModal(true)}
                className="group relative h-28 rounded-2xl border-2 border-dashed border-gray-300 hover:border-green-500 bg-gray-50 overflow-hidden cursor-pointer transition-all flex items-center justify-center"
              >
                {image ? (
                  <>
                    <img src={image} alt={crop} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 text-white font-bold text-xs">
                      <Camera className="w-4 h-4" />
                      <span>Change / Take Photo</span>
                    </div>
                    <span className="absolute top-2 right-2 bg-black/60 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                      Verified Photo
                    </span>
                  </>
                ) : (
                  <div className="text-center p-3">
                    <Camera className="w-6 h-6 text-gray-400 mx-auto mb-1 group-hover:text-green-600" />
                    <p className="text-xs font-bold text-gray-700">Click Photo or Upload</p>
                    <p className="text-[10px] text-gray-400">Uses camera or gallery</p>
                  </div>
                )}
              </div>
            </div>

            {/* Submit / Re-calculate Button */}
            <button
              type="button"
              onClick={() => runSmartSellAnalysis()}
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-green-700 via-emerald-600 to-green-700 hover:from-green-800 hover:to-emerald-800 text-white font-extrabold text-sm shadow-md shadow-green-700/20 flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-98"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Calculating Transport & Market Margins...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-yellow-300" />
                  <span>Find Most Profitable Market</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* ======================================================================= */}
        {/* RIGHT COLUMN: AI RECOMMENDATIONS & COMPARISON (7 COLS) */}
        {/* ======================================================================= */}
        <div className="lg:col-span-7 space-y-6">
          {loading && !recommendation && (
            <div className="bg-white p-12 rounded-3xl border border-gray-200 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-green-50 text-green-600 flex items-center justify-center mx-auto animate-pulse">
                <Sparkles className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-gray-800">Analyzing Mandis, Freight Distance & Exporters...</h3>
              <p className="text-xs text-gray-500 max-w-md mx-auto">
                Comparing freight rates per km, APMC cess, and export bulk tenders to give you the highest net in-hand profit.
              </p>
            </div>
          )}

          {recommendation && (
            <div className={`space-y-6 transition-opacity duration-200 ${loading ? 'opacity-60 pointer-events-none' : 'opacity-100'}`}>
              {/* ================================================================= */}
              {/* 🏆 WINNER BANNER (TOP RECOMMENDATION) */}
              {/* ================================================================= */}
              <div className={`p-6 rounded-3xl text-white shadow-xl relative overflow-hidden transition-all ${
                recommendation.winner.netProfit < 0
                  ? 'bg-gradient-to-br from-red-600 via-rose-700 to-red-800 ring-2 ring-red-400'
                  : 'bg-gradient-to-br from-emerald-600 via-green-700 to-emerald-800'
              }`}>
                <div className="absolute -right-6 -bottom-6 w-36 h-36 rounded-full bg-white/10 blur-2xl pointer-events-none" />
                
                <div className="flex items-center justify-between mb-3">
                  {recommendation.winner.netProfit < 0 ? (
                    <span className="px-3 py-1 rounded-full bg-white text-red-700 font-black text-xs flex items-center gap-1.5 shadow-sm">
                      <AlertCircle className="w-4 h-4 text-red-600" />
                      LOSS MINIMIZER RECOMMENDATION
                    </span>
                  ) : (
                    <span className="px-3 py-1 rounded-full bg-yellow-400 text-emerald-950 font-black text-xs flex items-center gap-1.5 shadow-sm">
                      <Award className="w-4 h-4" />
                      TOP PROFIT RECOMMENDATION
                    </span>
                  )}

                  <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                    recommendation.winner.netProfit < 0
                      ? 'text-red-100 bg-black/30 border border-red-300/30'
                      : 'text-emerald-100 bg-white/10'
                  }`}>
                    {recommendation.winner.netProfit < 0 
                      ? `${Math.abs(recommendation.winner.roiPercentage)}% Loss below Cost` 
                      : `${recommendation.winner.roiPercentage}% Profit over Cost`}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                  <div className="sm:col-span-8">
                    <p className={`text-xs uppercase font-semibold ${
                      recommendation.winner.netProfit < 0 ? 'text-red-200' : 'text-emerald-200'
                    }`}>
                      {recommendation.winner.netProfit < 0 ? 'Lowest Loss Destination' : 'Recommended Destination'}
                    </p>
                    <h2 className="text-2xl font-black text-white mt-0.5">
                      {recommendation.winner.name}
                    </h2>
                    <p className={`text-xs mt-1 font-medium ${
                      recommendation.winner.netProfit < 0 ? 'text-red-100' : 'text-emerald-100'
                    }`}>
                      Channel: <strong className="text-white">{recommendation.winner.type}</strong>
                    </p>

                    {/* Extra Profit or Loss Savings Highlight */}
                    <div className={`mt-3 p-3 rounded-2xl backdrop-blur-md border ${
                      recommendation.winner.netProfit < 0
                        ? 'bg-black/20 border-white/20'
                        : 'bg-white/15 border-white/20'
                    }`}>
                      <p className={`text-xs ${
                        recommendation.winner.netProfit < 0 ? 'text-red-100' : 'text-emerald-100'
                      }`}>
                        {recommendation.winner.netProfit < 0 
                          ? (recommendation.winner.extraProfitVsLocal > 0 ? "Loss Saved vs Local APMC Mandi:" : "Market Price Warning:")
                          : "Extra Net Earnings vs Local APMC Mandi:"}
                      </p>
                      <p className="text-xl font-extrabold text-yellow-300">
                        {recommendation.winner.netProfit < 0
                          ? (recommendation.winner.extraProfitVsLocal > 0 
                              ? `Saves ₹${recommendation.winner.extraProfitVsLocal.toLocaleString('en-IN')} from greater loss!` 
                              : "Market prices currently below your growing cost")
                          : `+ ₹${recommendation.winner.extraProfitVsLocal.toLocaleString('en-IN')} Extra Profit!`}
                      </p>
                    </div>
                  </div>

                  <div className={`sm:col-span-4 p-4 rounded-2xl border text-center sm:text-right ${
                    recommendation.winner.netProfit < 0
                      ? 'bg-red-950/70 border-red-400/40'
                      : 'bg-emerald-900/60 border-emerald-500/30'
                  }`}>
                    <p className={`text-[11px] ${
                      recommendation.winner.netProfit < 0 ? 'text-red-200 font-bold uppercase tracking-wider' : 'text-emerald-200'
                    }`}>
                      {recommendation.winner.netProfit < 0 ? 'Total Net Loss in Hand' : 'Total Net Profit in Hand'}
                    </p>
                    <p className={`text-2xl sm:text-3xl font-black ${
                      recommendation.winner.netProfit < 0 ? 'text-white bg-red-950/80 px-2 py-0.5 rounded-xl border border-red-500/50 inline-block' : 'text-white'
                    }`}>
                      {recommendation.winner.netProfit < 0 
                        ? `- ₹${Math.abs(recommendation.winner.netProfit).toLocaleString('en-IN')}` 
                        : `₹${recommendation.winner.netProfit.toLocaleString('en-IN')}`}
                    </p>
                    <p className={`text-[11px] mt-1 font-bold ${
                      recommendation.winner.netProfit < 0 ? 'text-red-300' : 'text-emerald-300'
                    }`}>
                      @ ₹{recommendation.winner.ratePerUnit}/{recommendation.unit}
                    </p>
                  </div>
                </div>

                {/* Exporter Threshold & Transport Note */}
                <div className={`mt-4 pt-3 border-t flex flex-wrap items-center justify-between gap-2 text-xs ${
                  recommendation.winner.netProfit < 0
                    ? 'border-red-400/30 text-red-100'
                    : 'border-emerald-500/30 text-emerald-100'
                }`}>
                  <span className="flex items-center gap-1.5">
                    <Truck className="w-4 h-4 text-yellow-300" />
                    <span>
                      Transport: <strong>{recommendation.hasFreeExporterPickup ? 'Free Farmgate Pickup (10+ Tonne Order)' : 'Added for Less Quantity (40 km)'}</strong>
                    </span>
                  </span>
                  <span className={`font-semibold ${
                    recommendation.winner.netProfit < 0 ? 'text-red-200' : 'text-emerald-200'
                  }`}>
                    Total Volume: <strong className="text-white">{recommendation.qtyInTonnes} Tonnes</strong>
                  </span>
                </div>
              </div>

              {/* ================================================================= */}
              {/* AI SMART ECONOMIST ADVICE */}
              {/* ================================================================= */}
              <div className="bg-white p-5 rounded-3xl border border-gray-200/90 shadow-sm space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-gray-900 border-b border-gray-100 pb-2">
                  <Sparkles className="w-4 h-4 text-green-600" />
                  <span>Kisan Setu Smart Advice</span>
                </div>
                <div className="text-xs text-gray-700 leading-relaxed whitespace-pre-line">
                  {recommendation.aiAdvice}
                </div>
              </div>

              {/* ================================================================= */}
              {/* SIDE-BY-SIDE CHANNEL COMPARISON CARDS */}
              {/* ================================================================= */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-gray-900">
                    Compare Selling Options ({recommendation.channels.length} Channels)
                  </h3>
                  <span className="text-xs text-gray-500">Transport & Mandi Fees Deducted</span>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {recommendation.channels.map((channel) => {
                    const isWinner = channel.id === recommendation.winner.id;
                    const isExporter = channel.id === 'exporter';
                    const isLoss = channel.netProfit < 0;

                    return (
                      <div
                        key={channel.id}
                        className={`rounded-3xl border p-5 transition-all relative overflow-hidden ${
                          isLoss
                            ? isWinner
                              ? 'bg-red-50/40 border-red-500 shadow-md ring-2 ring-red-500/20'
                              : 'bg-red-50/15 border-red-200 shadow-sm hover:border-red-300'
                            : isWinner 
                              ? 'bg-white border-emerald-500 shadow-md ring-2 ring-emerald-500/20' 
                              : 'bg-white border-gray-200 shadow-sm hover:border-gray-300'
                        }`}
                      >
                        {isWinner && (
                          <div className={`absolute top-0 right-0 text-white text-[10px] font-black px-3 py-1 rounded-bl-xl shadow-xs flex items-center gap-1 ${
                            isLoss ? 'bg-red-600' : 'bg-emerald-600'
                          }`}>
                            {isLoss ? (
                              <AlertCircle className="w-3 h-3 text-white" />
                            ) : (
                              <Award className="w-3 h-3 text-yellow-300" />
                            )}
                            <span>{isLoss ? 'LOWEST LOSS OPTION' : 'BEST CHOICE'}</span>
                          </div>
                        )}

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-extrabold text-base text-gray-900">{channel.name}</h4>
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                                channel.id === 'exporter' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' :
                                channel.id === 'distant_mandi' ? 'bg-blue-50 text-blue-800 border-blue-200' :
                                channel.id === 'marketplace' ? 'bg-amber-50 text-amber-800 border-amber-200' :
                                'bg-gray-50 text-gray-700 border-gray-200'
                              }`}>
                                {channel.type}
                              </span>
                            </div>

                            <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
                              <Truck className="w-3.5 h-3.5 text-gray-400" />
                              <span>Distance: <strong>{channel.distanceKm === 0 ? 'Farmgate (0 km)' : `${channel.distanceKm} km`}</strong></span>
                              <span>•</span>
                              <span>{channel.destination}</span>
                            </p>

                            {/* Exporter Tonne Threshold Warning / Note */}
                            {isExporter && channel.thresholdInfo && (
                              <div className={`mt-1.5 inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-md border font-semibold ${
                                recommendation.hasFreeExporterPickup 
                                  ? 'bg-green-50 text-green-800 border-green-200' 
                                  : 'bg-amber-50 text-amber-900 border-amber-300'
                              }`}>
                                <Scale className="w-3 h-3" />
                                <span>{channel.thresholdInfo}</span>
                              </div>
                            )}
                          </div>

                          <div className="text-left sm:text-right">
                            <p className="text-[11px] text-gray-500">Selling Price</p>
                            <p className="text-lg font-black text-gray-900">₹{channel.ratePerUnit} <span className="text-xs font-medium text-gray-500">/{recommendation.unit}</span></p>
                          </div>
                        </div>

                        {/* Financial Breakdown Table */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-gray-50/80 p-3 rounded-2xl border border-gray-100 text-xs mb-3">
                          <div>
                            <span className="text-[10px] text-gray-500 block">Total Crop Income</span>
                            <span className="font-bold text-gray-800">₹{channel.grossRevenue.toLocaleString('en-IN')}</span>
                          </div>

                          <div>
                            <span className="text-[10px] text-gray-500 block">Transport Cost</span>
                            <span className={`font-bold ${channel.logisticsCost === 0 ? 'text-green-700 font-extrabold' : 'text-red-600'}`}>
                              {channel.logisticsCost === 0 ? '₹0 (Free Pickup)' : `- ₹${channel.logisticsCost.toLocaleString('en-IN')}`}
                            </span>
                          </div>

                          <div>
                            <span className="text-[10px] text-gray-500 block">Mandi Tax / Fee</span>
                            <span className="font-bold text-gray-700">
                              {channel.mandiFee === 0 ? '₹0' : `- ₹${channel.mandiFee.toLocaleString('en-IN')}`}
                            </span>
                          </div>

                          <div className={`p-1.5 rounded-xl transition-all ${
                            isLoss 
                              ? 'bg-red-100/80 border border-red-300 ring-1 ring-red-400/30' 
                              : 'bg-emerald-50/60 border border-emerald-200'
                          }`}>
                            <span className={`text-[10px] font-bold block ${isLoss ? 'text-red-800' : 'text-emerald-800'}`}>
                              {isLoss ? 'Net Loss in Hand' : 'Net Profit in Hand'}
                            </span>
                            <span className={`text-sm font-black ${isLoss ? 'text-red-600' : 'text-emerald-700'}`}>
                              {isLoss 
                                ? `- ₹${Math.abs(channel.netProfit).toLocaleString('en-IN')}` 
                                : `₹${channel.netProfit.toLocaleString('en-IN')}`}
                            </span>
                          </div>
                        </div>

                        {/* Vehicle & Logistics Details */}
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-600 pt-1 border-t border-gray-100">
                          <div className="flex items-center gap-1.5 text-[11px]">
                            <Truck className="w-3.5 h-3.5 text-gray-400" />
                            <span>Transport: <strong className="text-gray-800">{channel.vehicleType}</strong></span>
                            {channel.logisticsPerQuintal > 0 && (
                              <span className="text-gray-400 font-mono">(₹{channel.logisticsPerQuintal}/qtl)</span>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => handleActionClick(channel)}
                            className={`py-2 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                              isWinner
                                ? isLoss
                                  ? 'bg-red-600 hover:bg-red-700 text-white shadow-xs'
                                  : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                                : 'bg-gray-100 hover:bg-gray-200 text-gray-800'
                            }`}
                          >
                            <span>{channel.actionText}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* PHOTO UPLOAD & CAMERA MODAL */}
      {/* ========================================================================= */}
      {showPhotoModal && (
        <ProducePhotoUpload
          currentImage={image}
          onSave={(newImg) => {
            setImage(newImg);
            setShowPhotoModal(false);
            showToast("Crop photo updated successfully!", "success");
          }}
          onClose={() => setShowPhotoModal(false)}
        />
      )}

      {/* ========================================================================= */}
      {/* ACTION CONFIRMATION MODAL */}
      {/* ========================================================================= */}
      {successModal && (
        <div className="fixed inset-0 z-[100000] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mx-auto ${
              successModal.netProfit < 0 ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-700'
            }`}>
              {successModal.netProfit < 0 ? <AlertCircle className="w-6 h-6" /> : <CheckCircle2 className="w-6 h-6" />}
            </div>

            <div className="text-center">
              <h3 className="text-lg font-bold text-gray-900">Proceed with {successModal.name}</h3>
              <p className="text-xs text-gray-600 mt-1">
                You are connecting to sell <strong className="text-gray-900">{quantity} {unit} of {crop}</strong> at the recommended price of <strong className={successModal.netProfit < 0 ? "text-red-700" : "text-green-700"}>₹{successModal.ratePerUnit}/{unit}</strong>.
              </p>
            </div>

            <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 space-y-2 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-gray-500">{successModal.netProfit < 0 ? 'Expected Net Loss:' : 'Expected Net In-Hand:'}</span>
                <span className={`font-extrabold text-sm ${successModal.netProfit < 0 ? 'text-red-600' : 'text-emerald-700'}`}>
                  {successModal.netProfit < 0 
                    ? `- ₹${Math.abs(successModal.netProfit).toLocaleString('en-IN')}` 
                    : `₹${successModal.netProfit.toLocaleString('en-IN')}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Transport Arrangement:</span>
                <span className="font-bold text-gray-800">{successModal.vehicleType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Destination:</span>
                <span className="font-semibold text-gray-800">{successModal.destination}</span>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSuccessModal(null)}
                className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-700 text-xs font-bold hover:bg-gray-50 cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => {
                  setSuccessModal(null);
                  showToast(`Order slot locked with ${successModal.name}! Transport notified.`, "success");
                }}
                className={`flex-1 py-2.5 rounded-xl text-white text-xs font-extrabold shadow-sm cursor-pointer ${
                  successModal.netProfit < 0 ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'
                }`}
              >
                Confirm & Dispatch
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
