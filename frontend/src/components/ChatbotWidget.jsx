import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { 
  Sprout, 
  Sparkles, 
  X, 
  Send, 
  Mic, 
  MicOff, 
  RotateCcw, 
  MessageSquare, 
  ChevronDown, 
  Copy, 
  Check, 
  Bot, 
  User as UserIcon,
  HelpCircle,
  Phone,
  Volume2
} from 'lucide-react';
import { chatService } from '../services/chatService';
import { useAuth } from '../context/AuthContext';

export const ChatbotWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Namaste! 🙏 I am **Setu AI**, your intelligent guide for the **Kisan Setu** platform.\n\nHow can I help you today? You can ask in **English, Hindi (हिंदी), or Hinglish**!",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [hasUnread, setHasUnread] = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const recognitionRef = useRef(null);
  const location = useLocation();
  const { user } = useAuth();

  const isDashboard = location.pathname.startsWith('/farmer') || 
                      location.pathname.startsWith('/consumer') || 
                      location.pathname.startsWith('/exporter');

  // Detect current portal role
  const currentRole = location.pathname.startsWith('/farmer') ? 'farmer' :
                      location.pathname.startsWith('/consumer') ? 'consumer' :
                      location.pathname.startsWith('/exporter') ? 'exporter' : 'general';

  // Quick suggestion prompts
  const suggestions = [
    { label: "🎙️ List produce by voice", query: "How do I list my crops using voice recording?" },
    { label: "📊 Mandi & MSP prices", query: "How can I check live Mandi rates and government MSP prices?" },
    { label: "📸 Crop photo upload", query: "How do I upload or click photos of my produce in My Store?" },
    { label: "📞 Support toll-free & email", query: "What is the Kisan Setu customer care toll-free number and email?" },
    { label: "🚚 Order tracking & transport", query: "How does the transparent pricing and logistics transport work?" },
    { label: "🏢 Bulk demand for exporters", query: "How can farmers respond to bulk institutional and export demand?" }
  ];

  // Auto-scroll to bottom of chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      setHasUnread(false);
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen, messages]);

  // Speech Recognition setup (Web Speech API)
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'hi-IN'; // Supports Hindi and Indian English

      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onerror = (e) => {
        console.error('Speech recognition error:', e);
        setIsListening(false);
      };
      recognition.onresult = (e) => {
        const transcript = e.results[0][0].transcript;
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
        setIsListening(false);
      };
      recognitionRef.current = recognition;
    }
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition is not supported in this browser. Please type your message.");
      return;
    }
    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
  };

  const handleSend = async (customMessage) => {
    const messageToSend = (typeof customMessage === 'string' ? customMessage : input).trim();
    if (!messageToSend || loading) return;

    const userMsg = {
      role: 'user',
      content: messageToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    try {
      // Build history for context
      const history = newMessages.slice(-6).map(m => ({
        role: m.role,
        content: m.content
      }));

      const res = await chatService.sendMessage({
        message: messageToSend,
        history,
        language: 'Hindi / English',
        role: currentRole
      });

      const replyText = res.reply || "I am here to help you navigate Kisan Setu! Please ask your question.";
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: replyText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);

      if (!isOpen) {
        setHasUnread(true);
      }
    } catch (err) {
      console.error('Chat error:', err);
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: "Sorry, I am having trouble connecting right now. For urgent help, call our Toll-Free Helpline: **1800-889-7388** or email **kisansetusupport@gmail.com**.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleClearChat = () => {
    setMessages([
      {
        role: 'assistant',
        content: "Chat cleared! How can I assist you with Kisan Setu today?",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  const handleCopy = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  // Do not render on login/landing page
  if (location.pathname === '/' || location.pathname === '/login') {
    return null;
  }

  // Helper to render markdown-like bold text and line breaks safely
  const formatContent = (content) => {
    const paragraphs = content.split('\n');
    return paragraphs.map((para, pIdx) => {
      if (!para.trim()) return <div key={pIdx} className="h-2" />;
      
      // Split by bold (**text**)
      const parts = para.split(/(\$\$|\*\*.*?\*\*)/g);
      return (
        <p key={pIdx} className="mb-1.5 last:mb-0 leading-relaxed text-sm">
          {parts.map((part, idx) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return <strong key={idx} className="font-semibold text-gray-900">{part.slice(2, -2)}</strong>;
            }
            if (part.startsWith('* ') || part.startsWith('- ')) {
              return (
                <span key={idx} className="block pl-2 border-l-2 border-green-500 my-1 text-gray-800">
                  {part.substring(2)}
                </span>
              );
            }
            return part;
          })}
        </p>
      );
    });
  };

  return (
    <>
      {/* ========================================================================= */}
      {/* FLOATING CHATBOT TRIGGER BUTTON (RIGHT CORNER - PURE ICON) */}
      {/* ========================================================================= */}
      <div className="fixed bottom-6 right-6 z-50">
        {!isOpen && (
          <div className="relative">
            {/* Glowing Pulse Ring */}
            <div className="absolute -inset-1 rounded-full bg-gradient-to-r from-green-500 via-emerald-400 to-green-600 opacity-60 blur-sm hover:opacity-100 transition-opacity animate-pulse pointer-events-none" />

            {/* Circular Floating Icon Button (Pure icon, no bar) */}
            <button
              onClick={() => setIsOpen(true)}
              className="relative w-14 h-14 rounded-full bg-gradient-to-tr from-green-700 via-emerald-600 to-green-500 text-white shadow-xl shadow-green-700/35 flex items-center justify-center border-2 border-white cursor-pointer hover:scale-110 active:scale-95 transition-all duration-200"
              title="Kisan Setu AI Assistant"
              aria-label="Open Kisan Setu AI Assistant"
            >
              {/* Agricultural Sprout Graphics */}
              <div className="relative flex items-center justify-center">
                <Sprout className="w-7 h-7 text-white drop-shadow" />
                <Sparkles className="w-3.5 h-3.5 text-yellow-300 absolute -top-1 -right-2 animate-bounce" />
              </div>

              {/* Mini AI Badge */}
              <div className="absolute -bottom-1 -right-1 bg-white text-green-800 text-[10px] font-black px-1.5 py-0.5 rounded-full shadow-md border border-green-200 flex items-center gap-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                <span>AI</span>
              </div>

              {/* Unread notification ping */}
              {hasUnread && (
                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-red-500 border-2 border-white rounded-full animate-ping" />
              )}
            </button>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* CHATBOT POP-UP WINDOW (DOCKED AT BOTTOM-RIGHT) */}
      {/* ========================================================================= */}
      {isOpen && (
        <div 
          className="fixed bottom-6 right-4 sm:right-6 z-50 w-[94vw] sm:w-[410px] max-w-[430px] h-[580px] max-h-[85vh] bg-white rounded-3xl shadow-2xl border border-green-200/80 flex flex-col overflow-hidden transition-all duration-300 animate-in fade-in slide-in-from-bottom-6"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-green-800 via-green-700 to-emerald-700 p-4 text-white flex items-center justify-between shadow-md select-none">
            <div className="flex items-center gap-3">
              <div className="relative w-10 h-10 rounded-2xl bg-white/15 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white shadow-inner">
                <Sprout className="w-6 h-6 text-green-200" />
                <Sparkles className="w-3.5 h-3.5 text-yellow-300 absolute -top-1 -right-1" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-bold text-base leading-tight text-white">Kisan Setu AI</h3>
                  <span className="text-[10px] uppercase font-bold bg-green-500/30 text-green-100 px-1.5 py-0.5 rounded border border-green-400/30">
                    Gemini
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-green-100/90">
                  <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                  <span>Online • Farm & Market Guide</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={handleClearChat}
                className="p-1.5 rounded-lg hover:bg-white/10 text-green-100 transition-colors cursor-pointer"
                title="Clear conversation"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/10 text-white transition-colors cursor-pointer"
                title="Minimize chatbot"
              >
                <ChevronDown className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Quick Helpline Ribbon */}
          <div className="bg-green-50 border-b border-green-100 px-3.5 py-1.5 flex items-center justify-between text-[11px] text-green-800">
            <div className="flex items-center gap-1.5 font-medium">
              <Phone className="w-3.5 h-3.5 text-green-600" />
              <span>Toll-Free: <strong className="text-green-900">1800-889-7388</strong></span>
            </div>
            <span className="text-green-600 text-[10px]">24x7 Support</span>
          </div>

          {/* Chat Messages Stream */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-gradient-to-b from-gray-50/50 to-white">
            {messages.map((msg, idx) => (
              <div 
                key={idx} 
                className={`flex items-start gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-green-700 to-emerald-500 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                    <Sprout className="w-4 h-4" />
                  </div>
                )}

                <div className={`group relative max-w-[85%] rounded-2xl p-3 text-sm shadow-xs ${
                  msg.role === 'user' 
                    ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-tr-none' 
                    : 'bg-white text-gray-800 border border-gray-200/90 rounded-tl-none'
                }`}>
                  <div className="break-words">
                    {msg.role === 'user' ? (
                      <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                    ) : (
                      formatContent(msg.content)
                    )}
                  </div>

                  <div className={`flex items-center justify-between mt-1 text-[10px] ${
                    msg.role === 'user' ? 'text-green-100' : 'text-gray-400'
                  }`}>
                    <span>{msg.timestamp}</span>

                    {msg.role === 'assistant' && (
                      <button
                        onClick={() => handleCopy(msg.content, idx)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:text-gray-700 ml-2 cursor-pointer"
                        title="Copy answer"
                      >
                        {copiedIndex === idx ? (
                          <Check className="w-3 h-3 text-green-600" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>
                    )}
                  </div>
                </div>

                {msg.role === 'user' && (
                  <div className="w-7 h-7 rounded-full bg-gray-200 text-gray-700 flex items-center justify-center shrink-0 mt-0.5 font-bold text-xs">
                    <UserIcon className="w-4 h-4 text-gray-600" />
                  </div>
                )}
              </div>
            ))}

            {/* Typing indicator */}
            {loading && (
              <div className="flex items-start gap-2.5 justify-start animate-pulse">
                <div className="w-7 h-7 rounded-full bg-green-600 text-white flex items-center justify-center shrink-0">
                  <Sprout className="w-4 h-4" />
                </div>
                <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-none px-4 py-3 shadow-xs">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-green-600 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                    <span className="text-xs text-gray-500 font-medium ml-1.5">Setu AI is thinking...</span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Suggestion Chips (when user has not sent many messages or scrolled) */}
          {messages.length <= 3 && !loading && (
            <div className="px-3 py-2 border-t border-gray-100 bg-gray-50/70">
              <p className="text-[11px] font-semibold text-gray-500 mb-1.5 px-1">Suggested Questions:</p>
              <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                {suggestions.map((s, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(s.query)}
                    className="shrink-0 text-[11px] font-medium px-2.5 py-1 rounded-full bg-white border border-gray-200 text-gray-700 hover:border-green-400 hover:bg-green-50 hover:text-green-800 transition-colors shadow-2xs cursor-pointer"
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input Area */}
          <div className="p-3 bg-white border-t border-gray-200">
            {isListening && (
              <div className="mb-2 px-3 py-1.5 bg-red-50 border border-red-200 rounded-xl flex items-center justify-between text-xs text-red-700 animate-pulse">
                <span className="font-semibold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-red-600 animate-ping" />
                  Listening... Speak your question now
                </span>
                <button 
                  onClick={toggleListening}
                  className="font-bold underline hover:text-red-900 cursor-pointer"
                >
                  Done
                </button>
              </div>
            )}

            <div className="flex items-center gap-2 bg-gray-100/90 rounded-2xl p-1.5 border border-gray-200 focus-within:border-green-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-green-500/20 transition-all">
              {/* Mic Button */}
              <button
                type="button"
                onClick={toggleListening}
                className={`p-2 rounded-xl transition-all cursor-pointer ${
                  isListening 
                    ? 'bg-red-500 text-white animate-bounce' 
                    : 'text-gray-500 hover:text-green-700 hover:bg-green-50'
                }`}
                title={isListening ? "Stop listening" : "Speak your question (Hindi / English)"}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              {/* Text Input */}
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={isListening ? "Listening..." : "Ask in Hindi, English, Hinglish..."}
                disabled={loading}
                className="flex-1 bg-transparent border-none text-sm text-gray-900 placeholder-gray-400 focus:outline-none px-1"
              />

              {/* Send Button */}
              <button
                type="button"
                onClick={() => handleSend()}
                disabled={!input.trim() || loading}
                className={`p-2 rounded-xl text-white transition-all cursor-pointer ${
                  input.trim() && !loading
                    ? 'bg-green-600 hover:bg-green-700 shadow-sm active:scale-95'
                    : 'bg-gray-300 cursor-not-allowed opacity-60'
                }`}
                title="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-between text-[10px] text-gray-400 mt-2 px-1">
              <span>Powered by Gemini • Kisan Setu</span>
              <span>🌾 100% Free AI Assistance</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
