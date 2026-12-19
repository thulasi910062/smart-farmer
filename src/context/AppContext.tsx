import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User as FirebaseUser } from 'firebase/auth';
import {
  AgreementRecord,
  AppLanguage,
  AppPage,
  AppUser,
  BuyerOffer,
  BuyerRequirement,
  CropListing,
  DisputeRecord,
  FarmExpense,
  FarmTask,
  NotificationItem,
  OrderRecord,
  SoilReport,
  UserRole,
  VideoCallRequest,
} from '../types';
import {
  DEMO_USERS,
  INITIAL_AGREEMENTS,
  INITIAL_CALLS,
  INITIAL_DISPUTES,
  INITIAL_EXPENSES,
  INITIAL_LISTINGS,
  INITIAL_NOTIFICATIONS,
  INITIAL_OFFERS,
  INITIAL_ORDERS,
  INITIAL_REQUIREMENTS,
  INITIAL_SOIL_REPORTS,
  INITIAL_TASKS,
} from '../data/sampleData';
import { auth, googleProvider, testFirestoreConnection } from '../lib/firebase';
import { firestoreService } from '../services/firestoreService';

const ADMIN_EMAIL = 'thulasi910062@gmail.com';

interface AppState {
  page: AppPage;
  setPage: (p: AppPage) => void;
  language: AppLanguage;
  setLanguage: (l: AppLanguage) => void;
  currentUser: AppUser | null;
  firebaseUser: FirebaseUser | null;
  authReady: boolean;
  needsOnboarding: boolean;
  isLiveDb: boolean;
  authPresetRole: UserRole;
  setAuthPresetRole: (r: UserRole) => void;
  signInWithGoogle: (preferredRole?: UserRole) => Promise<{ ok: boolean; error?: string }>;
  completeGoogleOnboarding: (
    user: Omit<AppUser, 'id' | 'maskedPhone' | 'verified' | 'status' | 'createdAt'>
  ) => Promise<{ ok: boolean; error?: string }>;
  loginAsRole: (role: UserRole, phone?: string) => void;
  registerUser: (
    user: Omit<AppUser, 'id' | 'maskedPhone' | 'verified' | 'status' | 'createdAt'>
  ) => { ok: boolean; error?: string };
  logout: () => void;
  users: AppUser[];
  toggleUserVerification: (userId: string) => void;
  toggleUserStatus: (userId: string) => void;
  listings: CropListing[];
  addListing: (
    listing: Omit<CropListing, 'id' | 'createdAt' | 'referencePriceIsDemo' | 'status'>
  ) => void;
  updateListingStatus: (id: string, status: CropListing['status']) => void;
  offers: BuyerOffer[];
  submitOffer: (offer: Omit<BuyerOffer, 'id' | 'createdAt' | 'status'>) => void;
  respondToOffer: (id: string, status: BuyerOffer['status'], counterPrice?: number) => void;
  requirements: BuyerRequirement[];
  addRequirement: (req: Omit<BuyerRequirement, 'id' | 'status'>) => void;
  agreements: AgreementRecord[];
  createAgreementFromOffer: (offer: BuyerOffer) => AgreementRecord;
  acceptAgreement: (agreementId: string, role: 'farmer' | 'buyer') => void;
  orders: OrderRecord[];
  calls: VideoCallRequest[];
  requestVideoCall: (call: Omit<VideoCallRequest, 'id' | 'status'>) => void;
  updateCallStatus: (id: string, status: VideoCallRequest['status']) => void;
  expenses: FarmExpense[];
  addExpense: (exp: Omit<FarmExpense, 'id'>) => void;
  deleteExpense: (id: string) => void;
  tasks: FarmTask[];
  addTask: (task: Omit<FarmTask, 'id' | 'completed'>) => void;
  toggleTask: (id: string) => void;
  soilReports: SoilReport[];
  addSoilReport: (report: Omit<SoilReport, 'id'>) => void;
  disputes: DisputeRecord[];
  updateDisputeStatus: (id: string, status: DisputeRecord['status']) => void;
  notifications: NotificationItem[];
  markAllNotificationsRead: () => void;
  selectedAgreement: AgreementRecord | null;
  setSelectedAgreement: (a: AgreementRecord | null) => void;
  voiceOpen: boolean;
  setVoiceOpen: (open: boolean) => void;
  toast: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppState | null>(null);

function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 4) return 'Protected';
  return `+91 ••••• •${digits.slice(-4)}`;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [page, setPageState] = useState<AppPage>('home');
  const [language, setLanguage] = useState<AppLanguage>('en');
  const [authPresetRole, setAuthPresetRole] = useState<UserRole>('farmer');
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);

  const [users, setUsers] = useState<AppUser[]>(DEMO_USERS);
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [listings, setListings] = useState<CropListing[]>(INITIAL_LISTINGS);
  const [offers, setOffers] = useState<BuyerOffer[]>(INITIAL_OFFERS);
  const [requirements, setRequirements] = useState<BuyerRequirement[]>(INITIAL_REQUIREMENTS);
  const [agreements, setAgreements] = useState<AgreementRecord[]>(INITIAL_AGREEMENTS);
  const [orders, setOrders] = useState<OrderRecord[]>(INITIAL_ORDERS);
  const [calls, setCalls] = useState<VideoCallRequest[]>(INITIAL_CALLS);
  const [expenses, setExpenses] = useState<FarmExpense[]>(INITIAL_EXPENSES);
  const [tasks, setTasks] = useState<FarmTask[]>(INITIAL_TASKS);
  const [soilReports, setSoilReports] = useState<SoilReport[]>(INITIAL_SOIL_REPORTS);
  const [disputes, setDisputes] = useState<DisputeRecord[]>(INITIAL_DISPUTES);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [selectedAgreement, setSelectedAgreement] = useState<AgreementRecord | null>(null);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const isLiveDb = Boolean(firebaseUser && currentUser && currentUser.id === firebaseUser.uid);

  const setPage = (p: AppPage) => {
    setPageState(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showToast = (msg: string) => setToast(msg);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  // Boot connectivity check + Auth readiness gate
  useEffect(() => {
    void testFirestoreConnection();

    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      setAuthReady(true);

      if (!fbUser) {
        setNeedsOnboarding(false);
        return;
      }

      try {
        const existingProfile = await firestoreService.getUser(fbUser.uid);
        const isBootstrappedAdmin =
          fbUser.email === ADMIN_EMAIL && fbUser.emailVerified;

        if (existingProfile) {
          const activeUser: AppUser = isBootstrappedAdmin && authPresetRole === 'admin'
            ? { ...existingProfile, role: 'admin', verified: true, status: 'active' }
            : existingProfile;
          setCurrentUser(activeUser);
          setNeedsOnboarding(false);
          await hydrateLiveData(fbUser.uid, activeUser.role);
        } else if (isBootstrappedAdmin && authPresetRole === 'admin') {
          setCurrentUser({
            id: fbUser.uid,
            role: 'admin',
            fullName: fbUser.displayName || 'Smart Farmer Admin',
            phone: '',
            maskedPhone: 'Verified Admin',
            verified: true,
            status: 'active',
            preferredLanguage: language,
            createdAt: new Date().toISOString().slice(0, 10),
          });
          setNeedsOnboarding(false);
          await hydrateLiveData(fbUser.uid, 'admin');
        } else {
          setNeedsOnboarding(true);
        }
      } catch (err) {
        console.error('Auth profile load error:', err);
      }
    });

    // Load public active crop listings once on boot
    void (async () => {
      try {
        const publicListings = await firestoreService.listPublicCropListings();
        if (publicListings.length > 0) {
          setListings(publicListings);
        }
      } catch {
        // Keep demo listings if database is empty or permission check happens before index
      }
    })();

    return () => unsub();
  }, []);

  const hydrateLiveData = async (uid: string, role: UserRole) => {
    try {
      const publicListings = await firestoreService.listPublicCropListings();
      if (publicListings.length > 0) setListings(publicListings);

      if (role === 'farmer') {
        const [liveExp, liveTasks, liveSoil, liveOffers, liveAgr, liveOrders] = await Promise.all([
          firestoreService.listExpenses(uid),
          firestoreService.listTasks(uid),
          firestoreService.listSoilReports(uid),
          firestoreService.listOffersForUser(uid, 'farmer'),
          firestoreService.listAgreements(uid, 'farmer'),
          firestoreService.listOrders(uid, 'farmer'),
        ]);
        setExpenses(liveExp);
        setTasks(liveTasks);
        setSoilReports(liveSoil);
        setOffers(liveOffers);
        setAgreements(liveAgr);
        setOrders(liveOrders);
      } else if (role === 'buyer') {
        const [liveReq, liveOffers, liveAgr, liveOrders] = await Promise.all([
          firestoreService.listOpenRequirements(),
          firestoreService.listOffersForUser(uid, 'buyer'),
          firestoreService.listAgreements(uid, 'buyer'),
          firestoreService.listOrders(uid, 'buyer'),
        ]);
        setRequirements(liveReq);
        setOffers(liveOffers);
        setAgreements(liveAgr);
        setOrders(liveOrders);
      } else if (role === 'admin') {
        const allUsers = await firestoreService.listAllUsersAdmin();
        if (allUsers.length > 0) setUsers(allUsers);
      }
    } catch (err) {
      console.error('Firestore hydrate error:', err);
    }
  };

  const signInWithGoogle = async (preferredRole?: UserRole) => {
    if (preferredRole) setAuthPresetRole(preferredRole);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const fbUser = result.user;
      const roleToUse = preferredRole || authPresetRole;

      const existingProfile = await firestoreService.getUser(fbUser.uid);
      const isBootstrappedAdmin = fbUser.email === ADMIN_EMAIL && fbUser.emailVerified;

      if (roleToUse === 'admin' && isBootstrappedAdmin) {
        const adminUser: AppUser = {
          id: fbUser.uid,
          role: 'admin',
          fullName: fbUser.displayName || 'Smart Farmer Admin',
          phone: '',
          maskedPhone: 'Verified Admin',
          verified: true,
          status: 'active',
          preferredLanguage: language,
          createdAt: new Date().toISOString().slice(0, 10),
        };
        setCurrentUser(adminUser);
        setNeedsOnboarding(false);
        await hydrateLiveData(fbUser.uid, 'admin');
        setPage('admin-dashboard');
        showToast('Signed in to live Admin Console.');
        return { ok: true };
      }

      if (existingProfile) {
        setCurrentUser(existingProfile);
        setNeedsOnboarding(false);
        await hydrateLiveData(fbUser.uid, existingProfile.role);
        setPage(
          existingProfile.role === 'buyer'
            ? 'buyer-dashboard'
            : existingProfile.role === 'admin'
            ? 'admin-dashboard'
            : 'farmer-dashboard'
        );
        showToast(`Welcome back, ${existingProfile.fullName}! Connected to Cloud Firestore.`);
        return { ok: true };
      }

      setNeedsOnboarding(true);
      setPage('register');
      showToast('Google account verified. Complete your profile below to save to Firestore.');
      return { ok: true };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google sign-in failed.';
      return { ok: false, error: msg };
    }
  };

  const completeGoogleOnboarding = async (
    data: Omit<AppUser, 'id' | 'maskedPhone' | 'verified' | 'status' | 'createdAt'>
  ) => {
    if (!firebaseUser) {
      return { ok: false, error: 'Please sign in with Google first.' };
    }
    const cleanPhone = data.phone.replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      return { ok: false, error: 'Please enter a valid 10-digit Indian mobile number.' };
    }
    try {
      const profilePayload = {
        ...data,
        phone: cleanPhone,
        maskedPhone: maskPhone(cleanPhone),
      };
      await firestoreService.createUserProfile(firebaseUser.uid, profilePayload);
      const saved: AppUser = {
        ...profilePayload,
        id: firebaseUser.uid,
        verified: false,
        status: 'pending',
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setCurrentUser(saved);
      setNeedsOnboarding(false);
      await hydrateLiveData(firebaseUser.uid, saved.role);
      setPage(saved.role === 'buyer' ? 'buyer-dashboard' : 'farmer-dashboard');
      showToast('Profile saved to Cloud Firestore!');
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Unable to save profile to Firestore.',
      };
    }
  };

  const loginAsRole = (role: UserRole, phone?: string) => {
    const cleanPhone = phone?.replace(/\D/g, '');
    const matched =
      (cleanPhone && users.find((u) => u.phone === cleanPhone && u.role === role)) ||
      users.find((u) => u.role === role);
    if (matched) {
      setCurrentUser(matched);
      setPage(
        role === 'farmer'
          ? 'farmer-dashboard'
          : role === 'buyer'
          ? 'buyer-dashboard'
          : 'admin-dashboard'
      );
      showToast(`Signed in as ${matched.fullName} (Demo Preview)`);
    }
  };

  const registerUser = (
    data: Omit<AppUser, 'id' | 'maskedPhone' | 'verified' | 'status' | 'createdAt'>
  ) => {
    const cleanPhone = data.phone.replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      return { ok: false, error: 'Please enter a valid 10-digit Indian mobile number.' };
    }
    if (users.some((u) => u.phone === cleanPhone)) {
      return {
        ok: false,
        error: 'This mobile number is already registered. One mobile number belongs to only one account.',
      };
    }
    const newUser: AppUser = {
      ...data,
      id: `${data.role}-${Date.now()}`,
      phone: cleanPhone,
      maskedPhone: maskPhone(cleanPhone),
      verified: false,
      status: 'pending',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setUsers((prev) => [newUser, ...prev]);
    setCurrentUser(newUser);
    setPage(data.role === 'farmer' ? 'farmer-dashboard' : 'buyer-dashboard');
    showToast('Preview account created locally. Use Google Sign-In for Cloud Firestore sync.');
    return { ok: true };
  };

  const logout = () => {
    if (firebaseUser) {
      void signOut(auth);
    }
    setCurrentUser(null);
    setNeedsOnboarding(false);
    setPage('home');
    showToast('Logged out safely.');
  };

  const toggleUserVerification = (userId: string) => {
    const target = users.find((u) => u.id === userId);
    const nextVerified = !target?.verified;
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId ? { ...u, verified: nextVerified, status: nextVerified ? 'active' : 'pending' } : u
      )
    );
    if (isLiveDb && currentUser?.role === 'admin') {
      void firestoreService.updateUserAdmin(userId, {
        verified: nextVerified,
        status: nextVerified ? 'active' : 'pending',
      });
    }
    showToast('Verification status updated.');
  };

  const toggleUserStatus = (userId: string) => {
    const target = users.find((u) => u.id === userId);
    const nextStatus = target?.status === 'suspended' ? 'active' : 'suspended';
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, status: nextStatus } : u)));
    if (isLiveDb && currentUser?.role === 'admin') {
      void firestoreService.updateUserAdmin(userId, { status: nextStatus });
    }
    showToast('User account status updated.');
  };

  const addListing = (
    listing: Omit<CropListing, 'id' | 'createdAt' | 'referencePriceIsDemo' | 'status'>
  ) => {
    const tempId = `list-${Date.now()}`;
    const newItem: CropListing = {
      ...listing,
      id: tempId,
      referencePriceIsDemo: true,
      status: 'active',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setListings((prev) => [newItem, ...prev]);

    if (isLiveDb && firebaseUser) {
      void firestoreService.createCropListing(firebaseUser.uid, listing).then((realId) => {
        setListings((prev) => prev.map((l) => (l.id === tempId ? { ...l, id: realId } : l)));
        showToast(`Saved ${newItem.cropName} listing to Cloud Firestore.`);
      });
    } else {
      showToast(`Listed ${newItem.cropName} (preview session).`);
    }
  };

  const updateListingStatus = (id: string, status: CropListing['status']) => {
    setListings((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
    if (isLiveDb && !id.startsWith('list-')) {
      void firestoreService.updateListingStatus(id, status);
    }
    showToast('Listing status updated.');
  };

  const submitOffer = (offer: Omit<BuyerOffer, 'id' | 'createdAt' | 'status'>) => {
    const tempId = `off-${Date.now()}`;
    const newOffer: BuyerOffer = {
      ...offer,
      id: tempId,
      status: 'pending',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setOffers((prev) => [newOffer, ...prev]);
    if (isLiveDb && firebaseUser) {
      void firestoreService.createOffer(firebaseUser.uid, offer).then((realId) => {
        setOffers((prev) => prev.map((o) => (o.id === tempId ? { ...o, id: realId } : o)));
        showToast('Purchase offer saved to Cloud Firestore.');
      });
    } else {
      showToast('Purchase offer sent (preview session).');
    }
  };

  const respondToOffer = (id: string, status: BuyerOffer['status'], counterPrice?: number) => {
    setOffers((prev) =>
      prev.map((o) =>
        o.id === id ? { ...o, status, farmerCounterPrice: counterPrice ?? o.farmerCounterPrice } : o
      )
    );
    if (isLiveDb && !id.startsWith('off-')) {
      void firestoreService.updateOfferStatus(id, status, counterPrice);
    }
    showToast('Offer updated.');
  };

  const addRequirement = (req: Omit<BuyerRequirement, 'id' | 'status'>) => {
    const tempId = `req-${Date.now()}`;
    setRequirements((prev) => [{ ...req, id: tempId, status: 'open' }, ...prev]);
    if (isLiveDb && firebaseUser) {
      void firestoreService.createRequirement(firebaseUser.uid, req).then((realId) => {
        setRequirements((prev) => prev.map((r) => (r.id === tempId ? { ...r, id: realId } : r)));
        showToast('Purchase requirement saved to Cloud Firestore.');
      });
    } else {
      showToast('Purchase requirement published (preview).');
    }
  };

  const createAgreementFromOffer = (offer: BuyerOffer): AgreementRecord => {
    const agreedPrice = offer.farmerCounterPrice || offer.offeredPricePerQuintal;
    const total = agreedPrice * offer.quantityQuintals;
    const advance = Math.round(total * 0.2);
    const today = new Date().toISOString().slice(0, 10);
    const tempAgr: AgreementRecord = {
      id: `AGR-2026-${String(Math.floor(1000 + Math.random() * 9000))}`,
      version: 1,
      listingId: offer.listingId,
      farmerId: offer.farmerId,
      farmerName: offer.farmerName,
      buyerId: offer.buyerId,
      buyerName: `${offer.buyerName} (${offer.buyerBusiness})`,
      cropName: offer.cropName,
      quantityQuintals: offer.quantityQuintals,
      qualityGrade: 'Grade A',
      agreedPricePerQuintal: agreedPrice,
      totalAmount: total,
      advanceAmount: advance,
      deliveryDate: new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10),
      deliveryLocation: offer.deliveryLocation || 'Agreed pickup point',
      cancellationConditions:
        'Cancellation prior to loading requires notice in-app. Verified advance refunds follow inspection status.',
      refundTerms:
        'Full refund if farmer cannot supply agreed grade/quantity. Partial deduction only after mutual agreement.',
      disputeResolution:
        'First reviewed through Smart Farmer Admin mediation before any external resolution steps.',
      farmerAccepted: currentUser?.role === 'farmer',
      buyerAccepted: currentUser?.role === 'buyer',
      advancePaymentStatus: 'integration_required',
      status: 'awaiting_acceptance',
      auditTrail: [
        {
          timestamp: new Date().toLocaleString('en-IN'),
          actor: currentUser?.fullName || 'Platform User',
          action: 'Generated Agreement v1 from accepted offer',
        },
      ],
      createdAt: today,
    };
    setAgreements((prev) => [tempAgr, ...prev]);
    if (isLiveDb) {
      const { id: _ignore, createdAt: _ignoreDate, ...payload } = tempAgr;
      void firestoreService.createAgreement(payload).then((realId) => {
        setAgreements((prev) => prev.map((a) => (a.id === tempAgr.id ? { ...a, id: realId } : a)));
      });
    }
    setSelectedAgreement(tempAgr);
    showToast(`Agreement ${tempAgr.id} created.`);
    return tempAgr;
  };

  const acceptAgreement = (agreementId: string, role: 'farmer' | 'buyer') => {
    setAgreements((prev) =>
      prev.map((a) => {
        if (a.id !== agreementId) return a;
        const farmerAccepted = role === 'farmer' ? true : a.farmerAccepted;
        const buyerAccepted = role === 'buyer' ? true : a.buyerAccepted;
        const status: AgreementRecord['status'] =
          farmerAccepted && buyerAccepted ? 'accepted' : 'awaiting_acceptance';
        const auditTrail = [
          ...a.auditTrail,
          {
            timestamp: new Date().toLocaleString('en-IN'),
            actor: currentUser?.fullName || role,
            action: `Explicitly accepted Agreement v${a.version}`,
          },
        ];
        const updated = { ...a, farmerAccepted, buyerAccepted, status, auditTrail };
        if (isLiveDb && !agreementId.startsWith('AGR-')) {
          void firestoreService.acceptAgreement(agreementId, role, status, auditTrail);
        }
        if (selectedAgreement?.id === agreementId) setSelectedAgreement(updated);
        return updated;
      })
    );
    showToast('Agreement acceptance recorded.');
  };

  const requestVideoCall = (call: Omit<VideoCallRequest, 'id' | 'status'>) => {
    setCalls((prev) => [{ ...call, id: `call-${Date.now()}`, status: 'requested' }, ...prev]);
    if (isLiveDb) {
      void firestoreService.createVideoCall(call);
    }
    showToast('Video inspection call requested.');
  };

  const updateCallStatus = (id: string, status: VideoCallRequest['status']) => {
    setCalls((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
    showToast(`Call marked as ${status}.`);
  };

  const addExpense = (exp: Omit<FarmExpense, 'id'>) => {
    const tempId = `exp-${Date.now()}`;
    setExpenses((prev) => [{ ...exp, id: tempId }, ...prev]);
    if (isLiveDb && firebaseUser) {
      void firestoreService.createExpense(firebaseUser.uid, exp).then((realId) => {
        setExpenses((prev) => prev.map((e) => (e.id === tempId ? { ...e, id: realId } : e)));
        showToast('Expense saved to Cloud Firestore.');
      });
    } else {
      showToast('Expense saved locally.');
    }
  };

  const deleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    if (isLiveDb && !id.startsWith('exp-')) {
      void firestoreService.deleteExpense(id);
    }
    showToast('Expense removed.');
  };

  const addTask = (task: Omit<FarmTask, 'id' | 'completed'>) => {
    const tempId = `task-${Date.now()}`;
    setTasks((prev) => [{ ...task, id: tempId, completed: false }, ...prev]);
    if (isLiveDb && firebaseUser) {
      void firestoreService.createTask(firebaseUser.uid, task).then((realId) => {
        setTasks((prev) => prev.map((t) => (t.id === tempId ? { ...t, id: realId } : t)));
        showToast('Reminder saved to Cloud Firestore.');
      });
    } else {
      showToast('Farming reminder added.');
    }
  };

  const toggleTask = (id: string) => {
    const found = tasks.find((t) => t.id === id);
    const nextCompleted = !found?.completed;
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, completed: nextCompleted } : t)));
    if (isLiveDb && !id.startsWith('task-')) {
      void firestoreService.toggleTask(id, nextCompleted);
    }
  };

  const addSoilReport = (report: Omit<SoilReport, 'id'>) => {
    const tempId = `soil-${Date.now()}`;
    setSoilReports((prev) => [{ ...report, id: tempId }, ...prev]);
    if (isLiveDb && firebaseUser) {
      void firestoreService.createSoilReport(firebaseUser.uid, report).then((realId) => {
        setSoilReports((prev) => prev.map((r) => (r.id === tempId ? { ...r, id: realId } : r)));
        showToast('Soil report saved to Cloud Firestore.');
      });
    } else {
      showToast('Soil report saved.');
    }
  };

  const updateDisputeStatus = (id: string, status: DisputeRecord['status']) => {
    setDisputes((prev) => prev.map((d) => (d.id === id ? { ...d, status } : d)));
    if (isLiveDb && currentUser?.role === 'admin' && !id.startsWith('DSP-')) {
      void firestoreService.updateDisputeAdmin(id, status);
    }
    showToast('Dispute status updated.');
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return (
    <AppContext.Provider
      value={{
        page,
        setPage,
        language,
        setLanguage,
        currentUser,
        firebaseUser,
        authReady,
        needsOnboarding,
        isLiveDb,
        authPresetRole,
        setAuthPresetRole,
        signInWithGoogle,
        completeGoogleOnboarding,
        loginAsRole,
        registerUser,
        logout,
        users,
        toggleUserVerification,
        toggleUserStatus,
        listings,
        addListing,
        updateListingStatus,
        offers,
        submitOffer,
        respondToOffer,
        requirements,
        addRequirement,
        agreements,
        createAgreementFromOffer,
        acceptAgreement,
        orders,
        calls,
        requestVideoCall,
        updateCallStatus,
        expenses,
        addExpense,
        deleteExpense,
        tasks,
        addTask,
        toggleTask,
        soilReports,
        addSoilReport,
        disputes,
        updateDisputeStatus,
        notifications,
        markAllNotificationsRead,
        selectedAgreement,
        setSelectedAgreement,
        voiceOpen,
        setVoiceOpen,
        toast,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
