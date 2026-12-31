import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  Camera, 
  UploadCloud, 
  X, 
  Check, 
  RotateCcw, 
  Image as ImageIcon, 
  Trash2, 
  SwitchCamera,
  AlertCircle,
  Sparkles,
  CheckCircle2
} from 'lucide-react';
import { useToast } from '../context/ToastContext';

// Helper: Compress and resize image to prevent gigantic payloads
const compressImage = (fileOrDataUrl, maxWidth = 900, maxHeight = 900, quality = 0.82) => {
  return new Promise((resolve, reject) => {
    const processImage = (src) => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;
        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = (e) => reject(e);
      img.src = src;
    };

    if (typeof fileOrDataUrl === 'string') {
      processImage(fileOrDataUrl);
    } else {
      const reader = new FileReader();
      reader.onload = (e) => processImage(e.target.result);
      reader.onerror = (e) => reject(e);
      reader.readAsDataURL(fileOrDataUrl);
    }
  });
};

export const ProducePhotoUpload = ({ 
  value, 
  onChange, 
  label = "Produce Photo / फसल की फोटो",
  defaultPlaceholder = "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=600&auto=format&fit=crop&q=80"
}) => {
  const { showToast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('choose'); // 'choose' | 'camera' | 'preview_capture'
  const [cameraStream, setCameraStream] = useState(null);
  const [cameraFacing, setCameraFacing] = useState('environment'); // 'user' | 'environment'
  const [cameraError, setCameraError] = useState(null);
  const [capturedPhoto, setCapturedPhoto] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef(null);
  const nativeCameraInputRef = useRef(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  // Stop camera stream on cleanup or mode change
  const stopCameraStream = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(t => t.stop());
      setCameraStream(null);
    }
  };

  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, []);

  // Handle open modal
  const handleOpenModal = () => {
    setModalMode('choose');
    setCameraError(null);
    setCapturedPhoto(null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    stopCameraStream();
    setIsModalOpen(false);
    setModalMode('choose');
    setCameraError(null);
    setCapturedPhoto(null);
  };

  // 1. File Upload Handler (From gallery / device)
  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast?.("Please select a valid image file (JPEG, PNG, WebP)", "error");
      return;
    }

    try {
      const compressed = await compressImage(file);
      onChange(compressed);
      showToast?.("Photo uploaded successfully!");
      handleCloseModal();
    } catch (err) {
      console.error("Image processing error:", err);
      showToast?.("Failed to process image", "error");
    } finally {
      if (e.target) e.target.value = '';
    }
  };

  // Drag and drop handler
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (!file || !file.type.startsWith('image/')) {
      showToast?.("Please drop a valid image file", "error");
      return;
    }

    try {
      const compressed = await compressImage(file);
      onChange(compressed);
      showToast?.("Photo uploaded successfully!");
    } catch (err) {
      showToast?.("Failed to process image", "error");
    }
  };

  // 2. Start Live Camera
  const startCamera = async (facing = cameraFacing) => {
    stopCameraStream();
    setCameraError(null);
    setModalMode('camera');

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Camera API not supported on this browser");
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: facing,
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      });

      setCameraStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(e => console.warn("Video play interrupted:", e));
      }
    } catch (err) {
      console.warn("Camera access failed:", err);
      setCameraError(
        "Could not access live camera. You can use your device's built-in camera shutter or upload an existing photo."
      );
    }
  };

  // Switch between front and rear cameras
  const toggleCameraFacing = () => {
    const newFacing = cameraFacing === 'environment' ? 'user' : 'environment';
    setCameraFacing(newFacing);
    startCamera(newFacing);
  };

  // Capture image frame from video
  const captureFromVideo = async () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current || document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;

    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    setCapturedPhoto(dataUrl);
    setModalMode('preview_capture');
    stopCameraStream();
  };

  // Confirm captured photo
  const handleConfirmCapturedPhoto = async () => {
    if (!capturedPhoto) return;
    try {
      const compressed = await compressImage(capturedPhoto);
      onChange(compressed);
      showToast?.("Camera photo attached successfully!");
      handleCloseModal();
    } catch {
      onChange(capturedPhoto);
      handleCloseModal();
    }
  };

  // Retake photo
  const handleRetake = () => {
    setCapturedPhoto(null);
    startCamera(cameraFacing);
  };

  // Reset to default placeholder
  const handleRemovePhoto = (e) => {
    e.stopPropagation();
    onChange(defaultPlaceholder);
    showToast?.("Photo reset to default");
  };

  const isCustomPhoto = Boolean(value && value !== defaultPlaceholder);

  return (
    <div>
      {/* Hidden file inputs */}
      <input 
        type="file" 
        ref={fileInputRef} 
        accept="image/*" 
        className="hidden" 
        onChange={handleFileChange} 
      />
      <input 
        type="file" 
        ref={nativeCameraInputRef} 
        accept="image/*" 
        capture="environment" 
        className="hidden" 
        onChange={handleFileChange} 
      />
      <canvas ref={canvasRef} className="hidden" />

      {/* Label */}
      <div className="flex items-center justify-between mb-1.5">
        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
          {label}
        </label>
        {isCustomPhoto && (
          <button
            type="button"
            onClick={handleRemovePhoto}
            className="text-[11px] font-semibold text-red-600 hover:text-red-700 flex items-center gap-1 transition-colors"
          >
            <Trash2 className="w-3 h-3" />
            <span>Remove photo</span>
          </button>
        )}
      </div>

      {/* Preview Card / Clickable Dropzone */}
      <div 
        onClick={handleOpenModal}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`group relative rounded-2xl border-2 transition-all duration-200 cursor-pointer overflow-hidden ${
          isDragging 
            ? 'border-green-500 bg-green-50 scale-[1.01]' 
            : isCustomPhoto 
              ? 'border-green-300 bg-white hover:border-green-400 shadow-sm' 
              : 'border-dashed border-gray-300 bg-gray-50/70 hover:bg-gray-100 hover:border-green-400'
        }`}
      >
        {isCustomPhoto ? (
          /* Custom Photo Preview */
          <div className="relative aspect-video sm:aspect-2/1 w-full bg-gray-900 rounded-xl overflow-hidden">
            <img 
              src={value} 
              alt="Produce Preview" 
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
            />
            {/* Overlay Gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />

            {/* Top Status Badge */}
            <div className="absolute top-2.5 left-2.5">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-green-600/90 backdrop-blur-md text-white shadow-sm">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Custom Photo Selected
              </span>
            </div>

            {/* Bottom Change Action */}
            <div className="absolute bottom-2.5 right-2.5 flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white/90 hover:bg-white text-gray-900 shadow-md backdrop-blur-md transition-transform group-hover:scale-105">
                <Camera className="w-3.5 h-3.5 text-green-700" />
                Change Photo
              </span>
            </div>
          </div>
        ) : (
          /* Default Empty / Prompt State */
          <div className="p-5 text-center flex flex-col items-center justify-center">
            <div className="w-12 h-12 rounded-2xl bg-green-100/70 text-green-700 flex items-center justify-center mb-2.5 group-hover:scale-110 group-hover:bg-green-100 transition-all shadow-xs">
              <Camera className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-gray-800 flex items-center gap-1.5">
              <span>Click to Upload Photo or Click Photo</span>
              <Sparkles className="w-3.5 h-3.5 text-green-600" />
            </p>
            <p className="text-xs text-gray-500 mt-0.5">
              फोटो अपलोड करें या कैमरा से लाइव फोटो खींचें
            </p>
            <p className="text-[10px] text-gray-400 mt-1">
              Supports Gallery files, Camera capture, or Drag & Drop (PNG, JPG, WebP)
            </p>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* PHOTO CHOOSER / CAMERA MODAL                                              */}
      {/* ========================================================================= */}
      {isModalOpen && createPortal(
        <div 
          className="fixed inset-0 z-[99999] overflow-y-auto p-3 sm:p-4 flex items-center justify-center bg-black/70 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={handleCloseModal}
        >
          <div 
            className="relative bg-white rounded-2xl sm:rounded-3xl max-w-lg w-full shadow-2xl border border-gray-100 animate-in zoom-in-95 duration-150 flex flex-col max-h-[88vh] min-h-0 my-auto overflow-hidden z-[100000]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="shrink-0 p-4 sm:p-5 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-gray-50 to-white">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-green-100 text-green-700 flex items-center justify-center font-bold">
                  <Camera className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900 leading-tight">
                    {modalMode === 'camera' 
                      ? '📸 Click Produce Photo' 
                      : modalMode === 'preview_capture' 
                        ? 'Confirm Captured Photo' 
                        : 'Choose Photo Option'}
                  </h3>
                  <p className="text-xs text-gray-500">
                    {modalMode === 'camera' 
                      ? 'Point camera at produce and take photo' 
                      : modalMode === 'preview_capture' 
                        ? 'Verify snapshot before adding to produce listing' 
                        : 'Upload from files or click fresh photo with camera'}
                  </p>
                </div>
              </div>

              <button
                onClick={handleCloseModal}
                className="p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6">
              {/* MODE 1: CHOOSE (Upload Photo or Click Photo) */}
              {modalMode === 'choose' && (
                <div className="space-y-4">
                  <p className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Select how you want to add the photo:
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Option A: Upload Photo */}
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="p-5 rounded-2xl border-2 border-gray-200 hover:border-green-500 hover:bg-green-50/40 text-left transition-all group flex flex-col justify-between cursor-pointer"
                    >
                      <div>
                        <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                          <UploadCloud className="w-6 h-6" />
                        </div>
                        <h4 className="text-sm font-bold text-gray-900 group-hover:text-green-800">
                          Upload Photo
                        </h4>
                        <p className="text-[11px] font-semibold text-green-700 mt-0.5">
                          फोटो अपलोड करें
                        </p>
                        <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                          Choose an existing photo from device gallery, file explorer, or cloud storage.
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-gray-100 flex items-center gap-1 text-xs font-bold text-blue-600 group-hover:text-green-700">
                        <span>Browse files</span>
                        <span>→</span>
                      </div>
                    </button>

                    {/* Option B: Click Photo with Camera */}
                    <button
                      type="button"
                      onClick={() => startCamera('environment')}
                      className="p-5 rounded-2xl border-2 border-gray-200 hover:border-green-500 hover:bg-green-50/40 text-left transition-all group flex flex-col justify-between cursor-pointer"
                    >
                      <div>
                        <div className="w-12 h-12 rounded-2xl bg-green-100 text-green-700 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                          <Camera className="w-6 h-6" />
                        </div>
                        <h4 className="text-sm font-bold text-gray-900 group-hover:text-green-800">
                          Click Photo
                        </h4>
                        <p className="text-[11px] font-semibold text-green-700 mt-0.5">
                          कैमरा से फोटो खींचें
                        </p>
                        <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                          Use your device camera to take an instant snapshot of your fresh harvest produce.
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-gray-100 flex items-center gap-1 text-xs font-bold text-green-700">
                        <span>Open Camera</span>
                        <span>→</span>
                      </div>
                    </button>
                  </div>

                  {/* Fallback info */}
                  <div className="p-3 bg-gray-50 rounded-xl text-[11px] text-gray-500 flex items-center justify-between">
                    <span>Direct phone camera capture shortcut:</span>
                    <button
                      type="button"
                      onClick={() => nativeCameraInputRef.current?.click()}
                      className="text-xs font-bold text-green-700 hover:underline"
                    >
                      Direct Camera Shutter
                    </button>
                  </div>
                </div>
              )}

              {/* MODE 2: LIVE CAMERA STREAM */}
              {modalMode === 'camera' && (
                <div className="space-y-4">
                  {cameraError ? (
                    <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 space-y-3">
                      <div className="flex items-start gap-2.5">
                        <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                        <div className="text-xs leading-relaxed font-medium">
                          {cameraError}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t border-amber-200/60">
                        <button
                          type="button"
                          onClick={() => nativeCameraInputRef.current?.click()}
                          className="flex-1 py-2 px-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
                        >
                          <Camera className="w-3.5 h-3.5" />
                          <span>Open Native Shutter</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setModalMode('choose')}
                          className="py-2 px-3 rounded-xl border border-amber-300 hover:bg-amber-100 text-amber-800 text-xs font-bold transition-colors"
                        >
                          Back
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="relative rounded-2xl bg-black overflow-hidden aspect-4/3 w-full shadow-inner flex items-center justify-center">
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="w-full h-full object-cover"
                      />

                      {/* Top Camera Controls */}
                      <div className="absolute top-3 right-3 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={toggleCameraFacing}
                          className="p-2 rounded-xl bg-black/50 hover:bg-black/70 text-white backdrop-blur-md transition-colors"
                          title="Switch Camera"
                        >
                          <SwitchCamera className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Viewfinder Overlay */}
                      <div className="absolute inset-8 border border-white/40 rounded-2xl pointer-events-none flex items-center justify-center">
                        <span className="text-[11px] text-white/80 bg-black/40 px-3 py-1 rounded-full backdrop-blur-xs font-medium">
                          Center produce in frame
                        </span>
                      </div>

                      {/* Bottom Shutter Button Bar */}
                      <div className="absolute bottom-4 left-0 right-0 flex items-center justify-center gap-4">
                        <button
                          type="button"
                          onClick={() => {
                            stopCameraStream();
                            setModalMode('choose');
                          }}
                          className="px-3 py-2 rounded-xl bg-black/50 hover:bg-black/70 text-white text-xs font-bold backdrop-blur-md transition-colors"
                        >
                          Cancel
                        </button>

                        {/* Circular Shutter Button */}
                        <button
                          type="button"
                          onClick={captureFromVideo}
                          className="w-16 h-16 rounded-full bg-white text-green-700 flex items-center justify-center shadow-2xl ring-4 ring-white/50 active:scale-90 hover:scale-105 transition-all cursor-pointer"
                          aria-label="Take Photo"
                          title="Click to take photo"
                        >
                          <div className="w-12 h-12 rounded-full border-2 border-green-600 flex items-center justify-center">
                            <Camera className="w-6 h-6" />
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => nativeCameraInputRef.current?.click()}
                          className="px-3 py-2 rounded-xl bg-black/50 hover:bg-black/70 text-white text-xs font-bold backdrop-blur-md transition-colors"
                          title="Use device native camera app"
                        >
                          Native
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* MODE 3: PREVIEW CAPTURED PHOTO */}
              {modalMode === 'preview_capture' && capturedPhoto && (
                <div className="space-y-4">
                  <div className="relative rounded-2xl bg-black overflow-hidden aspect-4/3 w-full shadow-md">
                    <img
                      src={capturedPhoto}
                      alt="Captured Crop"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3">
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-green-600 text-white shadow-md">
                        <Check className="w-3.5 h-3.5" />
                        Captured Photo
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={handleRetake}
                      className="flex-1 py-3 px-4 rounded-xl border border-gray-300 hover:bg-gray-50 text-gray-700 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Retake (दोबारा लें)</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleConfirmCapturedPhoto}
                      className="flex-1 py-3 px-4 rounded-xl bg-green-600 hover:bg-green-700 text-white text-xs font-black flex items-center justify-center gap-1.5 shadow-lg shadow-green-600/20 transition-all cursor-pointer active:scale-98"
                    >
                      <Check className="w-4 h-4" />
                      <span>Use This Photo (सेव करें)</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
