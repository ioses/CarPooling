// Interfaces and types for the Carpooling application
// Following TypeScript best practices and the ERS data model

export type UserRole = 'passenger' | 'driver' | 'mixed' | 'sustainability' | 'admin';
export type LocationVisibility = 'exact' | 'approximate';
export type TripStatus = 'scheduled' | 'confirmed' | 'completed' | 'cancelled';
export type ReservationStatus = 'pending' | 'confirmed' | 'cancelled';
export type Language = 'es' | 'en';

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  language: Language;
  locationVisibility: LocationVisibility;
  sedeId?: string;
  avatarUrl?: string;
  createdAt: Date;
  gdprConsentDate?: Date;
}

export interface Sede {
  id: string;
  name: string;
  address: string;
  coordinates: Coordinates;
}

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Route {
  id: string;
  driverId: string;
  driver?: User;
  originAddress: string;
  originCoords: Coordinates;
  destinationAddress: string;
  destinationCoords: Coordinates;
  daysOfWeek: number[]; // 0=Sunday, 1=Monday, etc.
  departureTime: string; // HH:mm format
  availableSeats: number;
  distanceKm: number;
  durationMinutes: number;
  isActive: boolean;
  notes?: string;
  createdAt: Date;
}

export interface Trip {
  id: string;
  routeId: string;
  route?: Route;
  date: string; // YYYY-MM-DD format
  departureTime: string;
  status: TripStatus;
  seatsAvailable: number;
  isConfirmed: boolean;
  reservations?: Reservation[];
  createdAt: Date;
}

export interface Reservation {
  id: string;
  tripId: string;
  trip?: Trip;
  passengerId: string;
  passenger?: User;
  status: ReservationStatus;
  createdAt: Date;
  cancelledAt?: Date;
  cancelReason?: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'reservation' | 'cancellation' | 'confirmation' | 'route_change' | 'system';
  title: string;
  message: string;
  isRead: boolean;
  relatedTripId?: string;
  createdAt: Date;
}

export interface SustainabilityMetrics {
  totalTrips: number;
  totalKmShared: number;
  totalKmSaved: number;
  totalCO2Avoided: number; // in kg
  activeUsers: number;
  averageOccupancy: number;
}

export interface PersonalMetrics {
  tripsAsDriver: number;
  tripsAsPassenger: number;
  kmShared: number;
  kmSaved: number;
  co2Avoided: number;
}

export interface SearchFilters {
  origin?: string;
  destination?: string;
  date?: string;
  timeWindow?: number; // minutes +/-
  minSeats?: number;
}

export interface MatchResult {
  trip: Trip;
  route: Route;
  driver: User;
  score: number; // 0-100 matching score
  originDistance: number; // km from user's origin
  destinationDistance: number; // km from user's destination
}

// Sustainability parameters (configurable by admin)
export interface SustainabilityParams {
  co2PerKm: number; // kg CO2 per km (default: 0.12)
  baseOccupancy: number; // base vehicle occupancy (default: 1.2)
  calculationMethod: 'conservative' | 'full';
}

// Audit log entry
export interface AuditLog {
  id: string;
  userId: string;
  action: string;
  resource: string;
  resourceId?: string;
  details?: Record<string, unknown>;
  createdAt: Date;
}
