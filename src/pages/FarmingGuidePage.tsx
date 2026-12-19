import React, { useState } from 'react';
import { CheckCircle2, Loader2, Sprout, AlertTriangle } from 'lucide-react';
import { FARMING_GUIDE_STAGES } from '../data/farmingGuideStages';
import { useApp } from '../context/AppContext';
import { aiService, GuideAiResult } from '../services/aiService';

export const FarmingGuidePage: React.FC = () => {
  const { language } = useApp();
  const [phaseFilter, setPhaseFilter] = useState<'All' | 'Pre-Sowing' | 'Cultivation' | 'Protection' | 'Post-Harvest'>('All');
  const [activeStageId, setActiveStageId] = useState(1);

  const [crop, setCrop] = useState('Tomato');
  const [location, setLocation] = useState('Warangal, Telangana');
  const [soilType, setSoilType] = useState('Red Sandy Loam');
  const [season, setSeason] = useState('Kharif');
  const [waterAvailability, setWaterAvailability] = useState('Drip / Borewell');

  const [aiResult, setAiResult] = useState<GuideAiResult | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [aiError, setAiError] = useState('');

  const visibleStages =
    phaseFilter === 'All'
      ? FARMING_GUIDE_STAGES
      : FARMING_GUIDE_STAGES.filter((s) => s.phase === phaseFilter);

  const activeStage =
    FARMING_GUIDE_STAGES.find((s) => s.id === activeStageId) || FARMING_GUIDE_STAGES[0];

  const handleGetAiGuidance = async () => {
    setLoadingAi(true);
    setAiError('');
    setAiResult(null);
    try {
      const res = await aiService.getPersonalizedGuide({
        stageTitle: `${activeStage.id}. ${activeStage.titleEn}`,
        crop,
        location,
        soilType,
        season,
        waterAvailability,
        language,
      });
      setAiResult(res);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to generate AI guidance.');
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="max-w-3xl space-y-2">
        <span className="text-xs font-semibold text-[#6EAA45] uppercase tracking-wider">
          Complete 20-Stage Cultivation Roadmap
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#174D32] tracking-tight">
          {language === 'te' ? 'AI సాగు మార్గదర్శి (20 దశలు)' : 'AI Farming Guide — Soil to Selling'}
        </h1>
        <p className="text-[#526358]">
          Step-by-step guidance designed for practical clarity. Select any stage below or request
          tailored Gemini AI notes for your specific crop, soil, and district.
        </p>
      </div>

      {/* Phase filter bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {(['All', 'Pre-Sowing', 'Cultivation', 'Protection', 'Post-Harvest'] as const).map(
          (phase) => (
            <button
              key={phase}
              onClick={() => setPhaseFilter(phase)}
              className={`px-4 py-2 text-sm font-medium rounded-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                phaseFilter === phase
                  ? 'bg-[#174D32] text-white'
                  : 'bg-white text-[#526358] border border-[#174D32]/15 hover:text-[#174D32]'
              }`}
            >
              {phase}
            </button>
          )
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Stage list */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-[#174D32]/12 overflow-hidden divide-y divide-[#174D32]/10 max-h-[720px] overflow-y-auto">
          {visibleStages.map((stage) => (
            <button
              key={stage.id}
              onClick={() => {
                setActiveStageId(stage.id);
                setAiResult(null);
                setAiError('');
              }}
              className={`w-full text-left px-5 py-4 flex items-start gap-3 transition-colors cursor-pointer ${
                activeStage.id === stage.id ? 'bg-[#EEF5E7]' : 'hover:bg-[#F5F4EC]/70'
              }`}
            >
              <span className="font-mono text-xs font-bold text-[#6EAA45] mt-1 shrink-0">
                {String(stage.id).padStart(2, '0')}
              </span>
              <div>
                <div className="text-sm font-semibold text-[#174D32]">
                  {language === 'te' ? stage.titleTe : stage.titleEn}
                </div>
                <div className="text-xs text-[#526358] mt-0.5">{stage.phase}</div>
              </div>
            </button>
          ))}
        </div>

        {/* Active stage detail + live Gemini personalization */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-2xl border border-[#174D32]/12 p-7 space-y-6">
            <div>
              <div className="text-xs text-[#526358]">
                Stage {activeStage.id} of 20 · {activeStage.phase}
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#174D32] mt-1">
                {language === 'te' ? activeStage.titleTe : activeStage.titleEn}
              </h2>
              <p className="text-sm text-[#526358] mt-0.5">
                {language === 'te' ? activeStage.titleEn : activeStage.titleTe}
              </p>
            </div>

            <p className="text-base text-[#17281E] leading-relaxed">
              {language === 'te' ? activeStage.summaryTe : activeStage.summaryEn}
            </p>

            <div>
              <h3 className="text-sm font-semibold text-[#174D32] mb-3">Practical Checklist</h3>
              <ul className="space-y-2.5">
                {(language === 'te' ? activeStage.checklistTe : activeStage.checklistEn).map(
                  (item, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-[#17281E]">
                      <CheckCircle2 className="w-4 h-4 text-[#6EAA45] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  )
                )}
              </ul>
            </div>

            <div className="bg-[#FDF4E3] border border-[#E9A23B]/45 rounded-xl p-4 text-xs text-[#6B440B] flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#E9A23B]" />
              <span>
                <strong>Caution:</strong> {activeStage.cautionEn} Always consult local agricultural
                experts before applying inputs.
              </span>
            </div>
          </div>

          {/* Gemini personalized guidance */}
          <div className="bg-white rounded-2xl border border-[#174D32]/12 p-7 space-y-5">
            <div className="flex items-center gap-2 text-[#174D32]">
              <Sprout className="w-5 h-5 text-[#6EAA45]" />
              <h3 className="text-lg font-bold">
                Personalize Stage {activeStage.id} with Gemini AI
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <input
                value={crop}
                onChange={(e) => setCrop(e.target.value)}
                placeholder="Crop (e.g., Tomato)"
                className="px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm"
              />
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="District & State"
                className="px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm"
              />
              <input
                value={soilType}
                onChange={(e) => setSoilType(e.target.value)}
                placeholder="Soil type"
                className="px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm"
              />
              <select
                value={season}
                onChange={(e) => setSeason(e.target.value)}
                className="px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm bg-white"
              >
                <option>Kharif</option>
                <option>Rabi</option>
                <option>Zaid (Summer)</option>
              </select>
              <input
                value={waterAvailability}
                onChange={(e) => setWaterAvailability(e.target.value)}
                placeholder="Water source"
                className="px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm"
              />
              <button
                onClick={() => void handleGetAiGuidance()}
                disabled={loadingAi}
                className="px-4 py-2.5 rounded-lg bg-[#174D32] text-white text-sm font-semibold hover:bg-[#103824] disabled:opacity-50 inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {loadingAi ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Generating...
                  </>
                ) : (
                  'Get Tailored Advice'
                )}
              </button>
            </div>

            {aiError && (
              <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
                {aiError}
              </div>
            )}

            {aiResult && (
              <div className="bg-[#F5F4EC] rounded-xl p-5 space-y-4 text-sm">
                <p className="text-[#17281E] leading-relaxed font-medium">{aiResult.overview}</p>
                <ol className="list-decimal list-inside space-y-1.5 text-[#17281E]">
                  {aiResult.steps.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ol>
                <div className="text-xs text-[#526358]">
                  <strong>Expense Note:</strong> {aiResult.estimatedCostNote}
                </div>
                <div className="text-xs text-[#6B440B]">
                  <strong>Precautions:</strong> {aiResult.precautions.join(' · ')}
                </div>
                <div className="text-xs text-[#174D32] italic">{aiResult.expertReminder}</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
