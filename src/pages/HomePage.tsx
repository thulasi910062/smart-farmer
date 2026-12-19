import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, CloudRain, Leaf, Microscope, Sprout } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useT } from '../i18n/translations';
import { ASSETS } from '../data/sampleData';
import { SafeImage } from '../components/SafeImage';

export const HomePage: React.FC = () => {
  const { setPage, language, setLanguage, setAuthPresetRole, listings } = useApp();
  const t = useT(language);

  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSent, setContactSent] = useState(false);
  const [contactError, setContactError] = useState('');

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactMessage.trim()) {
      setContactError('Please enter your name and message.');
      return;
    }
    setContactError('');
    setContactSent(true);
    setContactName('');
    setContactPhone('');
    setContactMessage('');
  };

  return (
    <div className="bg-[#F5F4EC]">
      {/* Hero Section */}
      <section className="relative w-full min-h-[540px] lg:min-h-[610px] flex items-end overflow-hidden bg-[#103824]">
        <SafeImage
          src={ASSETS.heroFarmland}
          alt="Lush green agricultural fields in southern India at golden hour"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#0E2F1E]/95 via-[#0E2F1E]/60 to-[#0E2F1E]/25"
          aria-hidden="true"
        />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="max-w-2xl space-y-6 text-white">
            <div className="flex flex-wrap items-center gap-4 text-sm text-[#F5F4EC]/90">
              <span>{t('tagline')}</span>
              <span aria-hidden="true">·</span>
              <div className="inline-flex bg-white/15 backdrop-blur-sm p-0.5 rounded-lg">
                <button
                  onClick={() => setLanguage('en')}
                  className={`px-3 py-1 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
                    language === 'en' ? 'bg-white text-[#174D32]' : 'text-white hover:bg-white/10'
                  }`}
                >
                  EN
                </button>
                <button
                  onClick={() => setLanguage('te')}
                  className={`px-3 py-1 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
                    language === 'te' ? 'bg-white text-[#174D32]' : 'text-white hover:bg-white/10'
                  }`}
                >
                  తెలుగు
                </button>
              </div>
            </div>

            <h1 className="text-[clamp(2.4rem,5vw,3.9rem)] font-bold tracking-tight leading-[1.08] text-white">
              {t('heroTitle')}
            </h1>

            <p className="text-base sm:text-lg text-[#F5F4EC]/92 leading-relaxed max-w-xl">
              {t('heroSubtitle')}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => {
                  setAuthPresetRole('farmer');
                  setPage('register');
                }}
                className="px-6 py-3.5 rounded-lg bg-[#E9A23B] text-[#17281E] text-sm sm:text-base font-bold hover:bg-[#D9912B] transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                {t('getStarted')} <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPage('marketplace')}
                className="px-6 py-3.5 rounded-lg bg-white/15 backdrop-blur-sm text-white border border-white/35 text-sm sm:text-base font-semibold hover:bg-white/25 transition-colors cursor-pointer"
              >
                {t('exploreMarketplace')}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Calm factual capability strip */}
      <section className="bg-white border-b border-[#174D32]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6 text-sm">
          <div>
            <div className="font-mono font-bold text-xl text-[#174D32] tabular-nums">20 Stages</div>
            <div className="text-[#526358] mt-0.5">Land preparation to selling</div>
          </div>
          <div>
            <div className="font-mono font-bold text-xl text-[#174D32] tabular-nums">Telugu + EN</div>
            <div className="text-[#526358] mt-0.5">Voice and readable workflows</div>
          </div>
          <div>
            <div className="font-mono font-bold text-xl text-[#174D32] tabular-nums">Gemini Vision</div>
            <div className="text-[#526358] mt-0.5">Real leaf photo inspection</div>
          </div>
          <div>
            <div className="font-mono font-bold text-xl text-[#174D32] tabular-nums">Direct Trade</div>
            <div className="text-[#526358] mt-0.5">Masked privacy & agreements</div>
          </div>
        </div>
      </section>

      {/* Core Capabilities — Asymmetric Bento Layout */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 space-y-10">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-[#6EAA45] uppercase tracking-wider mb-2">
            AI Farming Guidance
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#174D32] tracking-tight">
            Practical advisory across every stage of your crop
          </h2>
          <p className="text-[#526358] mt-3 leading-relaxed">
            Built to assist farmers with cautious, easy-to-follow guidance backed by live weather
            and soil records — never promising guaranteed yields or unverified market prices.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {/* Primary wide card: 20-stage AI Farming Guide */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-[#174D32]/12 overflow-hidden grid grid-cols-1 md:grid-cols-2">
            <SafeImage
              src={ASSETS.soilHands}
              alt="Farmer holding fertile dark soil in sunlit crop field"
              className="w-full h-64 md:h-full object-cover"
            />
            <div className="p-7 flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <span className="text-xs font-medium text-[#526358]">01 · Cultivation Roadmap</span>
                <h3 className="text-2xl font-bold text-[#174D32]">
                  Complete 20-Stage AI Farming Guide
                </h3>
                <p className="text-sm text-[#526358] leading-relaxed">
                  Follow clear Telugu and English checklists from soil testing, seed quality checks,
                  irrigation, and pest prevention through grading, storage, and direct selling.
                </p>
              </div>
              <button
                onClick={() => setPage('farming-guide')}
                className="self-start inline-flex items-center gap-2 text-sm font-semibold text-[#174D32] hover:underline cursor-pointer"
              >
                {t('openGuide')} <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Crop Disease Detection card */}
          <div className="bg-white rounded-2xl border border-[#174D32]/12 overflow-hidden flex flex-col">
            <SafeImage
              src={ASSETS.leafInspection}
              alt="Close up of farmer inspecting healthy green crop leaves"
              className="w-full h-48 object-cover"
            />
            <div className="p-6 flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <span className="text-xs font-medium text-[#526358]">02 · Crop Health</span>
                <h3 className="text-xl font-bold text-[#174D32]">Crop Disease Detection</h3>
                <p className="text-sm text-[#526358] leading-relaxed">
                  Upload or snap a leaf photo to inspect possible pest damage, blight, or nutrient
                  stress with cautious treatment tips and expert-check alerts.
                </p>
              </div>
              <button
                onClick={() => {
                  setAuthPresetRole('farmer');
                  setPage('login');
                }}
                className="self-start inline-flex items-center gap-2 text-sm font-semibold text-[#174D32] hover:underline cursor-pointer"
              >
                Try in Farmer Dashboard <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Secondary three quiet text-first capability cards */}
          <div className="bg-white rounded-2xl border border-[#174D32]/12 p-7 space-y-3">
            <Sprout className="w-6 h-6 text-[#6EAA45]" />
            <h3 className="text-lg font-bold text-[#174D32]">Smart Crop Recommendations</h3>
            <p className="text-sm text-[#526358] leading-relaxed">
              Enter location, soil type, pH, N-P-K levels, water supply, and season to compare
              suitable crops and precautions before sowing.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#174D32]/12 p-7 space-y-3">
            <Microscope className="w-6 h-6 text-[#6EAA45]" />
            <h3 className="text-lg font-bold text-[#174D32]">Soil & Seed Analysis</h3>
            <p className="text-sm text-[#526358] leading-relaxed">
              Keep plot-wise soil reports organized alongside certified seed variety suggestions,
              germination checks, and buying precautions.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-[#174D32]/12 p-7 space-y-3">
            <CloudRain className="w-6 h-6 text-[#6EAA45]" />
            <h3 className="text-lg font-bold text-[#174D32]">Live Weather Advisory</h3>
            <p className="text-sm text-[#526358] leading-relaxed">
              Check real 7-day forecasts, rain probability, and irrigation reminders powered by the
              Open-Meteo Weather API for districts across India.
            </p>
          </div>
        </div>
      </section>

      {/* Direct Farmer-to-Buyer Marketplace Spotlight */}
      <section className="bg-white border-y border-[#174D32]/10 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <span className="text-xs font-medium text-[#526358]">
                Direct Trade · Sample Preview Listings (Demo Data)
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold text-[#174D32] mt-1 tracking-tight">
                Direct Farmer-to-Buyer Marketplace
              </h2>
              <p className="text-[#526358] mt-2">
                Farmers list harvested or upcoming lots directly. Buyers compare crops, inspect via
                video call, and finalize transparent digital agreements.
              </p>
            </div>
            <button
              onClick={() => setPage('marketplace')}
              className="self-start px-5 py-3 rounded-lg bg-[#174D32] text-white text-sm font-semibold hover:bg-[#103824] inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              {t('exploreMarketplace')} <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {listings.slice(0, 3).map((item) => (
              <div
                key={item.id}
                onClick={() => setPage('marketplace')}
                className="group bg-[#F5F4EC]/60 rounded-2xl border border-[#174D32]/12 overflow-hidden cursor-pointer hover:border-[#174D32]/35 transition-colors"
              >
                <div className="overflow-hidden h-48">
                  <SafeImage
                    src={item.imageUrl}
                    alt={`${item.cropName} harvested by ${item.farmerName}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-5 space-y-2">
                  <div className="text-xs text-[#526358]">
                    {item.district}, {item.state} · {item.qualityGrade} · Demo Data
                  </div>
                  <h3 className="text-lg font-bold text-[#174D32]">{item.cropName}</h3>
                  <div className="flex items-baseline justify-between pt-1 tabular-nums">
                    <span className="font-mono font-bold text-lg text-[#17281E]">
                      ₹{item.askingPricePerQuintal.toLocaleString('en-IN')} / qtl
                    </span>
                    <span className="text-xs text-[#526358] font-mono">
                      {item.quantityQuintals} qtl
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 space-y-10">
        <div className="max-w-2xl">
          <h2 className="text-3xl sm:text-4xl font-bold text-[#174D32] tracking-tight">
            {t('howItWorksTitle')}
          </h2>
          <p className="text-[#526358] mt-2">{t('howItWorksSub')}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            {
              step: '01',
              title: 'Register Your Role',
              desc: 'Farmers and buyers create separate accounts with private phone numbers protected from public listings.',
            },
            {
              step: '02',
              title: 'Plan & Grow Smarter',
              desc: 'Use soil reports, 20-stage guides, crop recommendations, leaf inspection, and live weather forecasts.',
            },
            {
              step: '03',
              title: 'List & Compare Fairly',
              desc: 'Publish harvests directly, receive buyer offers, and verify net earnings after transport and packaging.',
            },
            {
              step: '04',
              title: 'Inspect & Agree',
              desc: 'Request a video inspection call, review the same versioned agreement, and keep a clear audit record.',
            },
          ].map((item) => (
            <div key={item.step} className="pt-5 border-t-2 border-[#174D32]/20 space-y-2">
              <div className="font-mono text-sm font-semibold text-[#6EAA45]">{item.step}</div>
              <h3 className="text-lg font-bold text-[#174D32]">{item.title}</h3>
              <p className="text-sm text-[#526358] leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* About Us */}
      <section id="about" className="bg-white border-y border-[#174D32]/10 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="rounded-2xl overflow-hidden aspect-[4/3]">
            <SafeImage
              src={ASSETS.farmerPortrait}
              alt="Farmer standing proudly in lush sunlit green vegetable field"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="space-y-5">
            <div className="text-xs font-medium text-[#6EAA45] uppercase tracking-wider">
              About Smart Farmer
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#174D32] tracking-tight">
              {t('aboutTitle')}
            </h2>
            <p className="text-base text-[#526358] leading-relaxed">{t('aboutText')}</p>
            <ul className="space-y-2.5 text-sm text-[#17281E]">
              <li className="flex items-start gap-2.5">
                <Leaf className="w-4 h-4 text-[#6EAA45] shrink-0 mt-0.5" />
                <span>Private phone numbers and exact farm/home addresses are never exposed publicly.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Leaf className="w-4 h-4 text-[#6EAA45] shrink-0 mt-0.5" />
                <span>Explicit manual confirmation required before agreements, payments, or cancellations.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Leaf className="w-4 h-4 text-[#6EAA45] shrink-0 mt-0.5" />
                <span>Honest labeling of AI guidance and demo reference prices — no fake guarantees.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Contact Us */}
      <section id="contact" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          <div className="space-y-4">
            <h2 className="text-3xl sm:text-4xl font-bold text-[#174D32] tracking-tight">
              {t('contactTitle')}
            </h2>
            <p className="text-[#526358] leading-relaxed max-w-md">{t('contactSub')}</p>
            <div className="pt-4 space-y-2 text-sm text-[#526358]">
              <div>
                <strong className="text-[#17281E]">Support Languages:</strong> Telugu, English
                (expanding to Hindi, Tamil, Kannada)
              </div>
              <div>
                <strong className="text-[#17281E]">Focus Region:</strong> Telangana, Andhra Pradesh
                & Nationwide Direct Trade
              </div>
              <div>
                <strong className="text-[#17281E]">Note:</strong> Form submissions are shown locally
                in preview mode until backend messaging is connected.
              </div>
            </div>
          </div>

          <form
            onSubmit={handleContactSubmit}
            className="bg-white rounded-2xl border border-[#174D32]/12 p-7 space-y-4"
          >
            {contactSent && (
              <div className="p-3.5 rounded-lg bg-[#EEF5E7] text-[#174D32] text-sm flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                Thank you. Your inquiry has been recorded in this preview session.
              </div>
            )}
            {contactError && (
              <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">{contactError}</div>
            )}
            <div>
              <label className="block text-sm font-medium text-[#17281E] mb-1">Full Name</label>
              <input
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Enter your name"
                className="w-full px-4 py-3 rounded-lg border border-[#174D32]/20 bg-[#F5F4EC]/40 focus:bg-white text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#17281E] mb-1">
                Mobile Number (Optional)
              </label>
              <input
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="10-digit mobile number"
                className="w-full px-4 py-3 rounded-lg border border-[#174D32]/20 bg-[#F5F4EC]/40 focus:bg-white text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#17281E] mb-1">Message</label>
              <textarea
                rows={4}
                value={contactMessage}
                onChange={(e) => setContactMessage(e.target.value)}
                placeholder="How can Smart Farmer help you?"
                className="w-full px-4 py-3 rounded-lg border border-[#174D32]/20 bg-[#F5F4EC]/40 focus:bg-white text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3.5 rounded-lg bg-[#174D32] text-white font-semibold text-sm hover:bg-[#103824] transition-colors cursor-pointer"
            >
              {t('sendMessage')}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};
