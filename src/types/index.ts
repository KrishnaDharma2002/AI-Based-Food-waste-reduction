export type UserRole = 'ADMIN' | 'DONOR' | 'NGO';

export type AccountStatus = 'Approved' | 'Pending' | 'Rejected';

export type FoodCategory =
  | 'Rice'
  | 'Meals'
  | 'Vegetables'
  | 'Fruits'
  | 'Snacks'
  | 'Others';

export type QuantityUnit = 'kg' | 'meals';

export type FoodListingStatus = 'Available' | 'Requested' | 'Completed';

export type RequestStatus = 'Pending' | 'Approved' | 'Rejected' | 'Completed';

export type AppPage =
  | 'home'
  | 'login'
  | 'register'
  | 'admin-dashboard'
  | 'admin-users'
  | 'donor-dashboard'
  | 'add-food'
  | 'ngo-dashboard'
  | 'requests'
  | 'prediction'
  | 'reports';

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  organizationName: string;
  address: string;
  password: string;
  role: UserRole;
  status: AccountStatus;
  createdAt: string;
}

export interface FoodListing {
  id: string;
  foodName: string;
  category: FoodCategory;
  quantity: number;
  unit: QuantityUnit;
  preparedAt: string;
  expiresAt: string;
  pickupLocation: string;
  description: string;
  donorId: string;
  donorName: string;
  organizationName: string;
  status: FoodListingStatus;
  createdAt: string;
}

export interface DonationRequest {
  id: string;
  foodId: string;
  foodName: string;
  category: FoodCategory;
  donorId: string;
  donorOrg: string;
  pickupLocation: string;
  ngoId: string;
  ngoName: string;
  ngoOrg: string;
  ngoPhone: string;
  requestedQuantity: number;
  unit: QuantityUnit;
  pickupNote: string;
  status: RequestStatus;
  requestedAt: string;
  updatedAt: string;
}

export interface ActivityLog {
  id: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  target: string;
  timestamp: string;
}

export interface DemandPredictionInput {
  previousDayDemand: number;
  customerCount: number;
  dayOfWeek:
    | 'Monday'
    | 'Tuesday'
    | 'Wednesday'
    | 'Thursday'
    | 'Friday'
    | 'Saturday'
    | 'Sunday';
  dayType: 'Normal Day' | 'Holiday';
  previousConsumption: number;
}

export interface DemandPredictionResult {
  estimatedDemand: number;
  estimatedSurplus: number;
  suggestedPreparation: number;
  utilizationRate: number;
  wasteReductionPotential: number;
  dayMultiplier: number;
  holidayFactor: number;
  weeklyProjection: Array<{
    day: string;
    projectedDemand: number;
    suggestedPrep: number;
    projectedSurplus: number;
  }>;
  recommendation: string;
}

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  organization: string;
  message: string;
  submittedAt: string;
}
