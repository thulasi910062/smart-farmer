import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import {
  LayoutDashboard,
  User,
  Sprout,
  FlaskConical,
  ScanLine,
  CloudRain,
  Calendar,
  Wallet,
  Store,
  Handshake,
  Video,
  FileText,
  CreditCard,
  Bell,
  Mic,
  LogOut,
  Plus,
  Trash2,
  Loader2,
  Upload,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  aiService,
  CropRecResult,
  DiseaseResult,
  SeedRecResult,
} from '../services/aiService';
import { INDIA_LOCATIONS } from '../data/indiaLocations';
import { ASSETS } from '../data/sampleData';
import { FarmExpense, WeatherForecast } from '../types';
import { SafeImage } from '../components/SafeImage';
import { VideoCallPanel } from '../components/VideoCallPanel';
import { VoiceAssistantPanel } from '../components/VoiceAssistantWidget';

type FarmerTab =
  | 'overview'
  | 'profile'
  | 'soil'
  | 'crop-ai'
  | 'seed-ai'
  | 'disease-ai'
  | 'weather'
  | 'calendar'
  | 'expenses'
  | 'listings'
  | 'offers'
  | 'calls'
  | 'agreements'
  | 'payments'
  | 'notifications'
  | 'voice';

export const FarmerDashboard: React.FC = () => {
  const {
    currentUser,
    language,
    logout,
    setPage,
    listings,
    addListing,
    offers,
    respondToOffer,
    agreements,
    setSelectedAgreement,
    createAgreementFromOffer,
    orders,
    expenses,
    addExpense,
    deleteExpense,
    tasks,
    addTask,
    toggleTask,
    soilReports,
    addSoilReport,
    notifications,
    markAllNotificationsRead,
  } = useApp();

  const [tab, setTab] = useState<FarmerTab>('overview');

  // AI Crop Rec state
  const [cropForm, setCropForm] = useState({
    location: 'Warangal, Telangana',
    soilType: 'Red Sandy Loam',
    soilPh: '6.7',
    nitrogen: '240',
    phosphorus: '28',
    potassium: '210',
    waterAvailability: 'Borewell + Drip Irrigation',
    season: 'Kharif',
    landArea: '4.5',
  });
  const [cropResult, setCropResult] = useState<CropRecResult | null>(null);
  const [cropLoading, setCropLoading] = useState(false);
  const [cropError, setCropError] = useState('');

  // AI Seed Rec state
  const [seedForm, setSeedForm] = useState({
    cropName: 'Tomato',
    season: 'Kharif',
    soilType: 'Red Sandy Loam',
    waterAvailability: 'Moderate Drip',
    region: 'Telangana & Andhra Pradesh',
  });
  const [seedResult, setSeedResult] = useState<SeedRecResult | null>(null);
  const [seedLoading, setSeedLoading] = useState(false);
  const [seedError, setSeedError] = useState('');

  // Disease Detection state
  const [leafPreview, setLeafPreview] = useState<string>('');
  const [leafMime, setLeafMime] = useState('image/jpeg');
  const [leafCrop, setLeafCrop] = useState('Tomato');
  const [leafNotes, setLeafNotes] = useState('');
  const [diseaseResult, setDiseaseResult] = useState<DiseaseResult | null>(null);
  const [diseaseLoading, setDiseaseLoading] = useState(false);
  const [diseaseError, setDiseaseError] = useState('');

  // Live weather state
  const [weatherLocId, setWeatherLocId] = useState(INDIA_LOCATIONS[0].id);
  const [weather, setWeather] = useState<WeatherForecast | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState('');

  // Expense form
  const [expCrop, setExpCrop] = useState('Tomato');
  const [expCat, setExpCat] = useState<FarmExpense['category']>('Fertilizer');
  const [expAmt, setExpAmt] = useState('');
  const [expNote, setExpNote] = useState('');

  // Task form
  const [taskTitle, setTaskTitle] = useState('');
  const [taskCrop, setTaskCrop] = useState('Tomato');
  const [taskDue, setTaskDue] = useState('2026-12-23');

  // Soil form
  const [soilPlot, setSoilPlot] = useState('');
  const [soilTypeInput, setSoilTypeInput] = useState('Red Sandy Loam');
  const [soilPhInput, setSoilPhInput] = useState('6.8');

  // Listing form
  const [newCrop, setNewCrop] = useState('');
  const [newQty, setNewQty] = useState('30');
  const [newPrice, setNewPrice] = useState('2500');
  const [newHarvest, setNewHarvest] = useState('2027-01-12');
  const [newGrade, setNewGrade] = useState<'Grade A' | 'Grade B' | 'Organic Certified' | 'Standard'>('Grade A');
  const [newPhoto, setNewPhoto] = useState(ASSETS.freshHarvest);

  // Farm photo gallery
  const [farmPhotos, setFarmPhotos] = useState<string[]>([
    ASSETS.heroFarmland,
    ASSETS.freshHarvest,
    ASSETS.goldenPaddy,
  ]);

  const totalExpenses = useMemo(() => expenses.reduce((s, e) => s + e.amount, 0), [expenses]);
  const expenseChartData = useMemo(() => {
    const map: Record<string, number> = {};
    expenses.forEach((e) => {
      map[e.category] = (map[e.category] || 0) + e.amount;
    });
    return Object.entries(map).map(([name, amount]) => ({ name, amount }));
  }, [expenses]);

  const loadWeather = async (locId: string) => {
    const loc = INDIA_LOCATIONS.find((l) => l.id === locId) || INDIA_LOCATIONS[0];
    setWeatherLoading(true);
    setWeatherError('');
    try {
      const data = await aiService.fetchWeather(loc.lat, loc.lon, `${loc.name}, ${loc.state}`);
      setWeather(data);
    } catch (err) {
      setWeatherError(err instanceof Error ? err.message : 'Unable to fetch weather.');
    } finally {
      setWeatherLoading(false);
    }
  };

  useEffect(() => {
    if (tab === 'weather' && !weather && !weatherLoading) {
      void loadWeather(weatherLocId);
    }
  }, [tab]);

  const handleRunCropAi = async (e: React.FormEvent) => {
    e.preventDefault();
    setCropLoading(true);
    setCropError('');
    setCropResult(null);
    try {
      const res = await aiService.getCropRecommendation({ ...cropForm, language });
      setCropResult(res);
    } catch (err) {
      setCropError(err instanceof Error ? err.message : 'Crop recommendation failed.');
    } finally {
      setCropLoading(false);
    }
  };

  const handleRunSeedAi = async (e: React.FormEvent) => {
    e.preventDefault();
    setSeedLoading(true);
    setSeedError('');
    setSeedResult(null);
    try {
      const res = await aiService.getSeedRecommendation({ ...seedForm, language });
      setSeedResult(res);
    } catch (err) {
      setSeedError(err instanceof Error ? err.message : 'Seed recommendation failed.');
    } finally {
      setSeedLoading(false);
    }
  };

  const handleLeafSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLeafMime(file.type || 'image/jpeg');
    const reader = new FileReader();
    reader.onload = () => setLeafPreview(String(reader.result));
    reader.readAsDataURL(file);
    setDiseaseResult(null);
    setDiseaseError('');
  };

  const handleAnalyzeLeaf = async () => {
    if (!leafPreview) {
      setDiseaseError('Please upload or capture a crop leaf photo first.');
      return;
    }
    setDiseaseLoading(true);
    setDiseaseError('');
    setDiseaseResult(null);
    try {
      const res = await aiService.detectCropDisease({
        imageBase64: leafPreview,
        mimeType: leafMime,
        cropName: leafCrop,
        symptomsNote: leafNotes,
        language,
      });
      setDiseaseResult(res);
    } catch (err) {
      setDiseaseError(err instanceof Error ? err.message : 'Disease analysis failed.');
    } finally {
      setDiseaseLoading(false);
    }
  };

  const menu: { id: FarmerTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'profile', label: 'My Profile & Land', icon: <User className="w-4 h-4" /> },
    { id: 'soil', label: 'Soil Reports', icon: <FlaskConical className="w-4 h-4" /> },
    { id: 'crop-ai', label: 'Crop Recommendations', icon: <Sprout className="w-4 h-4" /> },
    { id: 'seed-ai', label: 'Seed Recommendations', icon: <Sprout className="w-4 h-4" /> },
    { id: 'disease-ai', label: 'Disease Detection', icon: <ScanLine className="w-4 h-4" /> },
    { id: 'weather', label: 'Weather Updates', icon: <CloudRain className="w-4 h-4" /> },
    { id: 'calendar', label: 'Crop Calendar', icon: <Calendar className="w-4 h-4" /> },
    { id: 'expenses', label: 'Expense Tracking', icon: <Wallet className="w-4 h-4" /> },
    { id: 'listings', label: 'My Crop Listings', icon: <Store className="w-4 h-4" /> },
    { id: 'offers', label: 'Buyer Offers', icon: <Handshake className="w-4 h-4" /> },
    { id: 'calls', label: 'Video Calls', icon: <Video className="w-4 h-4" /> },
    { id: 'agreements', label: 'Digital Agreements', icon: <FileText className="w-4 h-4" /> },
    { id: 'payments', label: 'Payments & Orders', icon: <CreditCard className="w-4 h-4" /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell className="w-4 h-4" /> },
    { id: 'voice', label: 'Voice Assistant', icon: <Mic className="w-4 h-4" /> },
  ];

  const farmerListings = listings.filter((l) => l.farmerId === currentUser?.id || l.farmerId === 'farmer-1');
  const farmerNotifs = notifications.filter((n) => n.role === 'farmer' || n.role === 'all');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Sidebar */}
        <aside className="w-full lg:w-64 shrink-0 bg-white rounded-2xl border border-[#174D32]/12 overflow-hidden">
          <div className="bg-[#174D32] text-white p-5">
            <div className="text-xs text-white/75">Farmer Workspace</div>
            <div className="font-bold text-lg truncate mt-0.5">
              {currentUser?.fullName || 'Ramesh Reddy'}
            </div>
            <div className="text-xs text-white/80 mt-0.5">
              {currentUser?.district || 'Warangal'}, {currentUser?.state || 'Telangana'}
            </div>
          </div>
          <nav className="p-2 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible">
            {menu.map((item) => (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  tab === item.id
                    ? 'bg-[#EEF5E7] text-[#174D32] font-semibold'
                    : 'text-[#526358] hover:bg-[#F5F4EC] hover:text-[#174D32]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
            <button
              onClick={logout}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-red-700 hover:bg-red-50 whitespace-nowrap shrink-0 cursor-pointer lg:mt-2 lg:border-t lg:border-[#174D32]/10"
            >
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </nav>
        </aside>

        {/* Main Content */}
        <div className="flex-1 min-w-0 w-full space-y-6">
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold text-[#174D32]">Farmer Overview</h1>
                  <p className="text-sm text-[#526358]">
                    Preview data is labeled Demo Data · AI & weather tabs connect to live services.
                  </p>
                </div>
                <button
                  onClick={() => setPage('farming-guide')}
                  className="px-4 py-2.5 rounded-lg bg-[#174D32] text-white text-sm font-semibold cursor-pointer"
                >
                  Open 20-Stage Guide
                </button>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
                <div className="bg-white rounded-xl border border-[#174D32]/12 p-5">
                  <div className="text-xs text-[#526358]">Cultivated Area</div>
                  <div className="font-mono font-bold text-2xl text-[#174D32] mt-1">
                    {currentUser?.landAreaAcres || 6.5} ac
                  </div>
                </div>
                <div className="bg-white rounded-xl border border-[#174D32]/12 p-5">
                  <div className="text-xs text-[#526358]">Active Listings</div>
                  <div className="font-mono font-bold text-2xl text-[#174D32] mt-1">
                    {farmerListings.length}
                  </div>
                </div>
                <div className="bg-white rounded-xl border border-[#174D32]/12 p-5">
                  <div className="text-xs text-[#526358]">Buyer Offers</div>
                  <div className="font-mono font-bold text-2xl text-[#174D32] mt-1">
                    {offers.length}
                  </div>
                </div>
                <div className="bg-white rounded-xl border border-[#174D32]/12 p-5">
                  <div className="text-xs text-[#526358]">Recorded Expenses</div>
                  <div className="font-mono font-bold text-2xl text-[#174D32] mt-1">
                    ₹{totalExpenses.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-2xl border border-[#174D32]/12 p-6">
                  <h3 className="text-base font-bold text-[#174D32] mb-4">
                    Cultivation Expenses by Category (Demo Data)
                  </h3>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={expenseChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8E2" />
                        <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#526358' }} />
                        <YAxis tick={{ fontSize: 11, fill: '#526358' }} />
                        <Tooltip formatter={(val) => [`₹${Number(val).toLocaleString('en-IN')}`, 'Amount']} />
                        <Bar dataKey="amount" fill="#174D32" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-[#174D32]/12 p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-[#174D32]">Upcoming Reminders</h3>
                    <button
                      onClick={() => setTab('calendar')}
                      className="text-xs font-semibold text-[#6EAA45] hover:underline cursor-pointer"
                    >
                      Manage Calendar
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {tasks.slice(0, 4).map((t) => (
                      <label
                        key={t.id}
                        className="flex items-start gap-3 p-3 rounded-lg bg-[#F5F4EC]/70 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={t.completed}
                          onChange={() => toggleTask(t.id)}
                          className="mt-1 accent-[#174D32]"
                        />
                        <div className="text-sm">
                          <div className={t.completed ? 'line-through text-[#526358]' : 'font-medium text-[#17281E]'}>
                            {t.title}
                          </div>
                          <div className="text-xs text-[#526358]">
                            {t.cropName} · Due {t.dueDate}
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'profile' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-[#174D32]/12 p-7 space-y-4">
                <h2 className="text-2xl font-bold text-[#174D32]">My Profile & Land Details</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                  <div><span className="text-xs text-[#526358] block">Full Name</span><strong>{currentUser?.fullName || 'Ramesh Reddy'}</strong></div>
                  <div><span className="text-xs text-[#526358] block">Mobile (Masked Publicly)</span><strong>{currentUser?.maskedPhone || '+91 ••••• •2345'}</strong></div>
                  <div><span className="text-xs text-[#526358] block">Village / Mandal</span><strong>{currentUser?.village || 'Narsampet'} / {currentUser?.mandal || 'Narsampet'}</strong></div>
                  <div><span className="text-xs text-[#526358] block">District / State</span><strong>{currentUser?.district || 'Warangal'}, {currentUser?.state || 'Telangana'}</strong></div>
                  <div><span className="text-xs text-[#526358] block">Land Ownership</span><strong className="capitalize">{currentUser?.landOwnership || 'owned'}</strong></div>
                  <div><span className="text-xs text-[#526358] block">Land Area</span><strong className="font-mono">{currentUser?.landAreaAcres || 6.5} acres</strong></div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-[#174D32]/12 p-7 space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <h3 className="text-lg font-bold text-[#174D32]">Farm Photos</h3>
                  <label className="px-4 py-2 rounded-lg bg-[#6EAA45] text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" /> Add Farm Photo
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () => setFarmPhotos((p) => [String(reader.result), ...p]);
                        reader.readAsDataURL(file);
                      }}
                    />
                  </label>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {farmPhotos.map((src, i) => (
                    <SafeImage
                      key={i}
                      src={src}
                      alt={`Farm photo ${i + 1}`}
                      className="w-full h-44 object-cover rounded-xl"
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'soil' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-[#174D32]/12 p-7 space-y-4">
                <h2 className="text-2xl font-bold text-[#174D32]">Soil Reports</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {soilReports.map((r) => (
                    <div key={r.id} className="p-5 rounded-xl bg-[#F5F4EC]/70 border border-[#174D32]/10 space-y-2 text-sm">
                      <div className="flex justify-between">
                        <strong className="text-[#174D32]">{r.plotName}</strong>
                        <span className="text-xs text-[#526358] font-mono">{r.date}</span>
                      </div>
                      <div className="text-xs text-[#526358]">
                        {r.soilType} · pH {r.ph} · Organic Carbon {r.organicCarbon}
                      </div>
                      <div className="grid grid-cols-3 gap-2 pt-1 font-mono text-xs tabular-nums">
                        <div>N: {r.nitrogen}</div>
                        <div>P: {r.phosphorus}</div>
                        <div>K: {r.potassium}</div>
                      </div>
                      <p className="text-xs text-[#526358]">{r.notes}</p>
                    </div>
                  ))}
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!soilPlot.trim()) return;
                    addSoilReport({
                      date: new Date().toISOString().slice(0, 10),
                      plotName: soilPlot,
                      soilType: soilTypeInput,
                      ph: Number(soilPhInput) || 6.8,
                      nitrogen: 220,
                      phosphorus: 22,
                      potassium: 205,
                      organicCarbon: 'Pending Lab Upload',
                      notes: 'Added in preview mode. Upload PDF report once Firebase Storage is active.',
                    });
                    setSoilPlot('');
                  }}
                  className="pt-4 border-t border-[#174D32]/10 grid grid-cols-1 sm:grid-cols-4 gap-3"
                >
                  <input value={soilPlot} onChange={(e) => setSoilPlot(e.target.value)} placeholder="Plot name" className="px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm" />
                  <input value={soilTypeInput} onChange={(e) => setSoilTypeInput(e.target.value)} placeholder="Soil type" className="px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm" />
                  <input value={soilPhInput} onChange={(e) => setSoilPhInput(e.target.value)} placeholder="pH value" className="px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm" />
                  <button type="submit" className="px-4 py-2.5 rounded-lg bg-[#174D32] text-white text-sm font-semibold cursor-pointer">
                    Save Soil Entry
                  </button>
                </form>
              </div>
            </div>
          )}

          {tab === 'crop-ai' && (
            <div className="bg-white rounded-2xl border border-[#174D32]/12 p-7 space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-[#174D32]">AI Crop Recommendation</h2>
                <p className="text-sm text-[#526358] mt-1">
                  Powered by server-side Gemini API. Suggestions are cautious estimates — never
                  guaranteed yields or profits.
                </p>
              </div>
              <form onSubmit={handleRunCropAi} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {(
                  [
                    ['location', 'Location'],
                    ['soilType', 'Soil Type'],
                    ['soilPh', 'Soil pH'],
                    ['nitrogen', 'Nitrogen (kg/ha)'],
                    ['phosphorus', 'Phosphorus (kg/ha)'],
                    ['potassium', 'Potassium (kg/ha)'],
                    ['waterAvailability', 'Water Availability'],
                    ['season', 'Season'],
                    ['landArea', 'Land Area (acres)'],
                  ] as [keyof typeof cropForm, string][]
                ).map(([key, label]) => (
                  <div key={key}>
                    <label className="block text-xs font-medium text-[#526358] mb-1">{label}</label>
                    <input
                      value={cropForm[key]}
                      onChange={(e) => setCropForm((f) => ({ ...f, [key]: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm"
                    />
                  </div>
                ))}
                <div className="sm:col-span-3">
                  <button
                    type="submit"
                    disabled={cropLoading}
                    className="px-6 py-3 rounded-lg bg-[#174D32] text-white text-sm font-semibold hover:bg-[#103824] disabled:opacity-50 inline-flex items-center gap-2 cursor-pointer"
                  >
                    {cropLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                    Get Suitable Crop Suggestions
                  </button>
                </div>
              </form>
              {cropError && <div className="p-3.5 rounded-lg bg-red-50 text-red-700 text-sm">{cropError}</div>}
              {cropResult && (
                <div className="space-y-4 pt-3 border-t border-[#174D32]/10">
                  <p className="text-sm text-[#17281E] font-medium">{cropResult.summary}</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {cropResult.recommendations.map((c, idx) => (
                      <div key={idx} className="p-5 rounded-xl bg-[#F5F4EC]/80 space-y-2 text-sm">
                        <h4 className="text-lg font-bold text-[#174D32]">{c.cropName}</h4>
                        <p className="text-xs text-[#526358]">Duration: {c.expectedDuration} · Water: {c.waterNeed}</p>
                        <p>{c.suitabilityReason}</p>
                        <p className="text-xs text-[#526358]"><strong>Conditions:</strong> {c.growingConditions}</p>
                        <p className="text-xs text-[#526358]"><strong>Requirements:</strong> {c.cultivationRequirements}</p>
                        <p className="text-xs text-[#6B440B]"><strong>Precautions:</strong> {c.precautions}</p>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-[#6B440B] bg-[#FDF4E3] rounded-lg p-3">{cropResult.disclaimer}</p>
                </div>
              )}
            </div>
          )}

          {tab === 'seed-ai' && (
            <div className="bg-white rounded-2xl border border-[#174D32]/12 p-7 space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-[#174D32]">AI Seed Recommendation</h2>
                <p className="text-sm text-[#526358] mt-1">
                  Compare region-adapted seed varieties, quality verification checks, and safe
                  purchasing precautions.
                </p>
              </div>
              <form onSubmit={handleRunSeedAi} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <input value={seedForm.cropName} onChange={(e) => setSeedForm({ ...seedForm, cropName: e.target.value })} placeholder="Crop Name" className="px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm" />
                <input value={seedForm.season} onChange={(e) => setSeedForm({ ...seedForm, season: e.target.value })} placeholder="Season" className="px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm" />
                <input value={seedForm.soilType} onChange={(e) => setSeedForm({ ...seedForm, soilType: e.target.value })} placeholder="Soil Type" className="px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm" />
                <input value={seedForm.waterAvailability} onChange={(e) => setSeedForm({ ...seedForm, waterAvailability: e.target.value })} placeholder="Water" className="px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm" />
                <input value={seedForm.region} onChange={(e) => setSeedForm({ ...seedForm, region: e.target.value })} placeholder="Region" className="px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm" />
                <button type="submit" disabled={seedLoading} className="px-5 py-2.5 rounded-lg bg-[#174D32] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50">
                  {seedLoading && <Loader2 className="w-4 h-4 animate-spin" />} Suggest Varieties
                </button>
              </form>
              {seedError && <div className="p-3.5 rounded-lg bg-red-50 text-red-700 text-sm">{seedError}</div>}
              {seedResult && (
                <div className="space-y-4 pt-3 border-t border-[#174D32]/10 text-sm">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {seedResult.varieties.map((v, idx) => (
                      <div key={idx} className="p-4 rounded-xl bg-[#F5F4EC]/80 space-y-1.5">
                        <strong className="text-[#174D32] text-base">{v.varietyName}</strong>
                        <div className="text-xs text-[#526358]">{v.growingSeason} · {v.durationDays}</div>
                        <p className="text-xs">{v.soilSuitability}. Water: {v.waterRequirements}</p>
                        <p className="text-xs text-[#526358]">{v.notes}</p>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="p-4 rounded-xl bg-[#EEF5E7]">
                      <strong className="text-[#174D32] block mb-2">Seed Quality Checks</strong>
                      <ul className="list-disc list-inside space-y-1">{seedResult.qualityChecks.map((q, i) => <li key={i}>{q}</li>)}</ul>
                    </div>
                    <div className="p-4 rounded-xl bg-[#FDF4E3]">
                      <strong className="text-[#6B440B] block mb-2">Purchasing Precautions</strong>
                      <ul className="list-disc list-inside space-y-1">{seedResult.purchasingPrecautions.map((q, i) => <li key={i}>{q}</li>)}</ul>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'disease-ai' && (
            <div className="bg-white rounded-2xl border border-[#174D32]/12 p-7 space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-[#174D32]">AI Crop Disease Detection</h2>
                <p className="text-sm text-[#526358] mt-1">
                  Real Gemini Vision image analysis — never simulated. Upload a clear daylight leaf
                  photo or capture directly using your phone camera.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                <div className="space-y-4">
                  <label className="block border-2 border-dashed border-[#174D32]/25 rounded-2xl p-6 text-center cursor-pointer hover:bg-[#F5F4EC]/50 transition-colors">
                    {leafPreview ? (
                      <img src={leafPreview} alt="Uploaded crop leaf" className="w-full h-56 object-contain rounded-lg mx-auto" />
                    ) : (
                      <div className="py-8 space-y-2 text-[#526358]">
                        <Upload className="w-8 h-8 mx-auto text-[#6EAA45]" />
                        <div className="text-sm font-semibold text-[#174D32]">Tap to upload or take a leaf photo</div>
                        <div className="text-xs">JPG, PNG, or WebP in clear natural light</div>
                      </div>
                    )}
                    <input type="file" accept="image/*" capture="environment" onChange={handleLeafSelect} className="hidden" />
                  </label>
                  <input value={leafCrop} onChange={(e) => setLeafCrop(e.target.value)} placeholder="Crop name (e.g., Tomato, Cotton, Chili)" className="w-full px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm" />
                  <textarea rows={2} value={leafNotes} onChange={(e) => setLeafNotes(e.target.value)} placeholder="Describe spots, curling, yellowing, or insects seen..." className="w-full px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm" />
                  <button
                    onClick={() => void handleAnalyzeLeaf()}
                    disabled={diseaseLoading}
                    className="w-full py-3 rounded-lg bg-[#174D32] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {diseaseLoading ? <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing Leaf Image...</> : 'Analyze Crop Health with Gemini AI'}
                  </button>
                </div>

                <div className="space-y-4">
                  {diseaseError && (
                    <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">{diseaseError}</div>
                  )}
                  {diseaseResult ? (
                    <div className="space-y-4 p-5 rounded-xl bg-[#F5F4EC] text-sm">
                      <div>
                        <div className="text-xs text-[#526358]">
                          Category: {diseaseResult.category} · Confidence: {diseaseResult.confidenceLevel}
                        </div>
                        <h3 className="text-xl font-bold text-[#174D32] mt-1">{diseaseResult.possibleIssue}</h3>
                        <p className="text-xs text-[#526358] mt-1">{diseaseResult.confidenceNote}</p>
                      </div>
                      <div>
                        <strong className="text-xs text-[#174D32] block mb-1">Visible Signs</strong>
                        <ul className="list-disc list-inside text-xs space-y-1">{diseaseResult.visibleSigns.map((s, i) => <li key={i}>{s}</li>)}</ul>
                      </div>
                      <div>
                        <strong className="text-xs text-[#174D32] block mb-1">Prevention Steps</strong>
                        <ul className="list-disc list-inside text-xs space-y-1">{diseaseResult.preventionSteps.map((s, i) => <li key={i}>{s}</li>)}</ul>
                      </div>
                      <div>
                        <strong className="text-xs text-[#174D32] block mb-1">Cautious Treatment Guidance</strong>
                        <ul className="list-disc list-inside text-xs space-y-1">{diseaseResult.treatmentGuidance.map((s, i) => <li key={i}>{s}</li>)}</ul>
                      </div>
                      <div className="bg-[#FDF4E3] border border-[#E9A23B]/50 rounded-lg p-3 text-xs text-[#6B440B] flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#E9A23B]" />
                        <span>{diseaseResult.expertAdvice}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="p-6 rounded-xl border border-[#174D32]/12 text-sm text-[#526358] space-y-2">
                      <strong className="text-[#174D32] block">Tips for Best Analysis</strong>
                      <p>Hold your camera steady 15–20 cm from a single affected leaf in daylight.</p>
                      <p>Include both healthy green tissue and spotted areas so the AI model can compare.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {tab === 'weather' && (
            <div className="bg-white rounded-2xl border border-[#174D32]/12 p-7 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold text-[#174D32]">Live Weather & Irrigation Advisory</h2>
                  <p className="text-xs text-[#526358]">Real 7-day forecast via Open-Meteo Weather API.</p>
                </div>
                <select
                  value={weatherLocId}
                  onChange={(e) => {
                    setWeatherLocId(e.target.value);
                    void loadWeather(e.target.value);
                  }}
                  className="px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm bg-white"
                >
                  {INDIA_LOCATIONS.map((loc) => (
                    <option key={loc.id} value={loc.id}>{loc.name}, {loc.state}</option>
                  ))}
                </select>
              </div>
              {weatherLoading && <div className="text-sm text-[#526358] flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Loading live weather...</div>}
              {weatherError && <div className="p-3.5 rounded-lg bg-red-50 text-red-700 text-sm">{weatherError}</div>}
              {weather && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
                    <div className="p-4 rounded-xl bg-[#F5F4EC]">
                      <div className="text-xs text-[#526358]">Current Temp</div>
                      <div className="font-mono font-bold text-2xl text-[#174D32]">{weather.current.temperature}°C</div>
                    </div>
                    <div className="p-4 rounded-xl bg-[#F5F4EC]">
                      <div className="text-xs text-[#526358]">Humidity</div>
                      <div className="font-mono font-bold text-2xl text-[#174D32]">{weather.current.humidity}%</div>
                    </div>
                    <div className="p-4 rounded-xl bg-[#F5F4EC]">
                      <div className="text-xs text-[#526358]">Wind Speed</div>
                      <div className="font-mono font-bold text-2xl text-[#174D32]">{weather.current.windSpeed} km/h</div>
                    </div>
                    <div className="p-4 rounded-xl bg-[#F5F4EC]">
                      <div className="text-xs text-[#526358]">Rain Now</div>
                      <div className="font-mono font-bold text-2xl text-[#174D32]">{weather.current.precipitation} mm</div>
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-[#EEF5E7] text-sm text-[#174D32]">
                    <strong>Irrigation & Field Advisory:</strong> {weather.advisory}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                    {weather.daily.map((d) => (
                      <div key={d.date} className="p-3 rounded-xl border border-[#174D32]/12 text-center text-xs tabular-nums space-y-1">
                        <div className="font-semibold text-[#174D32]">{d.date.slice(5)}</div>
                        <div className="font-mono font-bold text-sm">{d.maxTemp}° / {d.minTemp}°</div>
                        <div className="text-[#526358]">Rain {d.rainProbability}%</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'calendar' && (
            <div className="bg-white rounded-2xl border border-[#174D32]/12 p-7 space-y-5">
              <h2 className="text-2xl font-bold text-[#174D32]">Crop Calendar & Farming Reminders</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!taskTitle.trim()) return;
                  addTask({ title: taskTitle, cropName: taskCrop, stage: 'Cultivation', dueDate: taskDue, priority: 'normal' });
                  setTaskTitle('');
                }}
                className="grid grid-cols-1 sm:grid-cols-4 gap-3"
              >
                <input value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} placeholder="Reminder (e.g., Spray neem oil)" className="sm:col-span-2 px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm" />
                <input value={taskCrop} onChange={(e) => setTaskCrop(e.target.value)} placeholder="Crop" className="px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm" />
                <div className="flex gap-2">
                  <input type="date" value={taskDue} onChange={(e) => setTaskDue(e.target.value)} className="flex-1 min-w-0 px-2 py-2.5 rounded-lg border border-[#174D32]/20 text-xs" />
                  <button type="submit" className="px-3.5 py-2.5 rounded-lg bg-[#174D32] text-white cursor-pointer" aria-label="Add reminder">
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </form>
              <div className="divide-y divide-[#174D32]/10">
                {tasks.map((t) => (
                  <label key={t.id} className="py-3.5 flex items-center justify-between gap-4 cursor-pointer">
                    <div className="flex items-start gap-3">
                      <input type="checkbox" checked={t.completed} onChange={() => toggleTask(t.id)} className="mt-1 accent-[#174D32]" />
                      <div>
                        <div className={`text-sm font-medium ${t.completed ? 'line-through text-[#526358]' : 'text-[#17281E]'}`}>{t.title}</div>
                        <div className="text-xs text-[#526358]">{t.cropName} · {t.stage} · Due {t.dueDate}</div>
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          )}

          {tab === 'expenses' && (
            <div className="bg-white rounded-2xl border border-[#174D32]/12 p-7 space-y-6">
              <div className="flex items-baseline justify-between flex-wrap gap-2">
                <h2 className="text-2xl font-bold text-[#174D32]">Expense Tracking</h2>
                <div className="font-mono font-bold text-xl text-[#174D32] tabular-nums">Total: ₹{totalExpenses.toLocaleString('en-IN')}</div>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!expAmt) return;
                  addExpense({ date: new Date().toISOString().slice(0, 10), cropName: expCrop, category: expCat, amount: Number(expAmt), note: expNote });
                  setExpAmt('');
                  setExpNote('');
                }}
                className="grid grid-cols-1 sm:grid-cols-5 gap-3"
              >
                <input value={expCrop} onChange={(e) => setExpCrop(e.target.value)} placeholder="Crop" className="px-3 py-2.5 rounded-lg border border-[#174D32]/20 text-sm" />
                <select value={expCat} onChange={(e) => setExpCat(e.target.value as FarmExpense['category'])} className="px-3 py-2.5 rounded-lg border border-[#174D32]/20 text-sm bg-white">
                  {(['Seeds', 'Fertilizer', 'Irrigation', 'Labor', 'Machinery', 'Transport', 'Packaging'] as const).map((c) => <option key={c}>{c}</option>)}
                </select>
                <input type="number" min="1" value={expAmt} onChange={(e) => setExpAmt(e.target.value)} placeholder="Amount (₹)" className="px-3 py-2.5 rounded-lg border border-[#174D32]/20 text-sm" />
                <input value={expNote} onChange={(e) => setExpNote(e.target.value)} placeholder="Note" className="px-3 py-2.5 rounded-lg border border-[#174D32]/20 text-sm" />
                <button type="submit" className="px-4 py-2.5 rounded-lg bg-[#174D32] text-white text-sm font-semibold cursor-pointer">Add</button>
              </form>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-[#526358] border-b border-[#174D32]/15">
                      <th className="py-2 pr-4">Date</th>
                      <th className="py-2 pr-4">Crop</th>
                      <th className="py-2 pr-4">Category</th>
                      <th className="py-2 pr-4">Note</th>
                      <th className="py-2 pr-4 text-right">Amount</th>
                      <th className="py-2"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#174D32]/10">
                    {expenses.map((e) => (
                      <tr key={e.id}>
                        <td className="py-3 pr-4 font-mono text-xs">{e.date}</td>
                        <td className="py-3 pr-4 font-medium">{e.cropName}</td>
                        <td className="py-3 pr-4">{e.category}</td>
                        <td className="py-3 pr-4 text-xs text-[#526358]">{e.note}</td>
                        <td className="py-3 pr-4 text-right font-mono tabular-nums">₹{e.amount.toLocaleString('en-IN')}</td>
                        <td className="py-3 text-right">
                          <button onClick={() => deleteExpense(e.id)} className="text-red-600 hover:bg-red-50 p-1.5 rounded cursor-pointer" aria-label="Delete expense">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'listings' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-[#174D32]/12 p-7 space-y-4">
                <h2 className="text-2xl font-bold text-[#174D32]">Create New Crop Listing</h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newCrop.trim()) return;
                    addListing({
                      farmerId: currentUser?.id || 'farmer-1',
                      farmerName: currentUser?.fullName || 'Ramesh Reddy',
                      cropName: newCrop,
                      quantityQuintals: Number(newQty) || 10,
                      askingPricePerQuintal: Number(newPrice) || 2000,
                      marketReferencePrice: Math.round((Number(newPrice) || 2000) * 0.94),
                      qualityGrade: newGrade,
                      harvestDate: newHarvest,
                      isUpcomingHarvest: new Date(newHarvest) > new Date(),
                      villageArea: `${currentUser?.village || 'Narsampet'} Area`,
                      district: currentUser?.district || 'Warangal',
                      state: currentUser?.state || 'Telangana',
                      imageUrl: newPhoto,
                      description: `Direct farm lot of ${newCrop} graded as ${newGrade}.`,
                    });
                    setNewCrop('');
                  }}
                  className="grid grid-cols-1 sm:grid-cols-3 gap-3"
                >
                  <input required value={newCrop} onChange={(e) => setNewCrop(e.target.value)} placeholder="Crop Name" className="px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm" />
                  <input type="number" value={newQty} onChange={(e) => setNewQty(e.target.value)} placeholder="Quantity (quintals)" className="px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm" />
                  <input type="number" value={newPrice} onChange={(e) => setNewPrice(e.target.value)} placeholder="Asking Price (₹/qtl)" className="px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm" />
                  <input type="date" value={newHarvest} onChange={(e) => setNewHarvest(e.target.value)} className="px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm" />
                  <select value={newGrade} onChange={(e) => setNewGrade(e.target.value as 'Grade A' | 'Grade B' | 'Organic Certified' | 'Standard')} className="px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm bg-white">
                    <option>Grade A</option><option>Grade B</option><option>Organic Certified</option><option>Standard</option>
                  </select>
                  <label className="px-3.5 py-2.5 rounded-lg border border-[#174D32]/25 text-sm text-[#174D32] font-medium text-center cursor-pointer hover:bg-[#F5F4EC]">
                    Upload Crop Photo
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const r = new FileReader();
                      r.onload = () => setNewPhoto(String(r.result));
                      r.readAsDataURL(f);
                    }} />
                  </label>
                  <button type="submit" className="sm:col-span-3 py-3 rounded-lg bg-[#174D32] text-white text-sm font-semibold cursor-pointer">
                    Publish Crop Listing
                  </button>
                </form>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {farmerListings.map((l) => (
                  <div key={l.id} className="bg-white rounded-xl border border-[#174D32]/12 overflow-hidden flex">
                    <SafeImage src={l.imageUrl} alt={l.cropName} className="w-28 h-full object-cover shrink-0" />
                    <div className="p-4 text-sm space-y-1">
                      <div className="font-bold text-[#174D32]">{l.cropName}</div>
                      <div className="text-xs text-[#526358]">{l.qualityGrade} · {l.quantityQuintals} qtl</div>
                      <div className="font-mono font-bold">₹{l.askingPricePerQuintal.toLocaleString('en-IN')}/qtl</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'offers' && (
            <div className="bg-white rounded-2xl border border-[#174D32]/12 p-7 space-y-4">
              <h2 className="text-2xl font-bold text-[#174D32]">Buyer Offers & Negotiation</h2>
              <div className="divide-y divide-[#174D32]/10">
                {offers.map((o) => (
                  <div key={o.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1 text-sm">
                      <div className="font-bold text-[#174D32]">{o.cropName} — {o.buyerBusiness}</div>
                      <div className="text-xs text-[#526358] font-mono tabular-nums">
                        Offer: ₹{o.offeredPricePerQuintal.toLocaleString('en-IN')}/qtl · {o.quantityQuintals} qtl · Status: {o.status}
                      </div>
                      <p className="text-xs text-[#526358]">{o.notes}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {o.status === 'pending' && (
                        <>
                          <button onClick={() => respondToOffer(o.id, 'accepted')} className="px-3.5 py-2 rounded-lg bg-[#6EAA45] text-white text-xs font-semibold cursor-pointer">Accept</button>
                          <button onClick={() => respondToOffer(o.id, 'negotiating', o.offeredPricePerQuintal + 50)} className="px-3.5 py-2 rounded-lg border border-[#174D32]/25 text-[#174D32] text-xs font-semibold cursor-pointer">Counter +₹50</button>
                          <button onClick={() => respondToOffer(o.id, 'rejected')} className="px-3.5 py-2 rounded-lg border border-red-200 text-red-700 text-xs font-medium cursor-pointer">Reject</button>
                        </>
                      )}
                      {o.status === 'accepted' && (
                        <button onClick={() => createAgreementFromOffer(o)} className="px-3.5 py-2 rounded-lg bg-[#174D32] text-white text-xs font-semibold cursor-pointer">
                          Create Digital Agreement
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'calls' && <VideoCallPanel role="farmer" />}

          {tab === 'agreements' && (
            <div className="bg-white rounded-2xl border border-[#174D32]/12 p-7 space-y-4">
              <h2 className="text-2xl font-bold text-[#174D32]">Digital Purchase Agreements</h2>
              <div className="divide-y divide-[#174D32]/10">
                {agreements.map((a) => (
                  <div key={a.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="text-sm">
                      <div className="font-bold text-[#174D32]">{a.cropName} ({a.id})</div>
                      <div className="text-xs text-[#526358] font-mono tabular-nums">
                        {a.quantityQuintals} qtl · Total ₹{a.totalAmount.toLocaleString('en-IN')} · {a.status}
                      </div>
                    </div>
                    <button onClick={() => setSelectedAgreement(a)} className="px-4 py-2 rounded-lg bg-[#174D32] text-white text-xs font-semibold cursor-pointer">
                      Review Terms
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'payments' && (
            <div className="bg-white rounded-2xl border border-[#174D32]/12 p-7 space-y-5">
              <h2 className="text-2xl font-bold text-[#174D32]">Advance Payments & My Orders</h2>
              <div className="bg-[#FDF4E3] border border-[#E9A23B]/45 rounded-xl p-4 text-xs text-[#6B440B]">
                <strong>Payment Security Notice:</strong> Smart Farmer never asks for UPI PINs or
                card details directly and never records simulated payments as real. Connect a
                marketplace payment provider (such as Razorpay Route / Stripe Connect) via server
                webhooks before collecting real advances.
              </div>
              <div className="divide-y divide-[#174D32]/10">
                {orders.map((o) => (
                  <div key={o.id} className="py-4 space-y-1 text-sm">
                    <div className="flex justify-between">
                      <strong className="text-[#174D32]">{o.id} — {o.cropName}</strong>
                      <span className="font-mono text-xs text-[#526358]">{o.status}</span>
                    </div>
                    <div className="text-xs text-[#526358] tabular-nums">
                      Buyer: {o.buyerName} · Total ₹{o.totalAmount.toLocaleString('en-IN')} · Paid ₹{o.advancePaid.toLocaleString('en-IN')} · Remaining ₹{o.remainingAmount.toLocaleString('en-IN')}
                    </div>
                    <div className="text-xs text-[#6B440B]">{o.paymentNote}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'notifications' && (
            <div className="bg-white rounded-2xl border border-[#174D32]/12 p-7 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-[#174D32]">Notifications</h2>
                <button onClick={markAllNotificationsRead} className="text-xs font-semibold text-[#174D32] hover:underline cursor-pointer">
                  Mark all read
                </button>
              </div>
              <div className="divide-y divide-[#174D32]/10">
                {farmerNotifs.map((n) => (
                  <div key={n.id} className="py-3.5 flex items-start gap-3">
                    <CheckCircle2 className={`w-4 h-4 mt-1 shrink-0 ${n.read ? 'text-[#526358]/50' : 'text-[#6EAA45]'}`} />
                    <div className="text-sm">
                      <div className="font-semibold text-[#17281E]">{n.title}</div>
                      <p className="text-xs text-[#526358] mt-0.5">{n.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'voice' && <VoiceAssistantPanel embedded />}
        </div>
      </div>
    </div>
  );
};
