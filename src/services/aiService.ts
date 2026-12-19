import { VoiceLanguage, WeatherForecast } from '../types';

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status}).`);
  }
  return data as T;
}

export interface CropRecResult {
  summary: string;
  disclaimer: string;
  recommendations: {
    cropName: string;
    suitabilityReason: string;
    growingConditions: string;
    cultivationRequirements: string;
    expectedDuration: string;
    precautions: string;
    waterNeed: string;
  }[];
}

export interface SeedRecResult {
  cropName: string;
  varieties: {
    varietyName: string;
    growingSeason: string;
    soilSuitability: string;
    waterRequirements: string;
    durationDays: string;
    notes: string;
  }[];
  qualityChecks: string[];
  purchasingPrecautions: string[];
  disclaimer: string;
}

export interface DiseaseResult {
  isPlantLeafClear: boolean;
  possibleIssue: string;
  category: string;
  confidenceLevel: string;
  confidenceNote: string;
  visibleSigns: string[];
  preventionSteps: string[];
  treatmentGuidance: string[];
  recommendExpertVerification: boolean;
  expertAdvice: string;
}

export interface GuideAiResult {
  overview: string;
  steps: string[];
  estimatedCostNote: string;
  precautions: string[];
  expertReminder: string;
}

export interface VoiceAiResult {
  reply: string;
  suggestedAction: string;
  requiresConfirmation: boolean;
  confirmationPrompt: string;
}

export const aiService = {
  getCropRecommendation: (payload: Record<string, string>) =>
    postJson<CropRecResult>('/api/ai/crop-recommendation', payload),

  getSeedRecommendation: (payload: Record<string, string>) =>
    postJson<SeedRecResult>('/api/ai/seed-recommendation', payload),

  detectCropDisease: (payload: {
    imageBase64: string;
    mimeType: string;
    cropName: string;
    symptomsNote: string;
    language: string;
  }) => postJson<DiseaseResult>('/api/ai/disease-detection', payload),

  getPersonalizedGuide: (payload: Record<string, string>) =>
    postJson<GuideAiResult>('/api/ai/farming-guide', payload),

  askVoiceAssistant: (payload: {
    message: string;
    language: VoiceLanguage;
    userRole: string;
    contextSummary: string;
  }) => postJson<VoiceAiResult>('/api/ai/voice-assistant', payload),

  async fetchWeather(lat: number, lon: number, location: string): Promise<WeatherForecast> {
    const url = `/api/weather?lat=${encodeURIComponent(String(lat))}&lon=${encodeURIComponent(String(lon))}&location=${encodeURIComponent(location)}`;
    const res = await fetch(url);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Unable to load weather forecast.');
    }
    return data as WeatherForecast;
  },
};
