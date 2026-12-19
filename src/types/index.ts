export type UserRole = 'farmer' | 'buyer' | 'admin';
export type AppLanguage = 'en' | 'te';
export type VoiceLanguage = 'en' | 'te' | 'hi' | 'ta' | 'kn';

export type AppPage =
  | 'home'
  | 'about'
  | 'farming-guide'
  | 'marketplace'
  | 'contact'
  | 'login'
  | 'register'
  | 'farmer-dashboard'
  | 'buyer-dashboard'
  | 'admin-dashboard';

export interface AppUser {
  id: string;
  role: UserRole;
  fullName: string;
  phone: string;
  maskedPhone: string;
  verified: boolean;
  status: 'active' | 'pending' | 'suspended';
  preferredLanguage: AppLanguage;
  createdAt: string;
  // Farmer fields
  address?: string;
  village?: string;
  mandal?: string;
  district?: string;
  state?: string;
  pinCode?: string;
  landOwnership?: 'owned' | 'leased' | 'mixed';
  landAreaAcres?: number;
  // Buyer fields
  businessName?: string;
  businessAddress?: string;
  buyerType?: 'wholesaler' | 'retailer' | 'processor' | 'exporter' | 'fpo';
  purchasePurpose?: string;
  preferredCrops?: string[];
  requiredQuantity?: string;
}

export interface CropListing {
  id: string;
  farmerId: string;
  farmerName: string;
  cropName: string;
  variety?: string;
  quantityQuintals: number;
  askingPricePerQuintal: number;
  marketReferencePrice?: number;
  referencePriceIsDemo: boolean;
  qualityGrade: 'Grade A' | 'Grade B' | 'Organic Certified' | 'Standard';
  harvestDate: string;
  isUpcomingHarvest: boolean;
  villageArea: string;
  district: string;
  state: string;
  imageUrl: string;
  description: string;
  status: 'active' | 'reserved' | 'sold' | 'hidden';
  createdAt: string;
}

export interface BuyerOffer {
  id: string;
  listingId: string;
  cropName: string;
  farmerId: string;
  farmerName: string;
  buyerId: string;
  buyerName: string;
  buyerBusiness: string;
  quantityQuintals: number;
  offeredPricePerQuintal: number;
  farmerCounterPrice?: number;
  deliveryLocation: string;
  notes: string;
  status: 'pending' | 'negotiating' | 'accepted' | 'rejected';
  createdAt: string;
}

export interface BuyerRequirement {
  id: string;
  buyerId: string;
  buyerName: string;
  cropName: string;
  quantityQuintals: number;
  targetPricePerQuintal: number;
  qualityGrade: string;
  deliveryDistrict: string;
  neededBy: string;
  purpose: string;
  status: 'open' | 'matched' | 'closed';
}

export interface AgreementRecord {
  id: string;
  version: number;
  listingId: string;
  farmerId: string;
  farmerName: string;
  buyerId: string;
  buyerName: string;
  cropName: string;
  quantityQuintals: number;
  qualityGrade: string;
  agreedPricePerQuintal: number;
  totalAmount: number;
  advanceAmount: number;
  deliveryDate: string;
  deliveryLocation: string;
  cancellationConditions: string;
  refundTerms: string;
  disputeResolution: string;
  farmerAccepted: boolean;
  buyerAccepted: boolean;
  advancePaymentStatus: 'pending' | 'integration_required' | 'paid_verified';
  status: 'draft' | 'awaiting_acceptance' | 'accepted' | 'confirmed' | 'completed' | 'cancelled';
  auditTrail: { timestamp: string; actor: string; action: string }[];
  createdAt: string;
}

export interface OrderRecord {
  id: string;
  agreementId: string;
  cropName: string;
  farmerName: string;
  buyerName: string;
  quantityQuintals: number;
  totalAmount: number;
  advancePaid: number;
  remainingAmount: number;
  deliveryDate: string;
  status: 'booking_pending' | 'in_preparation' | 'in_transit' | 'delivered' | 'cancelled';
  paymentNote: string;
}

export interface VideoCallRequest {
  id: string;
  farmerId: string;
  farmerName: string;
  buyerId: string;
  buyerName: string;
  cropName: string;
  scheduledTime: string;
  purpose: string;
  status: 'requested' | 'accepted' | 'rejected' | 'ended';
}

export interface FarmExpense {
  id: string;
  date: string;
  cropName: string;
  category: 'Seeds' | 'Fertilizer' | 'Irrigation' | 'Labor' | 'Machinery' | 'Transport' | 'Packaging';
  amount: number;
  note: string;
}

export interface FarmTask {
  id: string;
  title: string;
  cropName: string;
  stage: string;
  dueDate: string;
  priority: 'high' | 'normal';
  completed: boolean;
}

export interface SoilReport {
  id: string;
  date: string;
  plotName: string;
  soilType: string;
  ph: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  organicCarbon: string;
  notes: string;
}

export interface DisputeRecord {
  id: string;
  agreementId: string;
  raisedBy: string;
  againstParty: string;
  reason: string;
  status: 'open' | 'under_review' | 'resolved';
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  role: UserRole | 'all';
  read: boolean;
  createdAt: string;
}

export interface WeatherForecast {
  location: string;
  source: string;
  current: {
    temperature: number;
    humidity: number;
    precipitation: number;
    windSpeed: number;
    weatherCode: number;
  };
  daily: {
    date: string;
    maxTemp: number;
    minTemp: number;
    rainProbability: number;
    rainMm: number;
    weatherCode: number;
  }[];
  advisory: string;
  fetchedAt: string;
}
