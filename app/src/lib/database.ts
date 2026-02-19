// Database service for Supabase operations
// Centralized data access layer

import { supabase } from './supabase';
import type { User, Route, Trip, Reservation, Notification, Sede, SustainabilityParams } from '@/types';

// =============================================
// USER OPERATIONS
// =============================================

export const userService = {
    async getProfile(userId: string): Promise<User | null> {
        const { data, error } = await supabase
            .from('users')
            .select('*, sede:sedes(*)')
            .eq('id', userId)
            .single();

        if (error) {
            // Ignore "Row not found" error when using single()
            if (error.code === 'PGRST116') {
                return null;
            }

            console.error('Error fetching user profile:', error.message || error);
            return null;
        }

        return mapDbUserToUser(data);
    },

    async createProfile(user: Partial<User>) {
        const { data, error } = await supabase
            .from('users')
            .insert({
                id: user.id,
                email: user.email,
                full_name: user.fullName,
                role: user.role || 'passenger',
                language: user.language || 'es',
                location_visibility: user.locationVisibility || 'approximate',
                sede_id: user.sedeId,
                gdpr_consent_date: new Date().toISOString(),
            })
            .select()
            .single();

        if (error) throw error;
        return mapDbUserToUser(data);
    },

    async updateProfile(userId: string, updates: Partial<User>) {
        console.log('database.ts: updateProfile/start', { userId, updates });
        const { data, error } = await supabase
            .from('users')
            .update({
                full_name: updates.fullName,
                role: updates.role,
                language: updates.language,
                location_visibility: updates.locationVisibility,
                sede_id: updates.sedeId || null, // Ensure empty string becomes null for UUID column
                updated_at: new Date().toISOString(),
            })
            .eq('id', userId)
            .select()
            .single();

        console.log('database.ts: updateProfile/end', { found: !!data, error });
        if (error) throw error;
        return mapDbUserToUser(data);
    },
};

// =============================================
// ROUTE OPERATIONS
// =============================================

export const routeService = {
    async getMyRoutes(driverId: string): Promise<Route[]> {
        console.log('database.ts: getMyRoutes/start', driverId);
        const { data, error } = await supabase
            .from('routes')
            .select('*')
            .eq('driver_id', driverId)
            .order('created_at', { ascending: false });

        console.log('database.ts: getMyRoutes/end', { count: data?.length, error });

        if (error) throw error;
        return (data || []).map(mapDbRouteToRoute);
    },

    async getRoute(routeId: string): Promise<Route | null> {
        console.log('database.ts: getRoute/start', routeId);
        const { data, error } = await supabase
            .from('routes')
            .select('*, driver:users(*)')
            .eq('id', routeId)
            .single();

        console.log('database.ts: getRoute/end', { found: !!data, error });

        if (error) {
            console.error('Error fetching route:', error);
            return null;
        }
        return mapDbRouteToRoute(data);
    },

    async createRoute(route: Partial<Route>) {
        console.log('database.ts: Starting createRoute', route);
        const { data, error } = await supabase
            .from('routes')
            .insert({
                driver_id: route.driverId,
                origin_address: route.originAddress,
                origin_lat: route.originCoords?.lat,
                origin_lng: route.originCoords?.lng,
                destination_address: route.destinationAddress,
                destination_lat: route.destinationCoords?.lat,
                destination_lng: route.destinationCoords?.lng,
                days_of_week: route.daysOfWeek,
                departure_time: route.departureTime,
                available_seats: route.availableSeats,
                distance_km: route.distanceKm,
                duration_minutes: route.durationMinutes,
                notes: route.notes,
            })
            .select()
            .single();

        console.log('database.ts: createRoute result', { data, error });

        if (error) throw error;
        return mapDbRouteToRoute(data);
    },

    async updateRoute(routeId: string, updates: Partial<Route>) {
        const { data, error } = await supabase
            .from('routes')
            .update({
                origin_address: updates.originAddress,
                destination_address: updates.destinationAddress,
                days_of_week: updates.daysOfWeek,
                departure_time: updates.departureTime,
                available_seats: updates.availableSeats,
                notes: updates.notes,
                is_active: updates.isActive,
                updated_at: new Date().toISOString(),
            })
            .eq('id', routeId)
            .select()
            .single();

        if (error) throw error;
        return mapDbRouteToRoute(data);
    },

    async deleteRoute(routeId: string) {
        const { error } = await supabase
            .from('routes')
            .delete()
            .eq('id', routeId);

        if (error) throw error;
    },

    async searchRoutes(filters: { origin?: string; destination?: string; date?: string }): Promise<Route[]> {
        let query = supabase
            .from('routes')
            .select('*, driver:users(*)')
            .eq('is_active', true);

        if (filters.destination) {
            query = query.ilike('destination_address', `%${filters.destination}%`);
        }

        if (filters.origin) {
            query = query.ilike('origin_address', `%${filters.origin}%`);
        }

        const { data, error } = await query;
        if (error) throw error;

        // Filter by day of week if date is provided
        let routes = (data || []).map(mapDbRouteToRoute);

        if (filters.date) {
            const dayOfWeek = new Date(filters.date).getDay(); // 0 = Sunday, 1 = Monday...
            routes = routes.filter(r => r.daysOfWeek.includes(dayOfWeek));
        }

        return routes;
    },
};

// =============================================
// TRIP OPERATIONS
// =============================================

export const tripService = {
    async getTripsForRoute(routeId: string): Promise<Trip[]> {
        const { data, error } = await supabase
            .from('trips')
            .select('*, reservations(*)')
            .eq('route_id', routeId)
            .gte('date', new Date().toISOString().split('T')[0])
            .order('date', { ascending: true });

        if (error) throw error;
        return (data || []).map(mapDbTripToTrip);
    },

    async getDriverTrips(driverId: string): Promise<Trip[]> {
        // We need to find trips where the route belongs to the driver
        // Using !inner join to filter by route's driver_id
        const { data, error } = await supabase
            .from('trips')
            .select('*, route:routes!inner(*), reservations(*)')
            .eq('route.driver_id', driverId)
            .gte('date', new Date().toISOString().split('T')[0])
            .order('date', { ascending: true });

        if (error) throw error;
        return (data || []).map(mapDbTripToTrip);
    },

    async searchTrips(filters: { date?: string; destination?: string }): Promise<Trip[]> {
        let query = supabase
            .from('trips')
            .select(`
        *,
        route:routes(*, driver:users(*)),
        reservations(*)
      `)
            .gte('date', filters.date || new Date().toISOString().split('T')[0])
            .gt('seats_available', 0)
            .eq('status', 'scheduled');

        const { data, error } = await query.order('date', { ascending: true }).limit(20);
        if (error) throw error;
        return (data || []).map(mapDbTripToTrip);
    },

    async confirmTrip(tripId: string) {
        const { error } = await supabase
            .from('trips')
            .update({
                is_confirmed: true,
                status: 'confirmed'
            })
            .eq('id', tripId);

        if (error) throw error;
    },

    async cancelTrip(tripId: string) {
        const { error } = await supabase
            .from('trips')
            .update({ status: 'cancelled' })
            .eq('id', tripId);

        if (error) throw error;
    },
};

// =============================================
// RESERVATION OPERATIONS
// =============================================

export const reservationService = {
    async getMyReservations(passengerId: string): Promise<Reservation[]> {
        const { data, error } = await supabase
            .from('reservations')
            .select(`
        *,
        trip:trips(*, route:routes(*))
      `)
            .eq('passenger_id', passengerId)
            .order('created_at', { ascending: false });

        if (error) throw error;
        return (data || []).map(mapDbReservationToReservation);
    },

    async reserveRoute(routeId: string, date: string, passengerId: string) {
        // 1. Check if trip exists
        let { data: trip } = await supabase
            .from('trips')
            .select('*')
            .eq('route_id', routeId)
            .eq('date', date)
            .single();

        if (!trip) {
            // Get route details
            const { data: route } = await supabase
                .from('routes')
                .select('*')
                .eq('id', routeId)
                .single();

            if (!route) throw new Error('Route not found');

            // Create new trip
            const { data: newTrip, error: createError } = await supabase
                .from('trips')
                .insert({
                    route_id: routeId,
                    date: date,
                    departure_time: route.departure_time,
                    seats_available: route.available_seats,
                    status: 'scheduled',
                    is_confirmed: false
                })
                .select()
                .single();

            if (createError) throw createError;
            trip = newTrip;
        }

        // 2. Create reservation on the trip
        return this.createReservation(trip.id, passengerId);
    },

    async createReservation(tripId: string, passengerId: string) {
        // Start a transaction-like operation
        const { data: trip, error: tripError } = await supabase
            .from('trips')
            .select('seats_available')
            .eq('id', tripId)
            .single();

        if (tripError) throw tripError;
        if (trip.seats_available <= 0) throw new Error('No seats available');

        // Create reservation
        const { data, error } = await supabase
            .from('reservations')
            .insert({
                trip_id: tripId,
                passenger_id: passengerId,
                status: 'confirmed',
            })
            .select()
            .single();

        if (error) throw error;

        // Update seats available
        await supabase
            .from('trips')
            .update({ seats_available: trip.seats_available - 1 })
            .eq('id', tripId);

        return mapDbReservationToReservation(data);
    },

    async cancelReservation(reservationId: string, reason?: string) {
        const { data: reservation, error: fetchError } = await supabase
            .from('reservations')
            .select('trip_id')
            .eq('id', reservationId)
            .single();

        if (fetchError) throw fetchError;

        const { error } = await supabase
            .from('reservations')
            .update({
                status: 'cancelled',
                cancel_reason: reason,
                cancelled_at: new Date().toISOString(),
            })
            .eq('id', reservationId);

        if (error) throw error;

        // Restore seat
        await supabase.rpc('increment_seats', { trip_id: reservation.trip_id });
    },
};

// =============================================
// NOTIFICATION OPERATIONS
// =============================================

export const notificationService = {
    async getNotifications(userId: string): Promise<Notification[]> {
        const { data, error } = await supabase
            .from('notifications')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: false })
            .limit(50);

        if (error) throw error;
        return (data || []).map(mapDbNotificationToNotification);
    },

    async markAsRead(notificationId: string) {
        const { error } = await supabase
            .from('notifications')
            .update({ is_read: true })
            .eq('id', notificationId);

        if (error) throw error;
    },

    async markAllAsRead(userId: string) {
        const { error } = await supabase
            .from('notifications')
            .update({ is_read: true })
            .eq('user_id', userId)
            .eq('is_read', false);

        if (error) throw error;
    },
};

// =============================================
// SEDE OPERATIONS
// =============================================

export const sedeService = {
    async getAll(): Promise<Sede[]> {
        const { data, error } = await supabase
            .from('sedes')
            .select('*')
            .order('name');

        if (error) throw error;
        return (data || []).map(s => ({
            id: s.id,
            name: s.name,
            address: s.address,
            coordinates: { lat: s.lat, lng: s.lng },
        }));
    },
};

// =============================================
// METRICS OPERATIONS
// =============================================

export const metricsService = {
    async getPersonalMetrics(userId: string, fromDate?: string): Promise<{
        tripsAsDriver: number;
        tripsAsPassenger: number;
        kmShared: number;
        kmSaved: number;
        co2Avoided: number;
    }> {
        const today = new Date().toISOString().split('T')[0];

        // 1. Get trips as driver (completed/past)
        let driverQuery = supabase
            .from('trips')
            .select('*, route:routes!inner(*)')
            .eq('route.driver_id', userId)
            .lt('date', today);
        // .eq('status', 'confirmed'); // Assuming simplified state for now

        if (fromDate) {
            driverQuery = driverQuery.gte('date', fromDate);
        }

        const { data: driverTrips } = await driverQuery;

        // 2. Get trips as passenger (completed/past)
        // Note: For reservations, we ideally check trip date.
        // It's harder to filter related table 'trip.date' dynamically without INNER JOIN on trip.
        // For now, fetch generic set and filter in JS if fromDate is set.
        const { data: passengerReservations } = await supabase
            .from('reservations')
            .select('*, trip:trips!inner(*, route:routes(*))')
            .eq('passenger_id', userId)
            .eq('status', 'confirmed')
            .lt('trip.date', today);
        // .gte('trip.date', fromDate) -- Supported if !inner is used on trip.

        // Re-filter passenger reservations in JS for fromDate just in case
        // (Supabase JS might support deep filtering but safe bet here)


        let tripsAsDriver = 0;
        let kmShared = 0;

        if (driverTrips) {
            tripsAsDriver = driverTrips.length;
            kmShared = driverTrips.reduce((acc, trip) => acc + (trip.route?.distance_km || 0), 0);
        }

        let tripsAsPassenger = 0;
        let kmSaved = 0;

        if (passengerReservations) {
            let pastReservations = passengerReservations.filter(r => r.trip && r.trip.date < today);

            if (fromDate) {
                pastReservations = pastReservations.filter(r => r.trip.date >= fromDate);
            }

            tripsAsPassenger = pastReservations.length;
            kmSaved = pastReservations.reduce((acc, r) => acc + (r.trip?.route?.distance_km || 0), 0);
        }

        const co2Avoided = kmSaved * 0.12; // 0.12 kg CO2 per km

        return {
            tripsAsDriver,
            tripsAsPassenger,
            kmShared, // As driver
            kmSaved, // As passenger
            co2Avoided
        };
    },

    async getGlobalMetrics(period: 'month' | 'quarter' | 'year' = 'month'): Promise<{
        activeUsers: number;
        totalTrips: number;
        totalKmSaved: number;
        totalCO2Avoided: number;
    }> {
        const now = new Date();
        let fromDate;

        if (period === 'month') {
            now.setMonth(now.getMonth() - 1);
        } else if (period === 'quarter') {
            now.setMonth(now.getMonth() - 3);
        } else {
            now.setFullYear(now.getFullYear() - 1);
        }
        fromDate = now.toISOString().split('T')[0];

        // 1. Total confirmed reservations (trips taken by passengers)
        const { data: reservations } = await supabase
            .from('reservations')
            .select('*, trip:trips!inner(*, route:routes(*))')
            .eq('status', 'confirmed')
            .gte('trip.date', fromDate);

        let totalKmSaved = 0;
        let totalTrips = 0;

        if (reservations) {
            totalTrips = reservations.length;
            totalKmSaved = reservations.reduce((acc, r) => acc + (r.trip?.route?.distance_km || 0), 0);
        }

        const totalCO2Avoided = totalKmSaved * 0.12;

        // 2. Active users (approximate count of users with reservations or trips)
        // Ideally we query count of unique users, simplified here
        const { count: userCount } = await supabase.from('users').select('*', { count: 'exact', head: true });


        return {
            activeUsers: userCount || 0,
            totalTrips,
            totalKmSaved,
            totalCO2Avoided
        };
    },
};

// =============================================
// MAPPERS (DB → App types)
// =============================================

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapDbUserToUser(data: any): User {
    return {
        id: data.id,
        email: data.email,
        fullName: data.full_name,
        role: data.role,
        language: data.language,
        locationVisibility: data.location_visibility,
        sedeId: data.sede_id,
        avatarUrl: data.avatar_url,
        createdAt: new Date(data.created_at),
        gdprConsentDate: data.gdpr_consent_date ? new Date(data.gdpr_consent_date) : undefined,
    };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapDbRouteToRoute(data: any): Route {
    return {
        id: data.id,
        driverId: data.driver_id,
        driver: data.driver ? mapDbUserToUser(data.driver) : undefined,
        originAddress: data.origin_address,
        originCoords: { lat: data.origin_lat, lng: data.origin_lng },
        destinationAddress: data.destination_address,
        destinationCoords: { lat: data.destination_lat, lng: data.destination_lng },
        daysOfWeek: data.days_of_week,
        departureTime: data.departure_time,
        availableSeats: data.available_seats,
        distanceKm: data.distance_km,
        durationMinutes: data.duration_minutes,
        isActive: data.is_active,
        notes: data.notes,
        createdAt: new Date(data.created_at),
    };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapDbTripToTrip(data: any): Trip {
    return {
        id: data.id,
        routeId: data.route_id,
        route: data.route ? mapDbRouteToRoute(data.route) : undefined,
        date: data.date,
        departureTime: data.departure_time,
        status: data.status,
        seatsAvailable: data.seats_available,
        isConfirmed: data.is_confirmed,
        reservations: data.reservations?.map(mapDbReservationToReservation),
        createdAt: new Date(data.created_at),
    };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapDbReservationToReservation(data: any): Reservation {
    return {
        id: data.id,
        tripId: data.trip_id,
        trip: data.trip ? mapDbTripToTrip(data.trip) : undefined,
        passengerId: data.passenger_id,
        passenger: data.passenger ? mapDbUserToUser(data.passenger) : undefined,
        status: data.status,
        createdAt: new Date(data.created_at),
        cancelledAt: data.cancelled_at ? new Date(data.cancelled_at) : undefined,
        cancelReason: data.cancel_reason,
    };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapDbNotificationToNotification(data: any): Notification {
    return {
        id: data.id,
        userId: data.user_id,
        type: data.type,
        title: data.title,
        message: data.message,
        isRead: data.is_read,
        relatedTripId: data.related_trip_id,
        createdAt: new Date(data.created_at),
    };
}
