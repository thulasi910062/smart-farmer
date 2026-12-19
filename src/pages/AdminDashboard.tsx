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
  Users,
  Store,
  FileText,
  Scale,
  Bell,
  LogOut,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

type AdminTab = 'overview' | 'users' | 'listings' | 'agreements' | 'disputes' | 'notifications';

export const AdminDashboard: React.FC = () => {
  const {
    users,
    toggleUserVerification,
    toggleUserStatus,
    listings,
    updateListingStatus,
    agreements,
    setSelectedAgreement,
    orders,
    disputes,
    updateDisputeStatus,
    notifications,
    logout,
  } = useApp();

  const [tab, setTab] = useState<AdminTab>('overview');

  const statsData = [
    { name: 'Farmers', count: users.filter((u) => u.role === 'farmer').length },
    { name: 'Buyers', count: users.filter((u) => u.role === 'buyer').length },
    { name: 'Listings', count: listings.length },
    { name: 'Agreements', count: agreements.length },
    { name: 'Disputes', count: disputes.length },
  ];

  const menu: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Platform Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'users', label: 'Users & Verification', icon: <Users className="w-4 h-4" /> },
    { id: 'listings', label: 'Crop Listings', icon: <Store className="w-4 h-4" /> },
    { id: 'agreements', label: 'Orders & Agreements', icon: <FileText className="w-4 h-4" /> },
    { id: 'disputes', label: 'Dispute Management', icon: <Scale className="w-4 h-4" /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell className="w-4 h-4" /> },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <aside className="w-full lg:w-64 shrink-0 bg-white rounded-2xl border border-[#174D32]/12 overflow-hidden">
          <div className="bg-[#103824] text-white p-5">
            <div className="text-xs text-white/75">Administrator Console</div>
            <div className="font-bold text-lg mt-0.5">Smart Farmer Oversight</div>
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
              <h1 className="text-2xl sm:text-3xl font-bold text-[#174D32]">Platform Statistics (Preview)</h1>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
                <div className="bg-white rounded-xl border border-[#174D32]/12 p-5">
                  <div className="text-xs text-[#526358]">Registered Users</div>
                  <div className="font-mono font-bold text-2xl text-[#174D32] mt-1">{users.length}</div>
                </div>
                <div className="bg-white rounded-xl border border-[#174D32]/12 p-5">
                  <div className="text-xs text-[#526358]">Pending Verification</div>
                  <div className="font-mono font-bold text-2xl text-[#E9A23B] mt-1">
                    {users.filter((u) => !u.verified).length}
                  </div>
                </div>
                <div className="bg-white rounded-xl border border-[#174D32]/12 p-5">
                  <div className="text-xs text-[#526358]">Active Orders</div>
                  <div className="font-mono font-bold text-2xl text-[#174D32] mt-1">{orders.length}</div>
                </div>
                <div className="bg-white rounded-xl border border-[#174D32]/12 p-5">
                  <div className="text-xs text-[#526358]">Open Disputes</div>
                  <div className="font-mono font-bold text-2xl text-red-700 mt-1">
                    {disputes.filter((d) => d.status !== 'resolved').length}
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-2xl border border-[#174D32]/12 p-6">
                <h3 className="text-base font-bold text-[#174D32] mb-4">Platform Records Breakdown</h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={statsData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8E2" />
                      <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#526358' }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#526358' }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#174D32" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {tab === 'users' && (
            <div className="bg-white rounded-2xl border border-[#174D32]/12 p-7 space-y-4">
              <h2 className="text-2xl font-bold text-[#174D32]">User Management & Verification</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-[#526358] border-b border-[#174D32]/15">
                      <th className="py-2 pr-4">Name</th>
                      <th className="py-2 pr-4">Role</th>
                      <th className="py-2 pr-4">Phone (Masked)</th>
                      <th className="py-2 pr-4">Status</th>
                      <th className="py-2 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#174D32]/10">
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td className="py-3 pr-4 font-medium">{u.fullName}</td>
                        <td className="py-3 pr-4 capitalize">{u.role}</td>
                        <td className="py-3 pr-4 font-mono text-xs">{u.maskedPhone}</td>
                        <td className="py-3 pr-4 text-xs">
                          {u.verified ? 'Verified' : 'Pending'} · {u.status}
                        </td>
                        <td className="py-3 text-right space-x-2 whitespace-nowrap">
                          {u.role !== 'admin' && (
                            <>
                              <button
                                onClick={() => toggleUserVerification(u.id)}
                                className="px-3 py-1.5 rounded-lg bg-[#6EAA45] text-white text-xs font-semibold cursor-pointer"
                              >
                                {u.verified ? 'Revoke Verify' : 'Verify'}
                              </button>
                              <button
                                onClick={() => toggleUserStatus(u.id)}
                                className="px-3 py-1.5 rounded-lg border border-[#174D32]/20 text-xs font-medium cursor-pointer"
                              >
                                {u.status === 'suspended' ? 'Restore' : 'Suspend'}
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'listings' && (
            <div className="bg-white rounded-2xl border border-[#174D32]/12 p-7 space-y-4">
              <h2 className="text-2xl font-bold text-[#174D32]">Crop Listing Moderation</h2>
              <div className="divide-y divide-[#174D32]/10">
                {listings.map((l) => (
                  <div key={l.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="text-sm">
                      <div className="font-bold text-[#174D32]">{l.cropName} — {l.farmerName}</div>
                      <div className="text-xs text-[#526358]">
                        {l.district}, {l.state} · {l.quantityQuintals} qtl · ₹{l.askingPricePerQuintal}/qtl · {l.status}
                      </div>
                    </div>
                    <button
                      onClick={() => updateListingStatus(l.id, l.status === 'active' ? 'hidden' : 'active')}
                      className="px-3.5 py-2 rounded-lg border border-[#174D32]/20 text-xs font-semibold cursor-pointer"
                    >
                      {l.status === 'active' ? 'Hide Listing' : 'Restore Listing'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'agreements' && (
            <div className="bg-white rounded-2xl border border-[#174D32]/12 p-7 space-y-4">
              <h2 className="text-2xl font-bold text-[#174D32]">Orders & Agreements Monitoring</h2>
              <div className="divide-y divide-[#174D32]/10">
                {agreements.map((a) => (
                  <div key={a.id} className="py-4 flex items-center justify-between gap-3">
                    <div className="text-sm">
                      <div className="font-bold text-[#174D32]">{a.id} — {a.cropName}</div>
                      <div className="text-xs text-[#526358]">
                        {a.farmerName} ↔ {a.buyerName} · {a.status}
                      </div>
                    </div>
                    <button onClick={() => setSelectedAgreement(a)} className="px-3.5 py-2 rounded-lg bg-[#174D32] text-white text-xs font-semibold cursor-pointer">
                      Inspect Agreement
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'disputes' && (
            <div className="bg-white rounded-2xl border border-[#174D32]/12 p-7 space-y-4">
              <h2 className="text-2xl font-bold text-[#174D32]">Dispute Management</h2>
              <div className="divide-y divide-[#174D32]/10">
                {disputes.map((d) => (
                  <div key={d.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="text-sm space-y-1">
                      <div className="font-bold text-[#174D32]">{d.id} · {d.agreementId}</div>
                      <div className="text-xs text-[#526358]">{d.raisedBy} vs {d.againstParty} · Status: {d.status}</div>
                      <p className="text-xs text-[#17281E]">{d.reason}</p>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button
                        onClick={() => updateDisputeStatus(d.id, 'resolved')}
                        className="px-3.5 py-2 rounded-lg bg-[#6EAA45] text-white text-xs font-semibold cursor-pointer"
                      >
                        Mark Resolved
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'notifications' && (
            <div className="bg-white rounded-2xl border border-[#174D32]/12 p-7 space-y-3">
              <h2 className="text-2xl font-bold text-[#174D32]">System Notifications</h2>
              {notifications.map((n) => (
                <div key={n.id} className="py-3 border-b border-[#174D32]/10 text-sm">
                  <div className="font-semibold text-[#17281E]">{n.title}</div>
                  <div className="text-xs text-[#526358]">{n.message}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
