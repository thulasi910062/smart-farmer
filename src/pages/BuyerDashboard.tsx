import React, { useState } from 'react';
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
  Building2,
  Search,
  ClipboardList,
  Handshake,
  Video,
  FileText,
  CreditCard,
  Bell,
  Mic,
  LogOut,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SafeImage } from '../components/SafeImage';
import { VideoCallPanel } from '../components/VideoCallPanel';
import { VoiceAssistantPanel } from '../components/VoiceAssistantWidget';

type BuyerTab =
  | 'overview'
  | 'profile'
  | 'browse'
  | 'requirements'
  | 'offers'
  | 'calls'
  | 'agreements'
  | 'orders'
  | 'notifications'
  | 'voice';

export const BuyerDashboard: React.FC = () => {
  const {
    currentUser,
    logout,
    listings,
    requirements,
    addRequirement,
    offers,
    submitOffer,
    agreements,
    setSelectedAgreement,
    createAgreementFromOffer,
    orders,
    notifications,
    markAllNotificationsRead,
  } = useApp();

  const [tab, setTab] = useState<BuyerTab>('overview');
  const [reqCrop, setReqCrop] = useState('');
  const [reqQty, setReqQty] = useState('40');
  const [reqPrice, setReqPrice] = useState('2500');
  const [reqDistrict, setReqDistrict] = useState('Hyderabad');
  const [reqPurpose, setReqPurpose] = useState('');

  const spendData = orders.map((o) => ({
    name: o.cropName.split(' ')[0],
    value: o.totalAmount,
  }));

  const menu: { id: BuyerTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'profile', label: 'Business Profile', icon: <Building2 className="w-4 h-4" /> },
    { id: 'browse', label: 'Browse Crops', icon: <Search className="w-4 h-4" /> },
    { id: 'requirements', label: 'Purchase Requirements', icon: <ClipboardList className="w-4 h-4" /> },
    { id: 'offers', label: 'Negotiations & Offers', icon: <Handshake className="w-4 h-4" /> },
    { id: 'calls', label: 'Video Call Requests', icon: <Video className="w-4 h-4" /> },
    { id: 'agreements', label: 'Digital Agreements', icon: <FileText className="w-4 h-4" /> },
    { id: 'orders', label: 'Orders & Payments', icon: <CreditCard className="w-4 h-4" /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell className="w-4 h-4" /> },
    { id: 'voice', label: 'Voice Assistant', icon: <Mic className="w-4 h-4" /> },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <aside className="w-full lg:w-64 shrink-0 bg-white rounded-2xl border border-[#174D32]/12 overflow-hidden">
          <div className="bg-[#174D32] text-white p-5">
            <div className="text-xs text-white/75">Buyer Workspace</div>
            <div className="font-bold text-lg truncate mt-0.5">
              {currentUser?.businessName || 'Deccan Fresh Produce Traders'}
            </div>
            <div className="text-xs text-white/80 mt-0.5">{currentUser?.fullName || 'Anil Kumar Sharma'}</div>
          </div>
          <nav className="p-2 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible">
            {menu.map((item) => (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer ${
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

        <div className="flex-1 min-w-0 w-full space-y-6">
          {tab === 'overview' && (
            <div className="space-y-6">
              <h1 className="text-2xl sm:text-3xl font-bold text-[#174D32]">Buyer Overview</h1>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
                <div className="bg-white rounded-xl border border-[#174D32]/12 p-5">
                  <div className="text-xs text-[#526358]">Available Crop Lots</div>
                  <div className="font-mono font-bold text-2xl text-[#174D32] mt-1">{listings.length}</div>
                </div>
                <div className="bg-white rounded-xl border border-[#174D32]/12 p-5">
                  <div className="text-xs text-[#526358]">My Open Requests</div>
                  <div className="font-mono font-bold text-2xl text-[#174D32] mt-1">{requirements.length}</div>
                </div>
                <div className="bg-white rounded-xl border border-[#174D32]/12 p-5">
                  <div className="text-xs text-[#526358]">Active Offers</div>
                  <div className="font-mono font-bold text-2xl text-[#174D32] mt-1">{offers.length}</div>
                </div>
                <div className="bg-white rounded-xl border border-[#174D32]/12 p-5">
                  <div className="text-xs text-[#526358]">Agreements</div>
                  <div className="font-mono font-bold text-2xl text-[#174D32] mt-1">{agreements.length}</div>
                </div>
              </div>
              <div className="bg-white rounded-2xl border border-[#174D32]/12 p-6">
                <h3 className="text-base font-bold text-[#174D32] mb-4">Order Value Overview (Demo Data)</h3>
                <div className="h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={spendData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8E2" />
                      <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#526358' }} />
                      <YAxis tick={{ fontSize: 12, fill: '#526358' }} />
                      <Tooltip formatter={(val) => [`₹${Number(val).toLocaleString('en-IN')}`, 'Order Value']} />
                      <Bar dataKey="value" fill="#6EAA45" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {tab === 'profile' && (
            <div className="bg-white rounded-2xl border border-[#174D32]/12 p-7 space-y-4 text-sm">
              <h2 className="text-2xl font-bold text-[#174D32]">Business Details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><span className="text-xs text-[#526358] block">Contact Person</span><strong>{currentUser?.fullName || 'Anil Kumar Sharma'}</strong></div>
                <div><span className="text-xs text-[#526358] block">Business Name</span><strong>{currentUser?.businessName || 'Deccan Fresh Produce Traders'}</strong></div>
                <div><span className="text-xs text-[#526358] block">Buyer Type</span><strong className="capitalize">{currentUser?.buyerType || 'wholesaler'}</strong></div>
                <div><span className="text-xs text-[#526358] block">Phone (Masked)</span><strong>{currentUser?.maskedPhone || '+91 ••••• •2334'}</strong></div>
                <div className="sm:col-span-2"><span className="text-xs text-[#526358] block">Business Address</span><strong>{currentUser?.businessAddress || 'Bowenpally Market Yard, Hyderabad'}</strong></div>
              </div>
            </div>
          )}

          {tab === 'browse' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {listings.map((item) => (
                <div key={item.id} className="bg-white rounded-2xl border border-[#174D32]/12 overflow-hidden flex flex-col">
                  <SafeImage src={item.imageUrl} alt={item.cropName} className="w-full h-44 object-cover" />
                  <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <div className="text-xs text-[#526358]">{item.district}, {item.state} · {item.qualityGrade} · Demo Data</div>
                      <h3 className="text-lg font-bold text-[#174D32]">{item.cropName}</h3>
                      <p className="text-xs text-[#526358] mt-1">Harvest: {item.harvestDate} · {item.quantityQuintals} quintals</p>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-[#174D32]/10">
                      <span className="font-mono font-bold text-[#174D32]">₹{item.askingPricePerQuintal.toLocaleString('en-IN')}/qtl</span>
                      <button
                        onClick={() =>
                          submitOffer({
                            listingId: item.id,
                            cropName: item.cropName,
                            farmerId: item.farmerId,
                            farmerName: item.farmerName,
                            buyerId: currentUser?.id || 'buyer-1',
                            buyerName: currentUser?.fullName || 'Anil Kumar Sharma',
                            buyerBusiness: currentUser?.businessName || 'Deccan Fresh',
                            quantityQuintals: Math.min(20, item.quantityQuintals),
                            offeredPricePerQuintal: item.askingPricePerQuintal - 50,
                            deliveryLocation: currentUser?.businessAddress || item.district,
                            notes: 'Submitted from Buyer Dashboard.',
                          })
                        }
                        className="px-3.5 py-2 rounded-lg bg-[#174D32] text-white text-xs font-semibold cursor-pointer"
                      >
                        Quick Offer (-₹50)
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'requirements' && (
            <div className="bg-white rounded-2xl border border-[#174D32]/12 p-7 space-y-5">
              <h2 className="text-2xl font-bold text-[#174D32]">Purchase Requirements</h2>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!reqCrop.trim()) return;
                  addRequirement({
                    buyerId: currentUser?.id || 'buyer-1',
                    buyerName: currentUser?.businessName || 'Deccan Fresh',
                    cropName: reqCrop,
                    quantityQuintals: Number(reqQty) || 20,
                    targetPricePerQuintal: Number(reqPrice) || 2400,
                    qualityGrade: 'Grade A',
                    deliveryDistrict: reqDistrict,
                    neededBy: '2027-01-20',
                    purpose: reqPurpose || 'Direct wholesale procurement',
                  });
                  setReqCrop('');
                  setReqPurpose('');
                }}
                className="grid grid-cols-1 sm:grid-cols-4 gap-3"
              >
                <input required value={reqCrop} onChange={(e) => setReqCrop(e.target.value)} placeholder="Crop Needed" className="px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm" />
                <input type="number" value={reqQty} onChange={(e) => setReqQty(e.target.value)} placeholder="Qty (qtl)" className="px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm" />
                <input type="number" value={reqPrice} onChange={(e) => setReqPrice(e.target.value)} placeholder="Target ₹/qtl" className="px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm" />
                <input value={reqDistrict} onChange={(e) => setReqDistrict(e.target.value)} placeholder="District" className="px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm" />
                <input value={reqPurpose} onChange={(e) => setReqPurpose(e.target.value)} placeholder="Purchase purpose" className="sm:col-span-3 px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm" />
                <button type="submit" className="px-4 py-2.5 rounded-lg bg-[#174D32] text-white text-sm font-semibold cursor-pointer">Post Requirement</button>
              </form>
              <div className="divide-y divide-[#174D32]/10">
                {requirements.map((r) => (
                  <div key={r.id} className="py-3.5 text-sm space-y-1">
                    <div className="font-bold text-[#174D32]">{r.cropName} — {r.quantityQuintals} quintals</div>
                    <div className="text-xs text-[#526358]">
                      Target ₹{r.targetPricePerQuintal.toLocaleString('en-IN')}/qtl · {r.deliveryDistrict} · Needed by {r.neededBy}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'offers' && (
            <div className="bg-white rounded-2xl border border-[#174D32]/12 p-7 space-y-4">
              <h2 className="text-2xl font-bold text-[#174D32]">My Submitted Offers</h2>
              <div className="divide-y divide-[#174D32]/10">
                {offers.map((o) => (
                  <div key={o.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="text-sm">
                      <div className="font-bold text-[#174D32]">{o.cropName} — Farmer: {o.farmerName}</div>
                      <div className="text-xs text-[#526358] font-mono tabular-nums">
                        Offer: ₹{o.offeredPricePerQuintal.toLocaleString('en-IN')}/qtl
                        {o.farmerCounterPrice ? ` · Counter: ₹${o.farmerCounterPrice}/qtl` : ''} · {o.status}
                      </div>
                    </div>
                    {o.status === 'accepted' && (
                      <button onClick={() => createAgreementFromOffer(o)} className="px-4 py-2 rounded-lg bg-[#174D32] text-white text-xs font-semibold cursor-pointer">
                        Open / Create Agreement
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'calls' && <VideoCallPanel role="buyer" />}

          {tab === 'agreements' && (
            <div className="bg-white rounded-2xl border border-[#174D32]/12 p-7 space-y-4">
              <h2 className="text-2xl font-bold text-[#174D32]">Digital Purchase Agreements</h2>
              <div className="divide-y divide-[#174D32]/10">
                {agreements.map((a) => (
                  <div key={a.id} className="py-4 flex items-center justify-between gap-3">
                    <div className="text-sm">
                      <div className="font-bold text-[#174D32]">{a.cropName} ({a.id})</div>
                      <div className="text-xs text-[#526358] font-mono tabular-nums">
                        ₹{a.totalAmount.toLocaleString('en-IN')} · {a.status}
                      </div>
                    </div>
                    <button onClick={() => setSelectedAgreement(a)} className="px-4 py-2 rounded-lg bg-[#174D32] text-white text-xs font-semibold cursor-pointer">
                      Review & Accept
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'orders' && (
            <div className="bg-white rounded-2xl border border-[#174D32]/12 p-7 space-y-4">
              <h2 className="text-2xl font-bold text-[#174D32]">Orders & Payment Tracking</h2>
              <div className="divide-y divide-[#174D32]/10">
                {orders.map((o) => (
                  <div key={o.id} className="py-4 text-sm space-y-1">
                    <div className="font-bold text-[#174D32]">{o.id} — {o.cropName}</div>
                    <div className="text-xs text-[#526358] tabular-nums">
                      Total ₹{o.totalAmount.toLocaleString('en-IN')} · Remaining ₹{o.remainingAmount.toLocaleString('en-IN')} · Delivery {o.deliveryDate}
                    </div>
                    <div className="text-xs text-[#6B440B]">{o.paymentNote}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'notifications' && (
            <div className="bg-white rounded-2xl border border-[#174D32]/12 p-7 space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-[#174D32]">Notifications</h2>
                <button onClick={markAllNotificationsRead} className="text-xs font-semibold text-[#174D32] hover:underline cursor-pointer">Mark all read</button>
              </div>
              <div className="divide-y divide-[#174D32]/10">
                {notifications.filter((n) => n.role === 'buyer' || n.role === 'all').map((n) => (
                  <div key={n.id} className="py-3 text-sm">
                    <div className="font-semibold">{n.title}</div>
                    <div className="text-xs text-[#526358]">{n.message}</div>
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
