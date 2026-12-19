import React, { useMemo, useState } from 'react';
import { Search, Calculator, MapPin, Calendar, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SafeImage } from '../components/SafeImage';
import { CropListing } from '../types';

export const MarketplacePage: React.FC = () => {
  const { listings, currentUser, submitOffer, setPage, showToast } = useApp();
  const [search, setSearch] = useState('');
  const [stateFilter, setStateFilter] = useState('All');
  const [onlyUpcoming, setOnlyUpcoming] = useState(false);
  const [offerModalListing, setOfferModalListing] = useState<CropListing | null>(null);

  const [offerQty, setOfferQty] = useState('25');
  const [offerPrice, setOfferPrice] = useState('');
  const [offerDelivery, setOfferDelivery] = useState('');
  const [offerNote, setOfferNote] = useState('');

  // Fair-price comparison calculator state
  const [calcListingId, setCalcListingId] = useState(listings[0]?.id || '');
  const [buyerOfferInput, setBuyerOfferInput] = useState('2400');
  const [transportCost, setTransportCost] = useState('3500');
  const [packagingCost, setPackagingCost] = useState('1200');

  const states = useMemo(
    () => ['All', ...Array.from(new Set(listings.map((l) => l.state)))],
    [listings]
  );

  const filtered = useMemo(() => {
    return listings.filter((l) => {
      if (l.status !== 'active') return false;
      if (onlyUpcoming && !l.isUpcomingHarvest) return false;
      if (stateFilter !== 'All' && l.state !== stateFilter) return false;
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        l.cropName.toLowerCase().includes(q) ||
        l.farmerName.toLowerCase().includes(q) ||
        l.district.toLowerCase().includes(q) ||
        l.state.toLowerCase().includes(q)
      );
    });
  }, [listings, search, stateFilter, onlyUpcoming]);

  const calcListing = listings.find((l) => l.id === calcListingId) || listings[0];
  const calcQty = calcListing?.quantityQuintals || 1;
  const calcBuyerTotal = (Number(buyerOfferInput) || 0) * calcQty;
  const calcDeductions = (Number(transportCost) || 0) + (Number(packagingCost) || 0);
  const calcNetToFarmer = Math.max(0, calcBuyerTotal - calcDeductions);

  const handleOpenOffer = (listing: CropListing) => {
    setOfferModalListing(listing);
    setOfferPrice(String(listing.askingPricePerQuintal));
    setOfferQty(String(Math.min(20, listing.quantityQuintals)));
    setOfferDelivery(listing.district);
    setOfferNote('');
  };

  const handleSubmitOffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerModalListing) return;
    if (!currentUser) {
      showToast('Please sign in as a Buyer to submit an official offer.');
      setOfferModalListing(null);
      setPage('login');
      return;
    }
    submitOffer({
      listingId: offerModalListing.id,
      cropName: offerModalListing.cropName,
      farmerId: offerModalListing.farmerId,
      farmerName: offerModalListing.farmerName,
      buyerId: currentUser.id,
      buyerName: currentUser.fullName,
      buyerBusiness: currentUser.businessName || currentUser.fullName,
      quantityQuintals: Number(offerQty) || 1,
      offeredPricePerQuintal: Number(offerPrice) || offerModalListing.askingPricePerQuintal,
      deliveryLocation: offerDelivery,
      notes: offerNote,
    });
    setOfferModalListing(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="space-y-2 max-w-3xl">
        <span className="text-xs font-semibold text-[#6EAA45] uppercase tracking-wider">
          Direct Trade · Sample Listings Labeled Demo Data
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#174D32] tracking-tight">
          Farmer-to-Buyer Marketplace
        </h1>
        <p className="text-[#526358]">
          Search local and nationwide crops directly. Private phone numbers and exact home addresses
          remain protected until a verified agreement is confirmed.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-[#174D32]/12 p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#526358] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search crop, district, state, or farmer name..."
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#174D32]/15 text-sm bg-[#F5F4EC]/40 focus:bg-white"
          />
        </div>
        <select
          value={stateFilter}
          onChange={(e) => setStateFilter(e.target.value)}
          className="px-4 py-2.5 rounded-lg border border-[#174D32]/15 text-sm bg-white"
        >
          {states.map((s) => (
            <option key={s} value={s}>
              {s === 'All' ? 'All States' : s}
            </option>
          ))}
        </select>
        <button
          onClick={() => setOnlyUpcoming((u) => !u)}
          className={`px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap cursor-pointer border transition-colors ${
            onlyUpcoming
              ? 'bg-[#174D32] text-white border-[#174D32]'
              : 'bg-white text-[#526358] border-[#174D32]/15 hover:text-[#174D32]'
          }`}
        >
          Upcoming Harvests Only
        </button>
      </div>

      {/* Listings Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#174D32]/12 p-12 text-center text-[#526358]">
          No crop listings match your current filters. Clear search to view all available lots.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-[#174D32]/12 overflow-hidden flex flex-col"
            >
              <SafeImage
                src={item.imageUrl}
                alt={`${item.cropName} listing`}
                className="w-full h-48 object-cover"
              />
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="text-xs text-[#526358]">
                    {item.qualityGrade} · {item.isUpcomingHarvest ? 'Upcoming Harvest' : 'Ready Now'} · Demo Data
                  </div>
                  <h3 className="text-xl font-bold text-[#174D32]">{item.cropName}</h3>
                  {item.variety && <p className="text-xs text-[#526358]">{item.variety}</p>}
                  <p className="text-sm text-[#526358] leading-relaxed">{item.description}</p>
                  <div className="pt-2 space-y-1 text-xs text-[#526358]">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#6EAA45]" />
                      {item.villageArea}, {item.district}, {item.state}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#6EAA45]" />
                      Harvest date: {item.harvestDate}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#174D32]/10 space-y-3">
                  <div className="flex items-baseline justify-between tabular-nums">
                    <div>
                      <div className="text-xs text-[#526358]">Asking Price</div>
                      <div className="font-mono font-bold text-lg text-[#174D32]">
                        ₹{item.askingPricePerQuintal.toLocaleString('en-IN')}/qtl
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-[#526358]">Quantity</div>
                      <div className="font-mono font-semibold text-sm text-[#17281E]">
                        {item.quantityQuintals} quintals
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => handleOpenOffer(item)}
                    className="w-full py-2.5 rounded-lg bg-[#174D32] text-white text-sm font-semibold hover:bg-[#103824] cursor-pointer"
                  >
                    Submit Purchase Offer
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Fair-Price Comparison Calculator */}
      {calcListing && (
        <section className="bg-white rounded-2xl border border-[#174D32]/12 p-7 space-y-6">
          <div className="flex items-start gap-3">
            <Calculator className="w-6 h-6 text-[#6EAA45] shrink-0 mt-0.5" />
            <div>
              <h2 className="text-2xl font-bold text-[#174D32]">Fair-Price Comparison Calculator</h2>
              <p className="text-sm text-[#526358] mt-1">
                Compare asking price, buyer offer, sample reference price (clearly labeled{' '}
                <strong>Demo Data</strong> — not a live mandi feed), and net amount received by the
                farmer after transport and packaging expenses.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#526358] mb-1">Select Crop Lot</label>
              <select
                value={calcListingId}
                onChange={(e) => {
                  const found = listings.find((l) => l.id === e.target.value);
                  setCalcListingId(e.target.value);
                  if (found) setBuyerOfferInput(String(found.askingPricePerQuintal - 70));
                }}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm bg-white"
              >
                {listings.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.cropName} ({l.quantityQuintals} qtl)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#526358] mb-1">
                Buyer Offer (₹ / qtl)
              </label>
              <input
                type="number"
                value={buyerOfferInput}
                onChange={(e) => setBuyerOfferInput(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#526358] mb-1">
                Transport Expense (₹ total)
              </label>
              <input
                type="number"
                value={transportCost}
                onChange={(e) => setTransportCost(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#526358] mb-1">
                Packaging Expense (₹ total)
              </label>
              <input
                type="number"
                value={packagingCost}
                onChange={(e) => setPackagingCost(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm font-mono tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-[#174D32]/10 tabular-nums">
            <div>
              <div className="text-xs text-[#526358]">Farmer Asking Price</div>
              <div className="font-mono font-bold text-lg text-[#17281E] mt-0.5">
                ₹{calcListing.askingPricePerQuintal.toLocaleString('en-IN')}/qtl
              </div>
            </div>
            <div>
              <div className="text-xs text-[#526358]">Sample Reference Price (Demo Data)</div>
              <div className="font-mono font-bold text-lg text-[#526358] mt-0.5">
                ₹{(calcListing.marketReferencePrice || 0).toLocaleString('en-IN')}/qtl
              </div>
            </div>
            <div>
              <div className="text-xs text-[#526358]">Gross Offer ({calcQty} qtl)</div>
              <div className="font-mono font-bold text-lg text-[#17281E] mt-0.5">
                ₹{calcBuyerTotal.toLocaleString('en-IN')}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#6EAA45] font-semibold">Estimated Net to Farmer</div>
              <div className="font-mono font-bold text-2xl text-[#174D32] mt-0.5">
                ₹{calcNetToFarmer.toLocaleString('en-IN')}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Offer modal */}
      {offerModalListing && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#174D32]">
                Submit Offer — {offerModalListing.cropName}
              </h3>
              <button
                onClick={() => setOfferModalListing(null)}
                className="p-1.5 rounded-lg hover:bg-[#F5F4EC] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmitOffer} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-[#526358] mb-1">
                  Quantity (Quintals, max {offerModalListing.quantityQuintals})
                </label>
                <input
                  type="number"
                  min="1"
                  max={offerModalListing.quantityQuintals}
                  value={offerQty}
                  onChange={(e) => setOfferQty(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#526358] mb-1">
                  Offered Price (₹ / quintal)
                </label>
                <input
                  type="number"
                  min="1"
                  value={offerPrice}
                  onChange={(e) => setOfferPrice(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#526358] mb-1">
                  Pickup / Delivery Location
                </label>
                <input
                  value={offerDelivery}
                  onChange={(e) => setOfferDelivery(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#526358] mb-1">Notes</label>
                <textarea
                  rows={2}
                  value={offerNote}
                  onChange={(e) => setOfferNote(e.target.value)}
                  placeholder="Optional pickup schedule or grading preference"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-lg bg-[#174D32] text-white text-sm font-semibold hover:bg-[#103824] cursor-pointer"
              >
                Send Offer to Farmer
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
