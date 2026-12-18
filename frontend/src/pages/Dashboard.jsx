import React, { useState } from 'react';
import UploadCard from '../components/UploadCard';
import ResultCard from '../components/ResultCard';
import MeaningCard from '../components/MeaningCard';
import StatsStrip from '../components/StatsStrip';
import { INITIAL_DEMO_PREDICTION, GTSRB_SIGNS } from '../data/gtsrbSigns';
import { predictTrafficSign } from '../services/api';

export default function Dashboard({ onNewDetection }) {
  const [prediction, setPrediction] = useState(INITIAL_DEMO_PREDICTION);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [currentSpeed, setCurrentSpeed] = useState(62);

  const handleFileSelect = async (file) => {
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    setIsScanning(true);

    const result = await predictTrafficSign(file);
    setPrediction(result);
    setIsScanning(false);

    onNewDetection?.({
      id: `det-${Date.now()}`,
      label: result.label,
      class_id: result.class_id,
      category: result.category,
      confidence: result.confidence,
      time: 'Just now',
      source: 'Upload',
      imageName: file.name,
    });
  };

  const handleResetDemo = () => {
    setPreviewUrl(null);
    setPrediction(INITIAL_DEMO_PREDICTION);
    setCurrentSpeed(62);
  };

  const applyPreset = (signId) => {
    if (signId === 'demo40') {
      handleResetDemo();
      return;
    }
    const sign = GTSRB_SIGNS[signId];
    if (!sign) return;
    const alt1 = GTSRB_SIGNS[(sign.id + 1) % GTSRB_SIGNS.length];
    const alt2 = GTSRB_SIGNS[(sign.id + 3) % GTSRB_SIGNS.length];
    setPreviewUrl(null);
    setPrediction({
      label: sign.label,
      class_id: sign.id,
      confidence: 0.968,
      category: sign.category,
      speedLimit: sign.speedLimit,
      meaning: sign.meaning,
      top3: [
        { label: sign.label, class_id: sign.id, confidence: 0.968 },
        { label: alt1.label, class_id: alt1.id, confidence: 0.021 },
        { label: alt2.label, class_id: alt2.id, confidence: 0.008 },
      ],
      responseTimeMs: 17,
      imageName: `sample_class_${sign.id}.jpg`,
    });
  };

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-[20px] sm:text-[22px] font-semibold tracking-tight text-[#111827]">
            Traffic Sign Recognition
          </h1>
          <p className="text-[13px] text-[#6B7280] mt-0.5">
            Real-time GTSRB classification &amp; driver speed compliance monitor
          </p>
        </div>

        {/* Quick Demo Presets */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium text-[#6B7280] mr-1">Quick Demo:</span>
          <button
            type="button"
            onClick={() => applyPreset('demo40')}
            className="px-2.5 py-1 rounded-lg text-[12px] font-medium bg-white border border-[#E5E7EB] text-[#111827] hover:border-[#5B8DEF] transition-colors"
          >
            40 km/h
          </button>
          <button
            type="button"
            onClick={() => applyPreset(14)}
            className="px-2.5 py-1 rounded-lg text-[12px] font-medium bg-white border border-[#E5E7EB] text-[#111827] hover:border-[#5B8DEF] transition-colors"
          >
            Stop
          </button>
          <button
            type="button"
            onClick={() => applyPreset(27)}
            className="px-2.5 py-1 rounded-lg text-[12px] font-medium bg-white border border-[#E5E7EB] text-[#111827] hover:border-[#5B8DEF] transition-colors"
          >
            Pedestrians
          </button>
        </div>
      </div>

      {/* Main 3-Column Grid (Stacks vertically on mobile) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <UploadCard
          previewUrl={previewUrl}
          fileName={prediction.imageName}
          isScanning={isScanning}
          onFileSelect={handleFileSelect}
          onResetDemo={handleResetDemo}
        />

        <ResultCard
          prediction={prediction}
          currentSpeed={currentSpeed}
          onSpeedChange={setCurrentSpeed}
        />

        <MeaningCard prediction={prediction} />
      </div>

      {/* Bottom KPI Stats */}
      <StatsStrip responseTimeMs={prediction.responseTimeMs} />
    </div>
  );
}
