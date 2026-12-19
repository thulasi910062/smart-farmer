import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '10mb' }));

const PORT = Number(process.env.PORT) || 3000;
const GEMINI_MODEL = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function getLangName(code?: string): string {
  switch (code) {
    case 'te':
      return 'Telugu (simple, respectful, farmer-friendly Telugu script)';
    case 'hi':
      return 'Hindi (simple, farmer-friendly Devanagari script)';
    case 'ta':
      return 'Tamil (simple, farmer-friendly Tamil script)';
    case 'kn':
      return 'Kannada (simple, farmer-friendly Kannada script)';
    default:
      return 'English (simple, practical, easy-to-read language)';
  }
}

function handleAiError(res: Response, err: unknown, fallbackLabel: string) {
  const message = err instanceof Error ? err.message : String(err);
  const lower = message.toLowerCase();
  if (lower.includes('not configured') || lower.includes('api_key') || lower.includes('api key')) {
    return res.status(503).json({
      error: 'AI service key is not yet configured in server environment settings.',
      code: 'API_KEY_MISSING',
    });
  }
  if (lower.includes('429') || lower.includes('quota') || lower.includes('resource_exhausted')) {
    return res.status(429).json({
      error: 'AI usage limit reached right now. Please try again shortly.',
      code: 'QUOTA_EXCEEDED',
    });
  }
  console.error(`[${fallbackLabel}]`, message);
  return res.status(500).json({
    error: `Unable to complete ${fallbackLabel}. Please retry in a moment.`,
    code: 'AI_REQUEST_FAILED',
  });
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    aiConfigured: Boolean(process.env.GEMINI_API_KEY),
    service: 'smart-farmer-api',
  });
});

app.post('/api/ai/crop-recommendation', async (req: Request, res: Response) => {
  try {
    const {
      location = '',
      soilType = '',
      soilPh = '',
      nitrogen = '',
      phosphorus = '',
      potassium = '',
      waterAvailability = '',
      season = '',
      landArea = '',
      language = 'en',
    } = req.body ?? {};

    if (!location.trim() || !soilType.trim()) {
      return res.status(400).json({ error: 'Please enter at least your location and soil type.' });
    }

    const ai = getGeminiClient();
    const targetLang = getLangName(language);

    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      store: false,
      system_instruction: `You are an experienced agricultural extension advisor in India helping farmers make practical, cautious crop choices. Respond in ${targetLang}. Never guarantee crop yields, profits, or exact market prices. Always include realistic precautions and advise confirming with a local agricultural officer or Krishi Vigyan Kendra (KVK).`,
      input: `Analyze the following farm conditions and suggest 4 suitable crops:
Location: ${location}
Soil Type: ${soilType}
Soil pH: ${soilPh || 'Not tested'}
Nitrogen (kg/ha): ${nitrogen || 'Unknown'}
Phosphorus (kg/ha): ${phosphorus || 'Unknown'}
Potassium (kg/ha): ${potassium || 'Unknown'}
Water Availability: ${waterAvailability || 'Moderate'}
Season: ${season || 'Kharif'}
Land Area: ${landArea || 'Not specified'} acres`,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            summary: { type: 'string' },
            disclaimer: { type: 'string' },
            recommendations: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  cropName: { type: 'string' },
                  suitabilityReason: { type: 'string' },
                  growingConditions: { type: 'string' },
                  cultivationRequirements: { type: 'string' },
                  expectedDuration: { type: 'string' },
                  precautions: { type: 'string' },
                  waterNeed: { type: 'string' },
                },
                required: [
                  'cropName',
                  'suitabilityReason',
                  'growingConditions',
                  'cultivationRequirements',
                  'expectedDuration',
                  'precautions',
                  'waterNeed',
                ],
              },
            },
          },
          required: ['summary', 'disclaimer', 'recommendations'],
        },
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      return res.status(502).json({ error: 'Received an empty response from the AI service.' });
    }
    return res.json(JSON.parse(raw));
  } catch (err) {
    return handleAiError(res, err, 'crop recommendation');
  }
});

app.post('/api/ai/seed-recommendation', async (req: Request, res: Response) => {
  try {
    const {
      cropName = '',
      season = '',
      soilType = '',
      waterAvailability = '',
      region = '',
      language = 'en',
    } = req.body ?? {};

    if (!cropName.trim()) {
      return res.status(400).json({ error: 'Please select or enter a crop name.' });
    }

    const ai = getGeminiClient();
    const targetLang = getLangName(language);

    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      store: false,
      system_instruction: `You are an Indian seed agronomy advisor. Respond in ${targetLang}. Recommend practical, well-known seed types/varieties suitable for Indian conditions, include strict seed quality verification tips and purchasing precautions. Do not guarantee yields.`,
      input: `Provide seed variety recommendations for:
Crop: ${cropName}
Region: ${region || 'South India / Telangana & Andhra Pradesh'}
Season: ${season || 'Kharif'}
Soil Type: ${soilType || 'Loamy / Red soil'}
Water Availability: ${waterAvailability || 'Moderate irrigation'}`,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            cropName: { type: 'string' },
            varieties: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  varietyName: { type: 'string' },
                  growingSeason: { type: 'string' },
                  soilSuitability: { type: 'string' },
                  waterRequirements: { type: 'string' },
                  durationDays: { type: 'string' },
                  notes: { type: 'string' },
                },
                required: [
                  'varietyName',
                  'growingSeason',
                  'soilSuitability',
                  'waterRequirements',
                  'durationDays',
                  'notes',
                ],
              },
            },
            qualityChecks: { type: 'array', items: { type: 'string' } },
            purchasingPrecautions: { type: 'array', items: { type: 'string' } },
            disclaimer: { type: 'string' },
          },
          required: ['cropName', 'varieties', 'qualityChecks', 'purchasingPrecautions', 'disclaimer'],
        },
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      return res.status(502).json({ error: 'Received an empty response from the AI service.' });
    }
    return res.json(JSON.parse(raw));
  } catch (err) {
    return handleAiError(res, err, 'seed recommendation');
  }
});

app.post('/api/ai/disease-detection', async (req: Request, res: Response) => {
  try {
    const {
      imageBase64 = '',
      mimeType = 'image/jpeg',
      cropName = '',
      symptomsNote = '',
      language = 'en',
    } = req.body ?? {};

    if (!imageBase64 || typeof imageBase64 !== 'string') {
      return res.status(400).json({ error: 'Please upload or capture a crop leaf photo first.' });
    }

    const cleanedBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
    const safeMime = allowedMimes.includes(mimeType) ? mimeType : 'image/jpeg';

    const ai = getGeminiClient();
    const targetLang = getLangName(language);

    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      store: false,
      system_instruction: `You are a careful plant pathology assistant helping farmers inspect crop leaf photographs. Respond in ${targetLang}. Inspect the photo honestly: if the photo is blurry, not a plant leaf, or ambiguous, say so clearly and report Low confidence. Never fabricate certainty or prescribe dangerous restricted chemicals. Always advise consulting a local agricultural extension officer or plant clinic before applying strong pesticides.`,
      input: [
        {
          type: 'image',
          mime_type: safeMime,
          data: cleanedBase64,
        },
        {
          type: 'text',
          text: `Inspect this crop leaf image carefully.
Crop (if known): ${cropName || 'Unknown'}
Farmer observation: ${symptomsNote || 'None provided'}
Identify possible disease, pest damage, nutrient deficiency, or healthy state. Provide practical prevention, cautious treatment guidance, and when to seek expert verification.`,
        },
      ],
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            isPlantLeafClear: { type: 'boolean' },
            possibleIssue: { type: 'string' },
            category: { type: 'string' },
            confidenceLevel: { type: 'string' },
            confidenceNote: { type: 'string' },
            visibleSigns: { type: 'array', items: { type: 'string' } },
            preventionSteps: { type: 'array', items: { type: 'string' } },
            treatmentGuidance: { type: 'array', items: { type: 'string' } },
            recommendExpertVerification: { type: 'boolean' },
            expertAdvice: { type: 'string' },
          },
          required: [
            'isPlantLeafClear',
            'possibleIssue',
            'category',
            'confidenceLevel',
            'confidenceNote',
            'visibleSigns',
            'preventionSteps',
            'treatmentGuidance',
            'recommendExpertVerification',
            'expertAdvice',
          ],
        },
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      return res.status(502).json({ error: 'Received an empty response from the AI image model.' });
    }
    return res.json(JSON.parse(raw));
  } catch (err) {
    return handleAiError(res, err, 'crop disease detection');
  }
});

app.post('/api/ai/farming-guide', async (req: Request, res: Response) => {
  try {
    const {
      stageTitle = '',
      crop = '',
      location = '',
      soilType = '',
      season = '',
      waterAvailability = '',
      language = 'en',
    } = req.body ?? {};

    if (!stageTitle.trim()) {
      return res.status(400).json({ error: 'Please choose a farming stage.' });
    }

    const ai = getGeminiClient();
    const targetLang = getLangName(language);

    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      store: false,
      system_instruction: `You are a practical Indian agricultural guide assisting farmers step-by-step from land preparation to selling. Respond in ${targetLang} using clear, short sentences suitable for farmers with limited digital literacy. Never guarantee yields or profits.`,
      input: `Give tailored practical guidance for farming stage: "${stageTitle}".
Crop: ${crop || 'General seasonal crop'}
Location: ${location || 'Telangana / Andhra Pradesh'}
Soil: ${soilType || 'Red / Black loamy soil'}
Season: ${season || 'Kharif'}
Water availability: ${waterAvailability || 'Moderate'}`,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            overview: { type: 'string' },
            steps: { type: 'array', items: { type: 'string' } },
            estimatedCostNote: { type: 'string' },
            precautions: { type: 'array', items: { type: 'string' } },
            expertReminder: { type: 'string' },
          },
          required: ['overview', 'steps', 'estimatedCostNote', 'precautions', 'expertReminder'],
        },
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      return res.status(502).json({ error: 'Received an empty response from the AI service.' });
    }
    return res.json(JSON.parse(raw));
  } catch (err) {
    return handleAiError(res, err, 'personalized farming guidance');
  }
});

app.post('/api/ai/voice-assistant', async (req: Request, res: Response) => {
  try {
    const {
      message = '',
      language = 'en',
      userRole = 'farmer',
      contextSummary = '',
    } = req.body ?? {};

    if (!message.trim()) {
      return res.status(400).json({ error: 'Please type or speak a question.' });
    }

    const ai = getGeminiClient();
    const targetLang = getLangName(language);

    const interaction = await ai.interactions.create({
      model: GEMINI_MODEL,
      store: false,
      system_instruction: `You are the Smart Farmer voice assistant helping a ${userRole} in India.
Respond in ${targetLang}. Keep answers concise, warm, and easy to hear read aloud (3-5 clear sentences or short bullets, no markdown asterisks or special symbols).
Important rules:
1. If the user asks about making a payment, signing/accepting an agreement, or cancelling an order, set requiresConfirmation=true and remind them clearly that explicit manual confirmation in the app screen is required before any financial or agreement action happens.
2. Never claim live mandi prices or guaranteed yields.
3. For crop health emergencies, advise checking with a local agriculture officer.`,
      input: `Platform context: ${contextSummary || 'General Smart Farmer assistant'}
User question: ${message}`,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            reply: { type: 'string' },
            suggestedAction: { type: 'string' },
            requiresConfirmation: { type: 'boolean' },
            confirmationPrompt: { type: 'string' },
          },
          required: ['reply', 'suggestedAction', 'requiresConfirmation', 'confirmationPrompt'],
        },
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      return res.status(502).json({ error: 'Received an empty response from the voice assistant.' });
    }
    return res.json(JSON.parse(raw));
  } catch (err) {
    return handleAiError(res, err, 'voice assistant');
  }
});

app.get('/api/weather', async (req: Request, res: Response) => {
  try {
    const lat = Number(req.query.lat) || 17.385;
    const lon = Number(req.query.lon) || 78.4867;
    const locationName = String(req.query.location || 'Hyderabad, Telangana');

    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(String(lat))}` +
      `&longitude=${encodeURIComponent(String(lon))}` +
      `&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum` +
      `&timezone=Asia%2FKolkata&forecast_days=7`;

    const response = await fetch(url);
    if (!response.ok) {
      return res.status(502).json({ error: 'Weather provider returned an error.' });
    }
    const data = await response.json();

    const rainDays = (data.daily?.precipitation_probability_max || []).filter(
      (p: number) => p >= 50
    ).length;

    const advisory =
      rainDays > 0
        ? `Rain probability exceeds 50% on ${rainDays} upcoming day(s). Hold irrigation before expected showers and inspect drainage channels.`
        : 'Dry conditions expected over the next few days. Schedule morning or evening drip/furrow irrigation to reduce evaporation.';

    return res.json({
      location: locationName,
      source: 'Open-Meteo Live Weather API',
      current: {
        temperature: Math.round(data.current?.temperature_2m ?? 0),
        humidity: Math.round(data.current?.relative_humidity_2m ?? 0),
        precipitation: data.current?.precipitation ?? 0,
        windSpeed: Math.round(data.current?.wind_speed_10m ?? 0),
        weatherCode: data.current?.weather_code ?? 0,
      },
      daily: (data.daily?.time || []).map((date: string, i: number) => ({
        date,
        maxTemp: Math.round(data.daily.temperature_2m_max[i] ?? 0),
        minTemp: Math.round(data.daily.temperature_2m_min[i] ?? 0),
        rainProbability: Math.round(data.daily.precipitation_probability_max[i] ?? 0),
        rainMm: Number((data.daily.precipitation_sum[i] ?? 0).toFixed(1)),
        weatherCode: data.daily.weather_code[i] ?? 0,
      })),
      advisory,
      fetchedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error('[weather]', err);
    return res.status(502).json({ error: 'Unable to fetch live weather forecast right now.' });
  }
});

async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Smart Farmer server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Smart Farmer server:', err);
  process.exit(1);
});
