import { GTSRB_SIGNS } from '../data/gtsrbSigns';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

/**
 * Generates a realistic mock prediction when the backend is not yet connected
 * (Phase 2) or unreachable, so the UI remains fully interactive for demos.
 */
export function generateMockPrediction(fileName = 'uploaded_sign.jpg') {
  const lower = fileName.toLowerCase();
  let matched = GTSRB_SIGNS[2]; // default Speed limit (50km/h)

  if (lower.includes('stop')) matched = GTSRB_SIGNS[14];
  else if (lower.includes('yield')) matched = GTSRB_SIGNS[13];
  else if (lower.includes('30')) matched = GTSRB_SIGNS[1];
  else if (lower.includes('60')) matched = GTSRB_SIGNS[3];
  else if (lower.includes('80')) matched = GTSRB_SIGNS[5];
  else if (lower.includes('ped')) matched = GTSRB_SIGNS[27];
  else if (lower.includes('work')) matched = GTSRB_SIGNS[25];
  else if (lower.includes('turn') || lower.includes('right')) matched = GTSRB_SIGNS[33];
  else {
    const samplePool = [1, 2, 3, 12, 13, 14, 18, 25, 27, 33, 40];
    const idx = samplePool[Math.floor(Math.random() * samplePool.length)];
    matched = GTSRB_SIGNS[idx];
  }

  const alt1 = GTSRB_SIGNS[(matched.id + 1) % GTSRB_SIGNS.length];
  const alt2 = GTSRB_SIGNS[(matched.id + 5) % GTSRB_SIGNS.length];
  const topConf = Number((0.93 + Math.random() * 0.06).toFixed(3));
  const rem = Number(((1 - topConf) * 0.72).toFixed(3));
  const rem2 = Number(Math.max(0.002, 1 - topConf - rem).toFixed(3));

  return {
    label: matched.label,
    class_id: matched.id,
    confidence: topConf,
    category: matched.category,
    speedLimit: matched.speedLimit,
    meaning: matched.meaning,
    top3: [
      { label: matched.label, class_id: matched.id, confidence: topConf },
      { label: alt1.label, class_id: alt1.id, confidence: rem },
      { label: alt2.label, class_id: alt2.id, confidence: rem2 },
    ],
    responseTimeMs: Math.floor(14 + Math.random() * 11),
    imageName: fileName,
    isMock: true,
  };
}

/**
 * Sends an image file to the FastAPI /predict endpoint.
 * Falls back to mock prediction in Phase 2 before the backend is running.
 */
export async function predictTrafficSign(file) {
  const formData = new FormData();
  formData.append('file', file);

  const startedAt = performance.now();
  try {
    const res = await fetch(`${API_BASE_URL}/predict`, {
      method: 'POST',
      body: formData,
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.detail || `Server error (${res.status})`);
    }

    const data = await res.json();
    const elapsed = Math.max(8, Math.round(performance.now() - startedAt));
    const signMeta = GTSRB_SIGNS.find((s) => s.id === data.class_id);

    return {
      ...data,
      speedLimit: signMeta?.speedLimit ?? null,
      responseTimeMs: elapsed,
      imageName: file.name,
      isMock: false,
    };
  } catch {
    // Graceful fallback while running Frontend-only in Phase 2
    await new Promise((resolve) => setTimeout(resolve, 650));
    return generateMockPrediction(file.name);
  }
}

export async function checkBackendHealth() {
  try {
    const res = await fetch(`${API_BASE_URL}/health`);
    if (!res.ok) return { online: false };
    const data = await res.json();
    return { online: true, ...data };
  } catch {
    return { online: false };
  }
}
