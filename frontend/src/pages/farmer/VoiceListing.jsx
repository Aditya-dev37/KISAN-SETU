import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, 
  MicOff, 
  Sparkles, 
  Volume2, 
  Info, 
  CheckCircle2, 
  Loader2, 
  Languages, 
  RotateCcw, 
  ArrowRight, 
  Send, 
  AlertCircle, 
  FileText,
  AlertTriangle,
  Clock
} from 'lucide-react';
import { nlpService } from '../../services/nlpService';
import { productService } from '../../services/productService';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition';
import { formatIndianDate } from '../../utils/formatters';
import { ProducePhotoUpload } from '../../components/ProducePhotoUpload';

export const VoiceListing = () => {
  const { showToast } = useToast();
  const { t } = useAuth();

  const [selectedLanguage, setSelectedLanguage] = useState('hi-IN');
  const [currentState, setCurrentState] = useState(1); // 1: Idle, 2: Listening, 3: Processing, 4: Result, 5: Invalid/Out-of-context
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTranscript, setActiveTranscript] = useState('');
  const [manualText, setManualText] = useState('');
  const [showManualInput, setShowManualInput] = useState(false);
  const [outOfContextError, setOutOfContextError] = useState('');
  const [pauseCountdown, setPauseCountdown] = useState(null);

  const pauseTimerRef = useRef(null);
  const countdownIntervalRef = useRef(null);

  const {
    isListening,
    transcript,
    interimTranscript,
    error: speechError,
    isSupported,
    startListening,
    stopListening,
    resetTranscript
  } = useSpeechRecognition(selectedLanguage);

  // Form extracted fields (State 4)
  const [extractedForm, setExtractedForm] = useState({
    crop: 'Tomato',
    name: 'Hybrid Red Tomato',
    category: 'Vegetables',
    quantity: 100,
    unit: 'kg',
    variety: 'Hybrid Red',
    harvestDate: formatIndianDate(new Date()),
    qualityGrade: 'A',
    expectedPrice: 32,
    farmerPrice: 32,
    description: 'Freshly harvested hybrid tomatoes.',
    image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=600&auto=format&fit=crop&q=80',
    rawTranscript: '',
    language: 'hi'
  });

  // Clear timers helper
  const clearPauseTimers = () => {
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

  // Keep active transcript updated while listening
  useEffect(() => {
    if (transcript || interimTranscript) {
      const combined = (transcript + ' ' + interimTranscript).trim();
      setActiveTranscript(combined);
    }
  }, [transcript, interimTranscript]);

  // 4-SECOND PAUSE DETECTION:
  // When farmer speaks and then pauses for 4 seconds, auto-submit and auto-fill!
  useEffect(() => {
    if (currentState !== 2 || !isListening) {
      clearPauseTimers();
      return;
    }

    const currentText = (transcript + ' ' + interimTranscript).trim();
    if (currentText.length < 3) {
      clearPauseTimers();
      return;
    }

    // Reset countdown and timer whenever new speech is heard
    clearPauseTimers();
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
      // 4 seconds of silence completed! Auto-fill without manual click!
      handleStopListening();
    }, 4000);

    return () => {
      clearPauseTimers();
    };
  }, [transcript, interimTranscript, isListening, currentState]);

  const handleStartListening = () => {
    clearPauseTimers();
    resetTranscript();
    setActiveTranscript('');
    setOutOfContextError('');
    const started = startListening(selectedLanguage);
    if (started !== false) {
      setCurrentState(2);
    } else {
      showToast("Could not access microphone. You can type in the phrase below.", "error");
      setShowManualInput(true);
    }
  };

  const handleStopListening = async () => {
    clearPauseTimers();
    stopListening();
    const finalPhrase = (activeTranscript || transcript).trim();
    if (!finalPhrase) {
      showToast("No speech detected. Please speak into the mic.", "error");
      setCurrentState(1);
      return;
    }
    await processTranscriptWithNlp(finalPhrase);
  };

  const processTranscriptWithNlp = async (phraseToProcess) => {
    clearPauseTimers();
    setCurrentState(3); // move to processing
    try {
      const response = await nlpService.standardizeVoiceListing(
        phraseToProcess, 
        selectedLanguage.split('-')[0]
      );

      // Check if out of context / invalid data
      if (response && response.isOutOfContext) {
        setOutOfContextError(response.error);
        setCurrentState(5); // Show out of context screen
        return;
      }

      if (response && response.success && response.data) {
        setExtractedForm(response.data);
        showToast("Voice transcribed & data auto-filled successfully!");
        setCurrentState(4); // move to auto-filled result form
      } else {
        throw new Error(response?.error || "Could not recognize produce details");
      }
    } catch (err) {
      console.error("NLP processing error:", err);
      setOutOfContextError("Could not recognize crop or farming details from: \"" + phraseToProcess + "\". Please record again mentioning your crop and quantity.");
      setCurrentState(5);
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setExtractedForm(prev => ({ 
      ...prev, 
      [name]: (name === 'quantity' || name === 'expectedPrice' || name === 'farmerPrice') 
        ? (parseFloat(value) || 0) 
        : value 
    }));
  };

  const handlePublishListing = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await productService.addProduct({
        name: extractedForm.name || `${extractedForm.variety} ${extractedForm.crop}`,
        category: extractedForm.category || "Vegetables",
        quantity: extractedForm.quantity,
        unit: extractedForm.unit,
        farmerPrice: extractedForm.farmerPrice || extractedForm.expectedPrice,
        qualityGrade: extractedForm.qualityGrade,
        harvestDate: extractedForm.harvestDate,
        description: extractedForm.description,
        image: extractedForm.image || "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=600&auto=format&fit=crop&q=80"
      });

      showToast("Listing published to My Store successfully!");
      setCurrentState(1);
      setActiveTranscript('');
      resetTranscript();
    } catch (err) {
      showToast("Listing publication failed", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const languageOptions = [
    { code: 'hi-IN', label: 'Hindi (हिंदी)', sample: "मेरे पास 150 किलो हाइब्रिड टमाटर है, कल तोड़ा था, भाव 30 रुपये" },
    { code: 'mr-IN', label: 'Marathi (मराठी)', sample: "माझ्याकडे 40 क्विंटल शरबती गहू आहे, भाव 2450 रुपये" },
    { code: 'pa-IN', label: 'Punjabi (ਪੰਜਾਬੀ)', sample: "ਮੇਰੇ ਕੋਲ 200 ਕਿਲੋ ਨਾਸਿਕ ਪਿਆਜ਼ ਹੈ, ਰੇਟ 28 ਰੁਪਏ" },
    { code: 'en-IN', label: 'English (India)', sample: "I have 500 kg fresh A-grade potatoes, harvested today, price 25 per kg" },
    { code: 'ta-IN', label: 'Tamil (தமிழ்)', sample: "என்னிடம் 100 கிலோ தக்காளி உள்ளது, விலை 30 ரூபாய்" },
    { code: 'te-IN', label: 'Telugu (తెలుగు)', sample: "నా దగ్గర 200 కిలోల ఉల్లిపాయలు ఉన్నాయి, ధర 28 రూపాయలు" }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Multilingual Voice AI • Auto-Fill on 4s Pause • Produce Verification</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
          {t('voiceListingTitle', 'Voice Listing Assistant')}
        </h1>
        <p className="text-sm text-gray-500 mt-0.5">
          {t('voiceListingSubtitle', 'Speak naturally in your native language. When you finish speaking, the AI automatically extracts and enters your crop data!')}
        </p>
      </div>

      {/* Main Grid: 12 Cols */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Dialect & Guidance (5 Cols) */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-gray-200/80 shadow-xs space-y-6">
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Languages className="w-4 h-4 text-emerald-600" />
              <span>Select Spoken Language / Dialect</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {languageOptions.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => setSelectedLanguage(lang.code)}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    selectedLanguage === lang.code
                      ? 'border-emerald-600 bg-emerald-50/70 text-emerald-900 font-bold ring-1 ring-emerald-600'
                      : 'border-gray-200 hover:border-gray-300 text-gray-700'
                  }`}
                >
                  <div className="text-xs font-semibold">{lang.label}</div>
                  <div className="text-[10px] text-gray-400 mt-0.5">{lang.code}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-gray-50 border border-gray-200/70 space-y-3">
            <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-emerald-600" />
              <span>How To Speak Naturally</span>
            </h4>
            <div className="space-y-2 text-xs text-gray-600">
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">1</span>
                <p>State your <strong>Crop Name</strong> (e.g. Tamatar, Gehun, Pyaz, Aloo, Mirchi, Milk).</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">2</span>
                <p>Mention <strong>Quantity</strong> & <strong>Price</strong> (e.g. "100 kilo, bhav 30 rupaye").</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">3</span>
                <p><strong>Auto-Fill:</strong> Stop speaking for 4 seconds — the AI will automatically fill the form!</p>
              </div>
            </div>
          </div>

          {/* Clickable Quick Sample Phrases */}
          <div className="pt-4 border-t border-gray-100 space-y-2">
            <span className="text-xs font-bold text-gray-700 uppercase tracking-wider block mb-1">
              Try Speaking Or Click To Test
            </span>
            {languageOptions.map((item, idx) => (
              <div 
                key={idx} 
                onClick={() => {
                  setSelectedLanguage(item.code);
                  setActiveTranscript(item.sample);
                  processTranscriptWithNlp(item.sample);
                }}
                className="p-3 bg-gray-50 hover:bg-emerald-50/60 rounded-xl border border-gray-100 hover:border-emerald-200 transition-colors cursor-pointer group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-emerald-700 uppercase">{item.label}</span>
                  <span className="text-[10px] text-gray-400 group-hover:text-emerald-700 font-medium">Click to test →</span>
                </div>
                <p className="text-xs text-gray-700 italic mt-1 font-sans">"{item.sample}"</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Interactive Voice Flow (7 Cols) */}
        <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-2xl border border-gray-200/80 shadow-xs space-y-6">
          {/* Audio Permission / Browser Notice */}
          {speechError && (
            <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2.5 text-amber-900 text-xs">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">{speechError}</p>
                <p className="text-gray-500 mt-0.5">You can also type your spoken phrase below to test the NLP translation engine.</p>
              </div>
            </div>
          )}

          {/* STATE 1: IDLE */}
          {currentState === 1 && (
            <div className="flex flex-col items-center justify-center py-10 text-center space-y-5">
              <div className="relative">
                <div className="absolute -inset-4 rounded-full bg-emerald-100 animate-pulse opacity-60" />
                <button
                  onClick={handleStartListening}
                  className="relative w-24 h-24 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center shadow-xl shadow-emerald-600/30 transition-all hover:scale-105 cursor-pointer active:scale-95"
                  title="Click to start listening"
                >
                  <Mic className="w-10 h-10" />
                </button>
              </div>
              <div>
                <h3 className="text-lg font-black text-gray-900">{t('clickToSpeak', 'Tap Mic & Speak in Your Native Dialect')}</h3>
                <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                  Say your crop name, quantity, quality grade, and expected price. Pause for 4 seconds when done to auto-fill!
                </p>
              </div>

              {/* Manual text entry fallback toggle */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setShowManualInput(!showManualInput)}
                  className="text-xs text-emerald-700 hover:text-emerald-800 font-semibold underline"
                >
                  {showManualInput ? "Hide text entry" : "Prefer typing your phrase?"}
                </button>
              </div>

              {showManualInput && (
                <div className="w-full max-w-md space-y-2 pt-2">
                  <textarea
                    rows={2}
                    value={manualText}
                    onChange={(e) => setManualText(e.target.value)}
                    placeholder="e.g. Mere paas 100 kilo Desi Pyaz hai, bhav 25 rupaye..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (manualText.trim()) {
                        setActiveTranscript(manualText.trim());
                        processTranscriptWithNlp(manualText.trim());
                      }
                    }}
                    className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
                  >
                    Translate & Extract with AI
                  </button>
                </div>
              )}
            </div>
          )}

          {/* STATE 2: LISTENING (REAL AUDIO RECOGNITION ACTIVE) */}
          {currentState === 2 && (
            <div className="flex flex-col items-center justify-center py-8 text-center space-y-5">
              <div className="relative">
                <div className="absolute -inset-5 rounded-full bg-rose-200 animate-ping opacity-75" />
                <div className="relative w-24 h-24 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-xl shadow-rose-600/30">
                  <Mic className="w-10 h-10 animate-pulse" />
                </div>
              </div>

              <div>
                <h3 className="text-lg font-black text-rose-600 animate-pulse">
                  Listening to your microphone...
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Speaking in {languageOptions.find(l => l.code === selectedLanguage)?.label || 'Selected Language'}
                </p>
              </div>

              {/* 4-SECOND PAUSE COUNTDOWN BADGE */}
              {pauseCountdown !== null ? (
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 font-bold text-xs animate-pulse">
                  <Clock className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Pause detected: Auto-filling in {pauseCountdown}s...</span>
                </div>
              ) : (
                <p className="text-[11px] text-gray-400 italic">
                  Take a 4-second pause when finished to auto-fill automatically
                </p>
              )}

              {/* Dynamic Waveform Visualizer */}
              <div className="flex items-center justify-center gap-1.5 h-10 w-full max-w-xs">
                {[45, 80, 30, 95, 60, 85, 40, 90, 35, 75, 55, 80, 65, 90].map((h, i) => (
                  <span
                    key={i}
                    className="w-1.5 bg-rose-500 rounded-full transition-all duration-150 animate-pulse"
                    style={{
                      height: `${h}%`,
                      animationDelay: `${i * 80}ms`
                    }}
                  />
                ))}
              </div>

              {/* Real-time transcribed text display */}
              <div className="w-full p-4 rounded-2xl bg-rose-50/60 border border-rose-200 text-left min-h-[70px]">
                <div className="text-[10px] uppercase font-bold text-rose-700 mb-1 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-rose-600 animate-ping" />
                  <span>Live Transcribed Speech:</span>
                </div>
                <p className="text-sm font-semibold text-gray-900 break-words">
                  {activeTranscript || (
                    <span className="text-gray-400 font-normal italic">
                      Start speaking into your mic (e.g. "Mere paas 100 kilo tamatar hai, bhav 30 rupaye...")
                    </span>
                  )}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={handleStopListening}
                  className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Fill Now (or pause 4s)</span>
                </button>

                <button
                  onClick={() => {
                    clearPauseTimers();
                    stopListening();
                    setCurrentState(1);
                    resetTranscript();
                  }}
                  className="px-4 py-3 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-100 font-semibold text-xs transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* STATE 3: PROCESSING WITH NLP & TRANSLATING */}
          {currentState === 3 && (
            <div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
              <Loader2 className="w-12 h-12 animate-spin text-emerald-600" />
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  Transcribing & Auto-filling Produce Fields...
                </h3>
                <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                  Extracting crop, quantity, quality grade, and translating vernacular phrasing into English listing parameters.
                </p>
              </div>
            </div>
          )}

          {/* STATE 5: INVALID OR OUT-OF-CONTEXT ERROR */}
          {currentState === 5 && (
            <div className="flex flex-col items-center justify-center py-8 text-center space-y-5 animate-in fade-in duration-200">
              <div className="w-16 h-16 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center border-2 border-rose-300 shadow-lg shadow-rose-600/10">
                <AlertTriangle className="w-8 h-8" />
              </div>

              <div className="max-w-md space-y-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200">
                  <span>Out of Context / Invalid Data</span>
                </span>
                <h3 className="text-lg font-black text-gray-900">
                  Produce Not Recognized (अमान्य विवरण)
                </h3>
                <p className="text-xs text-rose-700 font-medium">
                  {outOfContextError}
                </p>

                {activeTranscript && (
                  <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs text-gray-700 italic text-left">
                    <span className="text-[10px] font-bold text-gray-400 uppercase block not-italic">Heard phrase:</span>
                    "{activeTranscript}"
                  </div>
                )}

                <div className="text-[11px] text-emerald-800 bg-emerald-50 p-3 rounded-xl border border-emerald-200 text-left">
                  💡 <strong>Tip for farmers:</strong> Please speak your crop name and quantity clearly.
                  <ul className="list-disc list-inside mt-1 space-y-0.5 text-gray-600">
                    <li>"Mere paas 100 kilo tamatar hai, bhav 30 rupaye"</li>
                    <li>"40 quintal gehun rate 2450"</li>
                    <li>"200 kg Desi Kanda rate 28 rupaye"</li>
                  </ul>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleStartListening}
                  className="px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs shadow-lg shadow-emerald-600/25 transition-all flex items-center gap-2 cursor-pointer active:scale-95"
                >
                  <Mic className="w-4 h-4" />
                  <span>Record Again (दोबारा बोलें)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCurrentState(1);
                    setShowManualInput(true);
                  }}
                  className="px-4 py-3 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-100 font-semibold text-xs transition-colors"
                >
                  Type Manually
                </button>
              </div>
            </div>
          )}

          {/* STATE 4: RESULT REVIEW & EDITABLE PRE-FILLED FORM */}
          {currentState === 4 && (
            <div className="space-y-6">
              {/* Spoken Quote & Translated Badge */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-50 via-teal-50/50 to-white border border-emerald-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Auto-Filled from Voice Speech</span>
                  </span>
                  <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full border border-emerald-300">
                    ✅ Verified Crop Produce
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-white/80 border border-emerald-100 text-xs text-gray-800 italic">
                  "{extractedForm.rawTranscript || activeTranscript}"
                </div>

                <div className="flex items-center justify-between text-[11px] text-gray-500 pt-1">
                  <span>Standardized English Name: <strong className="text-emerald-900">{extractedForm.name}</strong></span>
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentState(1);
                      resetTranscript();
                      setActiveTranscript('');
                    }}
                    className="text-emerald-700 hover:text-emerald-800 font-bold underline flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Speak Again</span>
                  </button>
                </div>
              </div>

              {/* Editable Pre-Filled Form */}
              <form onSubmit={handlePublishListing} className="space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                  <h3 className="text-sm font-bold text-gray-900">Auto-Filled Listing Parameters</h3>
                  <span className="text-xs text-emerald-700 font-semibold">Ready to Publish</span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Product Title (English)</label>
                    <input
                      type="text"
                      name="name"
                      value={extractedForm.name}
                      onChange={handleFormChange}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm font-medium focus:ring-2 focus:ring-emerald-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Commodity / Variety</label>
                    <input
                      type="text"
                      name="variety"
                      value={extractedForm.variety}
                      onChange={handleFormChange}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm font-medium focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Quantity</label>
                    <input
                      type="number"
                      name="quantity"
                      value={extractedForm.quantity}
                      onChange={handleFormChange}
                      min="1"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm font-bold focus:ring-2 focus:ring-emerald-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Unit</label>
                    <select
                      name="unit"
                      value={extractedForm.unit}
                      onChange={handleFormChange}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm font-semibold bg-white focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="kg">kg</option>
                      <option value="quintal">quintal</option>
                      <option value="litre">litre</option>
                      <option value="dozen">dozen</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Price (₹/unit)</label>
                    <input
                      type="number"
                      name="farmerPrice"
                      value={extractedForm.farmerPrice || extractedForm.expectedPrice}
                      onChange={handleFormChange}
                      min="1"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm font-black text-emerald-700 focus:ring-2 focus:ring-emerald-500"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Harvest Date (DD/MM/YYYY)
                    </label>
                    <input
                      type="text"
                      name="harvestDate"
                      value={extractedForm.harvestDate}
                      onChange={handleFormChange}
                      placeholder="DD/MM/YYYY (e.g. 15/03/2025)"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm font-semibold text-gray-900 bg-white focus:ring-2 focus:ring-emerald-500"
                    />
                    <p className="text-[10px] text-gray-400 mt-1">Indian format: Day/Month/Year (supports 1+ year stored produce)</p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Quality Grade</label>
                    <select
                      name="qualityGrade"
                      value={extractedForm.qualityGrade}
                      onChange={handleFormChange}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm bg-white font-bold focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="A">Grade A (Prime / Export)</option>
                      <option value="B">Grade B (Standard Market)</option>
                      <option value="C">Grade C (Processing)</option>
                    </select>
                  </div>
                </div>

                {/* Interactive Produce Photo Upload & Live Camera Capture */}
                <ProducePhotoUpload
                  value={extractedForm.image}
                  onChange={(newImg) => setExtractedForm(prev => ({ ...prev, image: newImg }))}
                  label="Produce Photo / फसल की फोटो"
                />

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Translated Description</label>
                  <textarea
                    name="description"
                    rows={2}
                    value={extractedForm.description}
                    onChange={handleFormChange}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                {/* Buttons */}
                <div className="flex items-center gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentState(1);
                      resetTranscript();
                      setActiveTranscript('');
                    }}
                    className="px-4 py-3 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Re-Record</span>
                  </button>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/25 active:scale-98 cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Publishing to Store...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Confirm & Publish to My Store</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
