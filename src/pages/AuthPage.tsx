import React, { useEffect, useState } from 'react';
import { ShieldCheck, Info, Loader2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AppLanguage, UserRole } from '../types';

export const AuthPage: React.FC<{ mode: 'login' | 'register' }> = ({ mode }) => {
  const {
    setPage,
    authPresetRole,
    setAuthPresetRole,
    firebaseUser,
    needsOnboarding,
    signInWithGoogle,
    completeGoogleOnboarding,
    loginAsRole,
    registerUser,
  } = useApp();

  const [role, setRole] = useState<UserRole>(authPresetRole);
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [googleBusy, setGoogleBusy] = useState(false);

  // Farmer fields
  const [fullName, setFullName] = useState(firebaseUser?.displayName || '');
  const [address, setAddress] = useState('');
  const [village, setVillage] = useState('');
  const [mandal, setMandal] = useState('');
  const [district, setDistrict] = useState('');
  const [stateName, setStateName] = useState('Telangana');
  const [pinCode, setPinCode] = useState('');
  const [landOwnership, setLandOwnership] = useState<'owned' | 'leased' | 'mixed'>('owned');
  const [landAreaAcres, setLandAreaAcres] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState<AppLanguage>('te');

  // Buyer fields
  const [businessName, setBusinessName] = useState('');
  const [businessAddress, setBusinessAddress] = useState('');
  const [buyerType, setBuyerType] = useState<'wholesaler' | 'retailer' | 'processor' | 'exporter' | 'fpo'>('wholesaler');
  const [purchasePurpose, setPurchasePurpose] = useState('');
  const [preferredCrops, setPreferredCrops] = useState('');
  const [requiredQuantity, setRequiredQuantity] = useState('');

  useEffect(() => {
    if (firebaseUser?.displayName && !fullName) {
      setFullName(firebaseUser.displayName);
    }
  }, [firebaseUser, fullName]);

  const handleRoleChange = (next: UserRole) => {
    setRole(next);
    setAuthPresetRole(next);
    setError('');
  };

  const handleGoogleLogin = async () => {
    setError('');
    setGoogleBusy(true);
    const res = await signInWithGoogle(role);
    setGoogleBusy(false);
    if (!res.ok && res.error) setError(res.error);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!fullName.trim()) {
      setError('Full name is required.');
      return;
    }
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    const basePayload =
      role === 'farmer'
        ? {
            role: 'farmer' as const,
            fullName,
            phone: cleanPhone,
            preferredLanguage,
            address,
            village,
            mandal,
            district,
            state: stateName,
            pinCode,
            landOwnership,
            landAreaAcres: Number(landAreaAcres) || 1,
          }
        : {
            role: 'buyer' as const,
            fullName,
            phone: cleanPhone,
            preferredLanguage,
            businessName,
            businessAddress,
            buyerType,
            purchasePurpose,
            preferredCrops: preferredCrops
              .split(',')
              .map((c) => c.trim())
              .filter(Boolean),
            requiredQuantity,
          };

    if (role === 'farmer' && (!village.trim() || !district.trim() || !/^\d{6}$/.test(pinCode.trim()))) {
      setError('Please enter village, district, and a valid 6-digit PIN code.');
      return;
    }
    if (role === 'buyer' && (!businessName.trim() || !businessAddress.trim())) {
      setError('Business name and business address are required.');
      return;
    }

    if (firebaseUser) {
      setGoogleBusy(true);
      const res = await completeGoogleOnboarding(basePayload);
      setGoogleBusy(false);
      if (!res.ok) setError(res.error || 'Could not save profile.');
    } else {
      const res = registerUser(basePayload);
      if (!res.ok) setError(res.error || 'Registration failed.');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
      <div className="bg-white rounded-2xl border border-[#174D32]/12 overflow-hidden">
        <div className="bg-[#174D32] text-white px-7 py-6 space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold">
            {needsOnboarding
              ? 'Complete Your Smart Farmer Profile'
              : mode === 'login'
              ? 'Sign In to Smart Farmer'
              : 'Create Your Account'}
          </h1>
          <p className="text-sm text-white/80">
            Live Firebase Authentication & Cloud Firestore connected.
          </p>
        </div>

        <div className="p-7 space-y-6">
          <div className="bg-[#EEF5E7] border border-[#6EAA45]/35 rounded-xl p-4 text-xs text-[#174D32] flex items-start gap-2.5">
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <strong>Live Firebase Auth Active:</strong> Sign in securely with{' '}
              <strong>Google Sign-In</strong> to persist your crops, soil reports, expenses,
              listings, offers, and agreements directly in Cloud Firestore. To also enable SMS{' '}
              <strong>Phone OTP</strong>, open Firebase Console → Authentication → Sign-in method →
              enable <strong>Phone</strong>.
            </div>
          </div>

          {/* Role selector */}
          <div className="flex items-center gap-1 p-1 bg-[#F5F4EC] rounded-xl">
            {(mode === 'login' && !needsOnboarding
              ? (['farmer', 'buyer', 'admin'] as UserRole[])
              : (['farmer', 'buyer'] as UserRole[])
            ).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => handleRoleChange(r)}
                className={`flex-1 py-2.5 text-sm font-semibold rounded-lg capitalize cursor-pointer transition-colors ${
                  role === r
                    ? 'bg-[#174D32] text-white'
                    : 'text-[#526358] hover:text-[#174D32]'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          {error && (
            <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Google Sign-In primary button when not already signed in */}
          {!firebaseUser && (
            <div className="space-y-3">
              <button
                type="button"
                disabled={googleBusy}
                onClick={() => void handleGoogleLogin()}
                className="w-full py-3.5 rounded-lg bg-[#174D32] text-white font-semibold text-sm hover:bg-[#103824] disabled:opacity-50 inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {googleBusy && <Loader2 className="w-4 h-4 animate-spin" />}
                Continue with Google ({role.charAt(0).toUpperCase() + role.slice(1)})
              </button>
              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-[#174D32]/12" />
                <span className="shrink mx-3 text-xs text-[#526358]">
                  or {mode === 'login' ? 'explore Demo Preview' : 'preview registration locally'}
                </span>
                <div className="flex-grow border-t border-[#174D32]/12" />
              </div>
            </div>
          )}

          {mode === 'login' && !needsOnboarding ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#17281E] mb-1">
                  Mobile Number (Optional for Demo Preview)
                </label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g., 9848012345"
                  className="w-full px-4 py-3 rounded-lg border border-[#174D32]/20 bg-[#F5F4EC]/40 focus:bg-white text-sm"
                />
              </div>
              <button
                type="button"
                onClick={() => loginAsRole(role, phone)}
                className="w-full py-3 rounded-lg border border-[#174D32]/25 text-[#174D32] font-semibold text-sm hover:bg-[#F5F4EC] cursor-pointer"
              >
                Open {role.charAt(0).toUpperCase() + role.slice(1)} Dashboard (Demo Preview)
              </button>
              <div className="text-center text-xs text-[#526358]">
                New to Smart Farmer?{' '}
                <button
                  type="button"
                  onClick={() => setPage('register')}
                  className="font-semibold text-[#174D32] hover:underline cursor-pointer"
                >
                  Register here
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={(e) => void handleRegister(e)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Full Name *</label>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Mobile Number (Unique) *</label>
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit mobile"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm"
                  />
                </div>
              </div>

              {role === 'farmer' ? (
                <>
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Home / Farm Address (Kept Private)
                    </label>
                    <input
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Village *</label>
                      <input
                        required
                        value={village}
                        onChange={(e) => setVillage(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Mandal</label>
                      <input
                        value={mandal}
                        onChange={(e) => setMandal(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">District *</label>
                      <input
                        required
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">State</label>
                      <select
                        value={stateName}
                        onChange={(e) => setStateName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm bg-white"
                      >
                        <option>Telangana</option>
                        <option>Andhra Pradesh</option>
                        <option>Karnataka</option>
                        <option>Tamil Nadu</option>
                        <option>Maharashtra</option>
                        <option>Madhya Pradesh</option>
                        <option>Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">PIN Code *</label>
                      <input
                        required
                        value={pinCode}
                        onChange={(e) => setPinCode(e.target.value)}
                        placeholder="6 digits"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Language</label>
                      <select
                        value={preferredLanguage}
                        onChange={(e) => setPreferredLanguage(e.target.value as AppLanguage)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm bg-white"
                      >
                        <option value="te">తెలుగు (Telugu)</option>
                        <option value="en">English</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Land Ownership</label>
                      <select
                        value={landOwnership}
                        onChange={(e) =>
                          setLandOwnership(e.target.value as 'owned' | 'leased' | 'mixed')
                        }
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm bg-white"
                      >
                        <option value="owned">Owned</option>
                        <option value="leased">Leased</option>
                        <option value="mixed">Owned & Leased</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Land Area (Acres)</label>
                      <input
                        type="number"
                        min="0.1"
                        step="0.1"
                        value={landAreaAcres}
                        onChange={(e) => setLandAreaAcres(e.target.value)}
                        placeholder="e.g., 4.5"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm"
                      />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Business Name *</label>
                      <input
                        required
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Buyer Type</label>
                      <select
                        value={buyerType}
                        onChange={(e) =>
                          setBuyerType(
                            e.target.value as
                              | 'wholesaler'
                              | 'retailer'
                              | 'processor'
                              | 'exporter'
                              | 'fpo'
                          )
                        }
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm bg-white"
                      >
                        <option value="wholesaler">Wholesaler</option>
                        <option value="retailer">Retailer</option>
                        <option value="processor">Food Processor</option>
                        <option value="exporter">Exporter</option>
                        <option value="fpo">FPO / Cooperative</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Business Address *</label>
                    <input
                      required
                      value={businessAddress}
                      onChange={(e) => setBusinessAddress(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Preferred Crops</label>
                      <input
                        value={preferredCrops}
                        onChange={(e) => setPreferredCrops(e.target.value)}
                        placeholder="Tomato, Paddy, Chili"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Required Quantity</label>
                      <input
                        value={requiredQuantity}
                        onChange={(e) => setRequiredQuantity(e.target.value)}
                        placeholder="50 quintals / month"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Purchase Purpose</label>
                    <input
                      value={purchasePurpose}
                      onChange={(e) => setPurchasePurpose(e.target.value)}
                      placeholder="Direct retail supply"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#174D32]/20 text-sm"
                    />
                  </div>
                </>
              )}

              <div className="flex items-start gap-2 text-xs text-[#526358]">
                <ShieldCheck className="w-4 h-4 text-[#6EAA45] shrink-0 mt-0.5" />
                <span>Private phone numbers and exact home addresses are protected by Firestore rules.</span>
              </div>

              <button
                type="submit"
                disabled={googleBusy}
                className="w-full py-3.5 rounded-lg bg-[#174D32] text-white font-semibold text-sm hover:bg-[#103824] disabled:opacity-50 inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {googleBusy && <Loader2 className="w-4 h-4 animate-spin" />}
                {firebaseUser
                  ? 'Save Profile to Cloud Firestore'
                  : `Register ${role === 'farmer' ? 'Farmer' : 'Buyer'} (Preview)`}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
