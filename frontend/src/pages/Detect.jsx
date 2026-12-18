import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Camera, UploadCloud, ScanLine, VideoOff, CheckCircle2 } from 'lucide-react';
import { predictTrafficSign } from '../services/api';
import SignBadge from '../components/SignBadge';

export default function Detect({ onNewDetection }) {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'camera' ? 'camera' : 'upload';

  const [mode, setMode] = useState(initialMode);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState(null);
  const [cameraError, setCameraError] = useState('');
  const [cameraActive, setCameraActive] = useState(false);

  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const startCamera = async () => {
    setCameraError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraActive(true);
    } catch {
      setCameraError('Camera access denied or unavailable. Switch to Upload mode to test with an image.');
      setCameraActive(false);
    }
  };

  useEffect(() => {
    if (mode === 'camera') {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [mode]);

  const runPrediction = async (file, sourceLabel) => {
    setIsScanning(true);
    const data = await predictTrafficSign(file);
    setResult(data);
    setIsScanning(false);

    onNewDetection?.({
      id: `det-${Date.now()}`,
      label: data.label,
      class_id: data.class_id,
      category: data.category,
      confidence: data.confidence,
      time: 'Just now',
      source: sourceLabel,
      imageName: file.name,
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPreviewUrl(URL.createObjectURL(file));
    runPrediction(file, 'Upload');
  };

  const handleCaptureFrame = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], `camera_frame_${Date.now()}.jpg`, { type: 'image/jpeg' });
        setPreviewUrl(URL.createObjectURL(blob));
        runPrediction(file, 'Live Camera');
      },
      'image/jpeg',
      0.92
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-[20px] sm:text-[22px] font-semibold tracking-tight text-[#111827]">
            Live Sign Detection
          </h1>
          <p className="text-[13px] text-[#6B7280] mt-0.5">
            Upload a road sign image or capture a live frame from your webcam
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="inline-flex p-1 rounded-xl bg-white border border-[#E5E7EB] self-start">
          <button
            type="button"
            onClick={() => setMode('upload')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors ${
              mode === 'upload'
                ? 'bg-[#5B8DEF] text-white'
                : 'text-[#6B7280] hover:text-[#111827]'
            }`}
          >
            <UploadCloud className="w-4 h-4" />
            <span>Upload</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('camera')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors ${
              mode === 'camera'
                ? 'bg-[#5B8DEF] text-white'
                : 'text-[#6B7280] hover:text-[#111827]'
            }`}
          >
            <Camera className="w-4 h-4" />
            <span>Live Webcam</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Scanner Viewport */}
        <div className="lg:col-span-2 bg-white border border-[#E5E7EB] rounded-2xl p-5 sm:p-6 shadow-soft">
          <div className="relative rounded-xl bg-[#F8FAFC] border border-[#E5E7EB] min-h-[320px] flex items-center justify-center overflow-hidden">
            {/* Corner Brackets */}
            <span className="pointer-events-none absolute top-4 left-4 w-5 h-5 border-t-2 border-l-2 border-[#5B8DEF] rounded-tl-sm z-10" />
            <span className="pointer-events-none absolute top-4 right-4 w-5 h-5 border-t-2 border-r-2 border-[#5B8DEF] rounded-tr-sm z-10" />
            <span className="pointer-events-none absolute bottom-4 left-4 w-5 h-5 border-b-2 border-l-2 border-[#5B8DEF] rounded-bl-sm z-10" />
            <span className="pointer-events-none absolute bottom-4 right-4 w-5 h-5 border-b-2 border-r-2 border-[#5B8DEF] rounded-br-sm z-10" />

            {mode === 'camera' ? (
              cameraError ? (
                <div className="text-center p-6 max-w-sm">
                  <VideoOff className="w-8 h-8 text-[#6B7280] mx-auto mb-2.5" />
                  <p className="text-[13px] font-medium text-[#111827]">Camera Unavailable</p>
                  <p className="text-[12px] text-[#6B7280] mt-1">{cameraError}</p>
                </div>
              ) : (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full max-h-[360px] object-cover rounded-xl"
                />
              )
            ) : previewUrl ? (
              <img
                src={previewUrl}
                alt="Uploaded sign"
                className="max-h-[340px] object-contain rounded-lg"
              />
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="cursor-pointer text-center p-8"
              >
                <div className="w-12 h-12 rounded-2xl bg-white border border-[#E5E7EB] shadow-soft flex items-center justify-center mx-auto mb-3">
                  <ScanLine className="w-5 h-5 text-[#5B8DEF]" />
                </div>
                <p className="text-[14px] font-medium text-[#111827]">
                  Select a traffic sign image to scan
                </p>
                <p className="text-[12px] text-[#6B7280] mt-1">
                  Supports JPG, PNG, WEBP
                </p>
              </div>
            )}

            {isScanning && (
              <div className="absolute inset-0 bg-white/40 backdrop-blur-[1px] z-20 flex items-center justify-center">
                <div className="animate-scan absolute inset-x-6 h-0.5 bg-[#5B8DEF]" />
                <span className="px-3 py-1.5 rounded-xl bg-white border border-[#E5E7EB] shadow-soft text-[12px] font-medium text-[#111827]">
                  Running CNN inference...
                </span>
              </div>
            )}
          </div>

          <canvas ref={canvasRef} className="hidden" />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />

          <div className="mt-4 flex items-center justify-between gap-3">
            {mode === 'camera' ? (
              <button
                type="button"
                disabled={!cameraActive || isScanning}
                onClick={handleCaptureFrame}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#5B8DEF] hover:bg-[#4A7CE0] disabled:opacity-50 text-white text-[13px] font-medium transition-colors"
              >
                <Camera className="w-4 h-4" />
                <span>Capture &amp; Classify Frame</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#5B8DEF] hover:bg-[#4A7CE0] text-white text-[13px] font-medium transition-colors"
              >
                <UploadCloud className="w-4 h-4" />
                <span>Choose Image</span>
              </button>
            )}

            <span className="text-[12px] text-[#6B7280]">
              Preprocessed to 32×32 RGB
            </span>
          </div>
        </div>

        {/* Result Panel */}
        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 sm:p-6 shadow-soft flex flex-col justify-between">
          <div>
            <h2 className="text-[15px] font-semibold text-[#111827]">Classification Output</h2>
            <p className="text-[12px] text-[#6B7280] mt-0.5">
              Top prediction &amp; sign guidance
            </p>

            {result ? (
              <div className="mt-5 space-y-4">
                <div className="flex items-center gap-3.5 p-4 rounded-xl bg-[#F8FAFC] border border-[#E5E7EB]">
                  <SignBadge
                    label={result.label}
                    short={result.speedLimit ? String(result.speedLimit) : result.label.slice(0, 3).toUpperCase()}
                    category={result.category}
                  />
                  <div className="min-w-0">
                    <p className="text-[15px] font-semibold text-[#111827] truncate">
                      {result.label}
                    </p>
                    <p className="text-[12px] text-[#6B7280]">
                      Class ID: {result.class_id} · {(result.confidence * 100).toFixed(1)}%
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-[#E5E7EB]">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] mb-1">
                    Meaning
                  </p>
                  <p className="text-[13px] text-[#111827] leading-relaxed">
                    {result.meaning}
                  </p>
                </div>

                <div className="space-y-2.5">
                  <p className="text-[12px] font-semibold text-[#111827]">Top 3 Candidates</p>
                  {result.top3?.map((item, i) => (
                    <div key={`${item.label}-${i}`} className="flex items-center justify-between text-[12px]">
                      <span className="text-[#6B7280] truncate pr-2">{item.label}</span>
                      <span className="font-medium text-[#111827]">
                        {(item.confidence * 100).toFixed(1)}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mt-10 text-center py-8 px-4 rounded-xl bg-[#F8FAFC] border border-[#E5E7EB]">
                <CheckCircle2 className="w-6 h-6 text-[#5B8DEF] mx-auto mb-2" />
                <p className="text-[13px] font-medium text-[#111827]">Ready for Inference</p>
                <p className="text-[12px] text-[#6B7280] mt-1">
                  Upload an image or capture a webcam frame to see classification results.
                </p>
              </div>
            )}
          </div>

          <div className="mt-5 pt-3.5 border-t border-[#E5E7EB] text-[11px] text-[#6B7280] flex justify-between">
            <span>Model: VisionDrive CNN</span>
            <span>43 GTSRB Classes</span>
          </div>
        </div>
      </div>
    </div>
  );
}
