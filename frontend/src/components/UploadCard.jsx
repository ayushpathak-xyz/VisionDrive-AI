import React, { useRef, useState } from 'react';
import { UploadCloud, Camera, Image as ImageIcon, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function UploadCard({ previewUrl, fileName, isScanning, onFileSelect, onResetDemo }) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const navigate = useNavigate();

  const handleFiles = (files) => {
    const file = files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    onFileSelect(file);
  };

  return (
    <section className="bg-white border border-[#E5E7EB] rounded-2xl p-5 sm:p-6 shadow-soft flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-[15px] font-semibold text-[#111827]">Upload Sign Image</h2>
            <p className="text-[12px] text-[#6B7280] mt-0.5">
              Drag &amp; drop a frame or capture via camera
            </p>
          </div>
          <span className="text-[11px] font-medium text-[#6B7280] bg-[#F8FAFC] border border-[#E5E7EB] px-2 py-0.5 rounded-lg">
            32×32 CNN
          </span>
        </div>

        {/* Preview / Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFiles(e.dataTransfer.files);
          }}
          onClick={() => inputRef.current?.click()}
          className={`relative cursor-pointer rounded-xl border border-dashed transition-all overflow-hidden min-h-[210px] flex flex-col items-center justify-center p-4 ${
            isDragging
              ? 'border-[#5B8DEF] bg-[#5B8DEF]/5'
              : 'border-[#E5E7EB] bg-[#F8FAFC] hover:border-[#5B8DEF]/60'
          }`}
        >
          {/* Corner Brackets */}
          <span className="pointer-events-none absolute top-2.5 left-2.5 w-3.5 h-3.5 border-t-2 border-l-2 border-[#5B8DEF]/60 rounded-tl-sm" />
          <span className="pointer-events-none absolute top-2.5 right-2.5 w-3.5 h-3.5 border-t-2 border-r-2 border-[#5B8DEF]/60 rounded-tr-sm" />
          <span className="pointer-events-none absolute bottom-2.5 left-2.5 w-3.5 h-3.5 border-b-2 border-l-2 border-[#5B8DEF]/60 rounded-bl-sm" />
          <span className="pointer-events-none absolute bottom-2.5 right-2.5 w-3.5 h-3.5 border-b-2 border-r-2 border-[#5B8DEF]/60 rounded-br-sm" />

          {previewUrl ? (
            <div className="relative w-full h-44 flex items-center justify-center">
              <img
                src={previewUrl}
                alt="Traffic sign preview"
                className="max-h-44 max-w-full object-contain rounded-lg"
              />
              {isScanning && (
                <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] flex flex-col items-center justify-center">
                  <div className="animate-scan absolute inset-x-4 h-0.5 bg-[#5B8DEF]" />
                  <Loader2 className="w-5 h-5 text-[#5B8DEF] animate-spin mb-1.5" />
                  <span className="text-[12px] font-medium text-[#111827]">Analyzing frame...</span>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-4">
              <div className="w-11 h-11 rounded-xl bg-white border border-[#E5E7EB] shadow-soft flex items-center justify-center mx-auto mb-3">
                <UploadCloud className="w-5 h-5 text-[#5B8DEF]" />
              </div>
              <p className="text-[13px] font-medium text-[#111827]">
                Click to upload or drag &amp; drop
              </p>
              <p className="text-[11px] text-[#6B7280] mt-1">
                PNG, JPG, WEBP up to 5MB
              </p>
              <div className="mt-3 inline-flex items-center gap-1.5 text-[11px] text-[#6B7280] bg-white border border-[#E5E7EB] px-2.5 py-1 rounded-lg">
                <ImageIcon className="w-3 h-3 text-[#5B8DEF]" />
                <span>Demo active: {fileName}</span>
              </div>
            </div>
          )}

          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
        </div>
      </div>

      {/* Actions */}
      <div className="mt-4 pt-4 border-t border-[#E5E7EB] flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#5B8DEF] hover:bg-[#4A7CE0] text-white text-[13px] font-medium transition-colors"
        >
          <UploadCloud className="w-4 h-4" />
          <span>Upload Image</span>
        </button>

        <button
          type="button"
          onClick={() => navigate('/detect?mode=camera')}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#E5E7EB] text-[#111827] text-[13px] font-medium transition-colors"
        >
          <Camera className="w-4 h-4 text-[#6B7280]" />
          <span>Camera</span>
        </button>

        {previewUrl && (
          <button
            type="button"
            onClick={onResetDemo}
            className="px-3 py-2 rounded-xl text-[12px] font-medium text-[#6B7280] hover:text-[#111827] hover:bg-[#F8FAFC] transition-colors"
          >
            Reset
          </button>
        )}
      </div>
    </section>
  );
}
