import React, { useRef, useState, useEffect } from 'react';
import { Language, TRANSLATIONS } from '../types';

interface ImageUploaderProps {
  onImageSelected: (base64: string) => void;
  disabled?: boolean;
  language: Language;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelected, disabled, language }) => {
  const t = TRANSLATIONS[language];
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Cleanup stream on unmount or when stream changes
  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  // Attach stream to video element when it becomes available
  useEffect(() => {
    if (isCameraOpen && stream && videoRef.current) {
      videoRef.current.srcObject = stream;
    }
  }, [isCameraOpen, stream]);

  const startCamera = async () => {
    setIsLoading(true);
    setCameraError(null);
    
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(language === 'te' 
        ? "ఈ బ్రౌజర్‌లో కెమెరా పనిచేయదు. దయచేసి ఫోటో అప్‌లోడ్ చేయండి." 
        : "Camera API not supported. Please upload an image.");
      setIsLoading(false);
      return;
    }

    try {
      let mediaStream;
      try {
        // First try requesting the rear camera (environment)
        mediaStream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: 'environment' } 
        });
      } catch (err: any) {
        // CRITICAL: If permission is denied, DO NOT try fallback. The user denied it globally.
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError' || err.message?.includes('Permission denied')) {
           throw err; 
        }

        // Only fallback if the specific constraint (environment mode) failed
        console.warn("Environment facing mode not supported, falling back to default video.", err);
        mediaStream = await navigator.mediaDevices.getUserMedia({ 
          video: true 
        });
      }

      setStream(mediaStream);
      setIsCameraOpen(true);
    } catch (err: any) {
      console.error("Error accessing camera:", err);
      
      // specific handling for common errors
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError' || err.message?.includes('Permission denied')) {
         setCameraError(language === 'te' 
           ? "కెమెరా అనుమతి నిరాకరించబడింది. బ్రౌజర్ సెట్టింగ్‌లలో అనుమతి ఇవ్వండి లేదా ఫోటో అప్‌లోడ్ చేయండి." 
           : "Access denied. Please enable camera permissions in your browser settings or use 'Upload Image'.");
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
         setCameraError(language === 'te' ? "కెమెరా కనుగొనబడలేదు." : "No camera device found.");
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
          setCameraError(language === 'te' ? "కెమెరా బిజీగా ఉంది." : "Camera is in use by another app.");
      } else {
         setCameraError(t.cameraError);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setIsCameraOpen(false);
  };

  const takePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      // Set canvas dimensions to match video
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const base64 = canvas.toDataURL('image/jpeg', 0.8);
        stopCamera();
        onImageSelected(base64);
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onImageSelected(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // If camera isn't active, show the "Start Camera" UI
  if (!isCameraOpen) {
    return (
      <div className="w-full">
         <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept="image/*"
            className="hidden"
          />
        
        <div className={`
            flex flex-col gap-4 p-6 rounded-3xl border-2 border-dashed transition-all duration-300
            ${disabled ? 'border-gray-200 bg-gray-50 opacity-60' : 'border-green-200 bg-white hover:border-green-400 shadow-sm'}
        `}>
          
          {/* Main Camera Button */}
          <button 
            onClick={startCamera}
            disabled={disabled || isLoading}
            className="w-full h-48 sm:h-64 bg-green-50 rounded-2xl flex flex-col items-center justify-center gap-4 text-green-700 hover:bg-green-100 transition-colors group relative overflow-hidden"
          >
            {isLoading ? (
               <div className="flex flex-col items-center gap-2">
                 <div className="w-10 h-10 border-4 border-green-200 border-t-green-600 rounded-full animate-spin"></div>
                 <span className="text-sm font-medium animate-pulse">Starting Camera...</span>
               </div>
            ) : (
              <>
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" />
                  </svg>
                </div>
                <span className="text-lg font-bold">{t.startCamera}</span>
              </>
            )}
          </button>

          {/* Fallback Upload Text */}
          <div className="text-center">
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="px-6 py-2 rounded-full bg-white border border-gray-200 text-sm text-gray-700 font-medium hover:bg-gray-50 hover:text-green-600 transition-colors shadow-sm"
            >
              {t.useUpload}
            </button>
            
            {cameraError && (
              <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-sm flex items-start gap-3 text-left">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 shrink-0 mt-0.5 text-amber-600">
                  <path fillRule="evenodd" d="M9.401 3.003c1.155-2 4.043-2 5.197 0l7.355 12.748c1.154 2-.29 4.5-2.599 4.5H4.645c-2.309 0-3.752-2.5-2.598-4.5L9.4 3.003zM12 8.25a.75.75 0 01.75.75v3.75a.75.75 0 01-1.5 0V9a.75.75 0 01.75-.75zm0 8.25a.75.75 0 100-1.5.75.75 0 000 1.5z" clipRule="evenodd" />
                </svg>
                <div>
                  <p className="font-bold mb-1">{language === 'te' ? 'కెమెరా లోపం' : 'Camera Unavailable'}</p>
                  <p>{cameraError}</p>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    );
  }

  // Camera Active View
  return (
    <div className="fixed inset-0 z-[60] bg-black flex flex-col items-center justify-center">
      <video 
        ref={videoRef} 
        autoPlay 
        playsInline 
        className="w-full h-full object-cover"
      />
      <canvas ref={canvasRef} className="hidden" />
      
      {/* Camera Controls Overlay */}
      <div className="absolute bottom-0 w-full p-8 pb-12 bg-gradient-to-t from-black/80 to-transparent flex flex-col items-center gap-6">
        <button 
          onClick={takePhoto}
          className="w-20 h-20 rounded-full border-4 border-white flex items-center justify-center bg-transparent active:bg-white/20 transition-all hover:scale-105"
        >
          <div className="w-16 h-16 bg-white rounded-full shadow-lg"></div>
        </button>
        
        <button 
          onClick={stopCamera}
          className="text-white bg-white/20 px-6 py-2 rounded-full text-sm font-medium backdrop-blur-sm hover:bg-white/30 transition-colors"
        >
          {t.scan} Cancel
        </button>
      </div>
    </div>
  );
};