import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  AgreementRecord,
  AppUser,
  BuyerOffer,
  BuyerRequirement,
  CropListing,
  DisputeRecord,
  FarmExpense,
  FarmTask,
  OrderRecord,
  SoilReport,
  VideoCallRequest,
} from '../types';

function toDateStr(val: unknown): string {
  if (typeof val === 'string') return val.slice(0, 10);
  if (val && typeof val === 'object' && 'toDate' in val && typeof (val as { toDate: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate().toISOString().slice(0, 10);
  }
  return new Date().toISOString().slice(0, 10);
}

export const firestoreService = {
  // ---- Users ----
  async getUser(uid: string): Promise<AppUser | null> {
    try {
      const snap = await getDoc(doc(db, 'users', uid));
      if (!snap.exists()) return null;
      const d = snap.data();
      return {
        id: d.uid || snap.id,
        role: d.role,
        fullName: d.fullName || 'Smart Farmer User',
        phone: d.phone || '',
        maskedPhone: d.maskedPhone || 'Hidden',
        verified: Boolean(d.verified),
        status: d.status || 'pending',
        preferredLanguage: d.preferredLanguage || 'en',
        village: d.village,
        mandal: d.mandal,
        district: d.district,
        state: d.state,
        pinCode: d.pinCode,
        address: d.address,
        landOwnership: d.landOwnership,
        landAreaAcres: d.landAreaAcres,
        businessName: d.businessName,
        businessAddress: d.businessAddress,
        buyerType: d.buyerType,
        purchasePurpose: d.purchasePurpose,
        requiredQuantity: d.requiredQuantity,
        createdAt: toDateStr(d.createdAt),
      };
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, `users/${uid}`);
    }
  },

  async createUserProfile(
    uid: string,
    data: Omit<AppUser, 'id' | 'verified' | 'status' | 'createdAt'>
  ): Promise<void> {
    const safeRole = data.role === 'buyer' ? 'buyer' : 'farmer';
    const payload: Record<string, unknown> = {
      uid,
      role: safeRole,
      fullName: (data.fullName || 'Smart Farmer User').slice(0, 120),
      maskedPhone: (data.maskedPhone || 'Protected').slice(0, 32),
      verified: false,
      status: 'pending',
      preferredLanguage: data.preferredLanguage === 'te' ? 'te' : 'en',
      createdAt: serverTimestamp(),
    };
    if (data.phone) payload.phone = data.phone.slice(0, 20);
    if (data.village) payload.village = data.village.slice(0, 80);
    if (data.mandal) payload.mandal = data.mandal.slice(0, 80);
    if (data.district) payload.district = data.district.slice(0, 80);
    if (data.state) payload.state = data.state.slice(0, 80);
    if (data.pinCode) payload.pinCode = data.pinCode.slice(0, 10);
    if (data.address) payload.address = data.address.slice(0, 200);
    if (data.landOwnership) payload.landOwnership = data.landOwnership;
    if (typeof data.landAreaAcres === 'number') payload.landAreaAcres = data.landAreaAcres;
    if (data.businessName) payload.businessName = data.businessName.slice(0, 120);
    if (data.businessAddress) payload.businessAddress = data.businessAddress.slice(0, 200);
    if (data.buyerType) payload.buyerType = data.buyerType;
    if (data.purchasePurpose) payload.purchasePurpose = data.purchasePurpose.slice(0, 200);
    if (data.requiredQuantity) payload.requiredQuantity = data.requiredQuantity.slice(0, 80);

    try {
      await setDoc(doc(db, 'users', uid), payload);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
    }
  },

  async listAllUsersAdmin(): Promise<AppUser[]> {
    try {
      const snap = await getDocs(query(collection(db, 'users'), limit(50)));
      return snap.docs.map((s) => {
        const d = s.data();
        return {
          id: s.id,
          role: d.role,
          fullName: d.fullName || '',
          phone: d.phone || '',
          maskedPhone: d.maskedPhone || 'Hidden',
          verified: Boolean(d.verified),
          status: d.status || 'pending',
          preferredLanguage: d.preferredLanguage || 'en',
          district: d.district,
          state: d.state,
          businessName: d.businessName,
          createdAt: toDateStr(d.createdAt),
        };
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'users');
    }
  },

  async updateUserAdmin(uid: string, patch: { verified?: boolean; status?: AppUser['status'] }) {
    try {
      await updateDoc(doc(db, 'users', uid), { ...patch, updatedAt: serverTimestamp() });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
    }
  },

  // ---- Crop Listings (Public active query bounded to 50) ----
  async listPublicCropListings(): Promise<CropListing[]> {
    try {
      const q = query(collection(db, 'cropListings'), where('status', '==', 'active'), limit(50));
      const snap = await getDocs(q);
      return snap.docs.map((s) => {
        const d = s.data();
        return {
          id: s.id,
          farmerId: d.farmerId,
          farmerName: d.farmerName,
          cropName: d.cropName,
          variety: d.variety,
          quantityQuintals: d.quantityQuintals,
          askingPricePerQuintal: d.askingPricePerQuintal,
          marketReferencePrice: d.marketReferencePrice,
          referencePriceIsDemo: Boolean(d.referencePriceIsDemo),
          qualityGrade: d.qualityGrade,
          harvestDate: d.harvestDate,
          isUpcomingHarvest: Boolean(d.isUpcomingHarvest),
          villageArea: d.villageArea || '',
          district: d.district,
          state: d.state,
          imageUrl: d.imageUrl || '',
          description: d.description || '',
          status: d.status,
          createdAt: toDateStr(d.createdAt),
        };
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'cropListings');
    }
  },

  async createCropListing(
    uid: string,
    item: Omit<CropListing, 'id' | 'createdAt' | 'referencePriceIsDemo' | 'status'>
  ): Promise<string> {
    try {
      const safeImg =
        item.imageUrl && item.imageUrl.length <= 500 && !item.imageUrl.startsWith('data:')
          ? item.imageUrl
          : '/src/assets/images/fresh_harvest_tomatoes_1797611997212.jpg';

      const payload: Record<string, unknown> = {
        farmerId: uid,
        farmerName: item.farmerName.slice(0, 120),
        cropName: item.cropName.slice(0, 80),
        quantityQuintals: Math.max(1, Number(item.quantityQuintals) || 1),
        askingPricePerQuintal: Math.max(1, Number(item.askingPricePerQuintal) || 1),
        marketReferencePrice: Math.max(0, Number(item.marketReferencePrice) || 0),
        referencePriceIsDemo: true,
        qualityGrade: item.qualityGrade,
        harvestDate: item.harvestDate.slice(0, 20),
        isUpcomingHarvest: Boolean(item.isUpcomingHarvest),
        villageArea: (item.villageArea || '').slice(0, 100),
        district: item.district.slice(0, 80),
        state: item.state.slice(0, 80),
        imageUrl: safeImg,
        description: (item.description || '').slice(0, 600),
        status: 'active',
        createdAt: serverTimestamp(),
      };
      if (item.variety) payload.variety = item.variety.slice(0, 80);
      const ref = await addDoc(collection(db, 'cropListings'), payload);
      return ref.id;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'cropListings');
    }
  },

  async updateListingStatus(id: string, status: CropListing['status']) {
    try {
      await updateDoc(doc(db, 'cropListings', id), { status, updatedAt: serverTimestamp() });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `cropListings/${id}`);
    }
  },

  // ---- Buyer Offers ----
  async listOffersForUser(uid: string, role: 'farmer' | 'buyer'): Promise<BuyerOffer[]> {
    const field = role === 'farmer' ? 'farmerId' : 'buyerId';
    try {
      const q = query(collection(db, 'buyerOffers'), where(field, '==', uid), limit(50));
      const snap = await getDocs(q);
      return snap.docs.map((s) => {
        const d = s.data();
        return {
          id: s.id,
          listingId: d.listingId,
          cropName: d.cropName,
          farmerId: d.farmerId,
          farmerName: d.farmerName || '',
          buyerId: d.buyerId,
          buyerName: d.buyerName || '',
          buyerBusiness: d.buyerBusiness || '',
          quantityQuintals: d.quantityQuintals,
          offeredPricePerQuintal: d.offeredPricePerQuintal,
          farmerCounterPrice: d.farmerCounterPrice,
          deliveryLocation: d.deliveryLocation || '',
          notes: d.notes || '',
          status: d.status,
          createdAt: toDateStr(d.createdAt),
        };
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'buyerOffers');
    }
  },

  async createOffer(uid: string, offer: Omit<BuyerOffer, 'id' | 'createdAt' | 'status'>): Promise<string> {
    try {
      const payload: Record<string, unknown> = {
        listingId: offer.listingId.slice(0, 128),
        cropName: offer.cropName.slice(0, 80),
        farmerId: offer.farmerId.slice(0, 128),
        farmerName: offer.farmerName.slice(0, 120),
        buyerId: uid,
        buyerName: offer.buyerName.slice(0, 120),
        buyerBusiness: offer.buyerBusiness.slice(0, 120),
        quantityQuintals: Math.max(1, Number(offer.quantityQuintals) || 1),
        offeredPricePerQuintal: Math.max(1, Number(offer.offeredPricePerQuintal) || 1),
        deliveryLocation: (offer.deliveryLocation || '').slice(0, 160),
        notes: (offer.notes || '').slice(0, 400),
        status: 'pending',
        createdAt: serverTimestamp(),
      };
      const ref = await addDoc(collection(db, 'buyerOffers'), payload);
      return ref.id;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'buyerOffers');
    }
  },

  async updateOfferStatus(id: string, status: BuyerOffer['status'], counterPrice?: number) {
    try {
      const patch: Record<string, unknown> = { status, updatedAt: serverTimestamp() };
      if (typeof counterPrice === 'number' && counterPrice > 0) {
        patch.farmerCounterPrice = counterPrice;
      }
      await updateDoc(doc(db, 'buyerOffers', id), patch);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `buyerOffers/${id}`);
    }
  },

  // ---- Buyer Requirements ----
  async listOpenRequirements(): Promise<BuyerRequirement[]> {
    try {
      const q = query(collection(db, 'buyerRequirements'), where('status', '==', 'open'), limit(50));
      const snap = await getDocs(q);
      return snap.docs.map((s) => {
        const d = s.data();
        return {
          id: s.id,
          buyerId: d.buyerId,
          buyerName: d.buyerName,
          cropName: d.cropName,
          quantityQuintals: d.quantityQuintals,
          targetPricePerQuintal: d.targetPricePerQuintal,
          qualityGrade: d.qualityGrade || 'Grade A',
          deliveryDistrict: d.deliveryDistrict || '',
          neededBy: d.neededBy || '',
          purpose: d.purpose || '',
          status: d.status,
        };
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'buyerRequirements');
    }
  },

  async createRequirement(uid: string, req: Omit<BuyerRequirement, 'id' | 'status'>): Promise<string> {
    try {
      const ref = await addDoc(collection(db, 'buyerRequirements'), {
        buyerId: uid,
        buyerName: req.buyerName.slice(0, 120),
        cropName: req.cropName.slice(0, 80),
        quantityQuintals: Math.max(1, Number(req.quantityQuintals) || 1),
        targetPricePerQuintal: Math.max(1, Number(req.targetPricePerQuintal) || 1),
        qualityGrade: (req.qualityGrade || 'Grade A').slice(0, 40),
        deliveryDistrict: (req.deliveryDistrict || '').slice(0, 80),
        neededBy: (req.neededBy || '').slice(0, 20),
        purpose: (req.purpose || '').slice(0, 200),
        status: 'open',
        createdAt: serverTimestamp(),
      });
      return ref.id;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'buyerRequirements');
    }
  },

  // ---- Agreements ----
  async listAgreements(uid: string, role: 'farmer' | 'buyer'): Promise<AgreementRecord[]> {
    const field = role === 'farmer' ? 'farmerId' : 'buyerId';
    try {
      const q = query(collection(db, 'agreements'), where(field, '==', uid), limit(50));
      const snap = await getDocs(q);
      return snap.docs.map((s) => {
        const d = s.data();
        return {
          id: s.id,
          version: d.version || 1,
          listingId: d.listingId || '',
          farmerId: d.farmerId,
          farmerName: d.farmerName || '',
          buyerId: d.buyerId,
          buyerName: d.buyerName || '',
          cropName: d.cropName,
          quantityQuintals: d.quantityQuintals,
          qualityGrade: d.qualityGrade || 'Grade A',
          agreedPricePerQuintal: d.agreedPricePerQuintal,
          totalAmount: d.totalAmount,
          advanceAmount: d.advanceAmount || 0,
          deliveryDate: d.deliveryDate || '',
          deliveryLocation: d.deliveryLocation || '',
          cancellationConditions: d.cancellationConditions || '',
          refundTerms: d.refundTerms || '',
          disputeResolution: d.disputeResolution || '',
          farmerAccepted: Boolean(d.farmerAccepted),
          buyerAccepted: Boolean(d.buyerAccepted),
          advancePaymentStatus: d.advancePaymentStatus || 'integration_required',
          status: d.status,
          auditTrail: Array.isArray(d.auditTrail) ? d.auditTrail : [],
          createdAt: toDateStr(d.createdAt),
        };
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'agreements');
    }
  },

  async createAgreement(agr: Omit<AgreementRecord, 'id' | 'createdAt'>): Promise<string> {
    try {
      const ref = await addDoc(collection(db, 'agreements'), {
        version: agr.version,
        listingId: agr.listingId.slice(0, 128),
        farmerId: agr.farmerId.slice(0, 128),
        farmerName: agr.farmerName.slice(0, 120),
        buyerId: agr.buyerId.slice(0, 128),
        buyerName: agr.buyerName.slice(0, 140),
        cropName: agr.cropName.slice(0, 80),
        quantityQuintals: agr.quantityQuintals,
        qualityGrade: agr.qualityGrade.slice(0, 40),
        agreedPricePerQuintal: agr.agreedPricePerQuintal,
        totalAmount: agr.totalAmount,
        advanceAmount: agr.advanceAmount,
        deliveryDate: agr.deliveryDate.slice(0, 20),
        deliveryLocation: agr.deliveryLocation.slice(0, 160),
        cancellationConditions: agr.cancellationConditions.slice(0, 500),
        refundTerms: agr.refundTerms.slice(0, 500),
        disputeResolution: agr.disputeResolution.slice(0, 500),
        farmerAccepted: agr.farmerAccepted,
        buyerAccepted: agr.buyerAccepted,
        advancePaymentStatus: agr.advancePaymentStatus,
        status: agr.status,
        auditTrail: agr.auditTrail.slice(0, 30),
        createdAt: serverTimestamp(),
      });
      return ref.id;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'agreements');
    }
  },

  async acceptAgreement(
    id: string,
    role: 'farmer' | 'buyer',
    nextStatus: AgreementRecord['status'],
    auditTrail: AgreementRecord['auditTrail']
  ) {
    try {
      const patch: Record<string, unknown> = {
        status: nextStatus,
        auditTrail: auditTrail.slice(0, 30),
        updatedAt: serverTimestamp(),
      };
      if (role === 'farmer') patch.farmerAccepted = true;
      else patch.buyerAccepted = true;
      await updateDoc(doc(db, 'agreements', id), patch);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `agreements/${id}`);
    }
  },

  // ---- Orders ----
  async listOrders(uid: string, role: 'farmer' | 'buyer'): Promise<OrderRecord[]> {
    const field = role === 'farmer' ? 'farmerId' : 'buyerId';
    try {
      const q = query(collection(db, 'orders'), where(field, '==', uid), limit(50));
      const snap = await getDocs(q);
      return snap.docs.map((s) => {
        const d = s.data();
        return {
          id: s.id,
          agreementId: d.agreementId,
          cropName: d.cropName,
          farmerName: d.farmerName || '',
          buyerName: d.buyerName || '',
          quantityQuintals: d.quantityQuintals || 0,
          totalAmount: d.totalAmount,
          advancePaid: d.advancePaid || 0,
          remainingAmount: d.remainingAmount || 0,
          deliveryDate: d.deliveryDate || '',
          status: d.status,
          paymentNote: d.paymentNote || '',
        };
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'orders');
    }
  },

  // ---- Expenses ----
  async listExpenses(uid: string): Promise<FarmExpense[]> {
    try {
      const q = query(collection(db, 'expenses'), where('ownerId', '==', uid), limit(50));
      const snap = await getDocs(q);
      return snap.docs.map((s) => {
        const d = s.data();
        return {
          id: s.id,
          date: d.date,
          cropName: d.cropName,
          category: d.category,
          amount: d.amount,
          note: d.note || '',
        };
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'expenses');
    }
  },

  async createExpense(uid: string, exp: Omit<FarmExpense, 'id'>): Promise<string> {
    try {
      const ref = await addDoc(collection(db, 'expenses'), {
        ownerId: uid,
        date: exp.date.slice(0, 20),
        cropName: exp.cropName.slice(0, 80),
        category: exp.category,
        amount: Math.max(1, Number(exp.amount) || 1),
        note: (exp.note || '').slice(0, 250),
        createdAt: serverTimestamp(),
      });
      return ref.id;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'expenses');
    }
  },

  async deleteExpense(id: string) {
    try {
      await deleteDoc(doc(db, 'expenses', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `expenses/${id}`);
    }
  },

  // ---- Tasks ----
  async listTasks(uid: string): Promise<FarmTask[]> {
    try {
      const q = query(collection(db, 'farmingTasks'), where('ownerId', '==', uid), limit(50));
      const snap = await getDocs(q);
      return snap.docs.map((s) => {
        const d = s.data();
        return {
          id: s.id,
          title: d.title,
          cropName: d.cropName,
          stage: d.stage || 'Cultivation',
          dueDate: d.dueDate,
          priority: d.priority || 'normal',
          completed: Boolean(d.completed),
        };
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'farmingTasks');
    }
  },

  async createTask(uid: string, task: Omit<FarmTask, 'id' | 'completed'>): Promise<string> {
    try {
      const ref = await addDoc(collection(db, 'farmingTasks'), {
        ownerId: uid,
        title: task.title.slice(0, 180),
        cropName: task.cropName.slice(0, 80),
        stage: (task.stage || 'Cultivation').slice(0, 80),
        dueDate: task.dueDate.slice(0, 20),
        priority: task.priority,
        completed: false,
        createdAt: serverTimestamp(),
      });
      return ref.id;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'farmingTasks');
    }
  },

  async toggleTask(id: string, completed: boolean) {
    try {
      await updateDoc(doc(db, 'farmingTasks', id), { completed });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `farmingTasks/${id}`);
    }
  },

  // ---- Soil Reports ----
  async listSoilReports(uid: string): Promise<SoilReport[]> {
    try {
      const q = query(collection(db, 'soilReports'), where('ownerId', '==', uid), limit(50));
      const snap = await getDocs(q);
      return snap.docs.map((s) => {
        const d = s.data();
        return {
          id: s.id,
          date: d.date,
          plotName: d.plotName,
          soilType: d.soilType,
          ph: d.ph,
          nitrogen: d.nitrogen || 0,
          phosphorus: d.phosphorus || 0,
          potassium: d.potassium || 0,
          organicCarbon: d.organicCarbon || '',
          notes: d.notes || '',
        };
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'soilReports');
    }
  },

  async createSoilReport(uid: string, report: Omit<SoilReport, 'id'>): Promise<string> {
    try {
      const ref = await addDoc(collection(db, 'soilReports'), {
        ownerId: uid,
        date: report.date.slice(0, 20),
        plotName: report.plotName.slice(0, 120),
        soilType: report.soilType.slice(0, 80),
        ph: Math.min(14, Math.max(0, Number(report.ph) || 7)),
        nitrogen: Math.max(0, Number(report.nitrogen) || 0),
        phosphorus: Math.max(0, Number(report.phosphorus) || 0),
        potassium: Math.max(0, Number(report.potassium) || 0),
        organicCarbon: (report.organicCarbon || '').slice(0, 60),
        notes: (report.notes || '').slice(0, 400),
        createdAt: serverTimestamp(),
      });
      return ref.id;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'soilReports');
    }
  },

  // ---- Video Calls ----
  async createVideoCall(call: Omit<VideoCallRequest, 'id' | 'status'>): Promise<string> {
    try {
      const ref = await addDoc(collection(db, 'videoCalls'), {
        farmerId: call.farmerId.slice(0, 128),
        farmerName: call.farmerName.slice(0, 120),
        buyerId: call.buyerId.slice(0, 128),
        buyerName: call.buyerName.slice(0, 120),
        cropName: call.cropName.slice(0, 120),
        scheduledTime: call.scheduledTime.slice(0, 60),
        purpose: (call.purpose || '').slice(0, 250),
        status: 'requested',
        createdAt: serverTimestamp(),
      });
      return ref.id;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'videoCalls');
    }
  },

  async updateDisputeAdmin(id: string, status: DisputeRecord['status']) {
    try {
      await updateDoc(doc(db, 'disputes', id), { status, updatedAt: serverTimestamp() });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `disputes/${id}`);
    }
  },
};
