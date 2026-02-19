'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { Card, Button, Badge } from '@/components/ui';
import { tripService, reservationService } from '@/lib/database';
import { Trip, Reservation } from '@/types';

// Icons
const CalendarIcon = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
);

const ClockIcon = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const UserIcon = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
);

const CheckIcon = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
);

const XIcon = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
);

const CarIcon = () => (
    <svg className="w-16 h-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 7h8m-8 5h8M12 3c4.97 0 9 4.03 9 9s-4.03 9-9 9-9-4.03-9-9 4.03-9 9-9z" />
    </svg>
);

type TabType = 'upcoming' | 'past';
type RoleFilter = 'all' | 'driver' | 'passenger';

interface DisplayTrip {
    id: string; // trip id
    reservationId?: string; // only if passenger
    date: string;
    departureTime: string;
    status: string; // trip status
    reservationStatus?: string; // reservation status
    role: 'driver' | 'passenger';
    origin: string;
    destination: string;
    driverName?: string;
    seatsAvailable?: number;
    totalSeats?: number;
    isConfirmed: boolean;
}

export default function TripsPage() {
    const { t, user, isLoading: authLoading } = useApp();
    const [activeTab, setActiveTab] = useState<TabType>('upcoming');
    const [roleFilter, setRoleFilter] = useState<RoleFilter>('all');
    const [loading, setLoading] = useState(true);
    const [displayItems, setDisplayItems] = useState<DisplayTrip[]>([]);

    useEffect(() => {
        if (authLoading) return;

        if (!user) {
            setLoading(false);
            return;
        }

        const fetchData = async () => {
            setLoading(true);
            try {
                const [driverTrips, reservations] = await Promise.all([
                    tripService.getDriverTrips(user.id),
                    reservationService.getMyReservations(user.id)
                ]);

                // Map Driver Trips
                const driverItems: DisplayTrip[] = driverTrips.map(trip => ({
                    id: trip.id,
                    date: trip.date,
                    departureTime: trip.departureTime || trip.route?.departureTime || '',
                    status: trip.status,
                    role: 'driver',
                    origin: trip.route?.originAddress || '',
                    destination: trip.route?.destinationAddress || '',
                    seatsAvailable: trip.seatsAvailable,
                    totalSeats: trip.route?.availableSeats,
                    isConfirmed: trip.isConfirmed
                }));

                // Map Reservations
                const passengerItems: DisplayTrip[] = reservations.map(res => {
                    const trip = res.trip;
                    const route = trip?.route;
                    return {
                        id: trip?.id || '',
                        reservationId: res.id,
                        date: trip?.date || '',
                        departureTime: trip?.departureTime || route?.departureTime || '',
                        status: trip?.status || '',
                        reservationStatus: res.status,
                        role: 'passenger',
                        origin: route?.originAddress || '',
                        destination: route?.destinationAddress || '',
                        driverName: route?.driver?.fullName, // Assuming driver is expanded in route? Check query.
                        isConfirmed: trip?.isConfirmed || false
                    };
                });

                // Combine and sort
                const combined = [...driverItems, ...passengerItems].sort((a, b) =>
                    new Date(a.date + 'T' + a.departureTime).getTime() - new Date(b.date + 'T' + b.departureTime).getTime()
                );

                setDisplayItems(combined);
            } catch (error) {
                console.error('Error fetching trips:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [user?.id, authLoading]);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Filter logic
    const filteredItems = displayItems.filter(item => {
        const itemDate = new Date(item.date);

        // Tab filter
        const isUpcoming = itemDate >= today;
        if (activeTab === 'upcoming' && !isUpcoming) return false;
        if (activeTab === 'past' && isUpcoming) return false;

        // Role filter
        if (roleFilter !== 'all' && item.role !== roleFilter) return false;

        return true;
    });


    const handleConfirm = async (tripId: string) => {
        try {
            await tripService.confirmTrip(tripId);
            // Refresh logic would ideally go here, simplified for demo
            alert(t.trips.tripConfirmed);
            window.location.reload();
        } catch (error) {
            console.error(error);
        }
    };

    const handleCancel = async (item: DisplayTrip) => {
        if (!confirm(user?.language === 'es' ? '¿Cancelar?' : 'Cancel?')) return;

        try {
            if (item.role === 'passenger' && item.reservationId) {
                await reservationService.cancelReservation(item.reservationId);
            } else {
                await tripService.cancelTrip(item.id);
            }
            alert(t.trips.tripCancelled);
            window.location.reload();
        } catch (error) {
            console.error(error);
            alert('Error: ' + error);
        }
    };

    if (loading) {
        return <div className="p-8 text-center">Loading trips...</div>;
    }

    return (
        <div className="space-y-6 animate-fade-in max-w-5xl mx-auto">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-[var(--foreground)]">{t.trips.title}</h1>
                    <p className="text-[var(--color-gray-500)]">
                        {user?.language === 'es'
                            ? 'Gestiona tus viajes programados'
                            : 'Manage your scheduled trips'
                        }
                    </p>
                </div>

                {/* Tab selector */}
                <div className="flex items-center gap-2 bg-[var(--color-gray-100)] p-1 rounded-lg">
                    <button
                        onClick={() => setActiveTab('upcoming')}
                        className={`
              px-4 py-2 rounded-md text-sm font-medium transition-all
              ${activeTab === 'upcoming'
                                ? 'bg-white text-[var(--foreground)] shadow-sm'
                                : 'text-[var(--color-gray-500)] hover:text-[var(--foreground)]'
                            }
            `}
                    >
                        {t.trips.upcoming}
                    </button>
                    <button
                        onClick={() => setActiveTab('past')}
                        className={`
              px-4 py-2 rounded-md text-sm font-medium transition-all
              ${activeTab === 'past'
                                ? 'bg-white text-[var(--foreground)] shadow-sm'
                                : 'text-[var(--color-gray-500)] hover:text-[var(--foreground)]'
                            }
            `}
                    >
                        {t.trips.past}
                    </button>
                </div>
            </div>

            {/* Role Filter */}
            <div className="flex items-center gap-2">
                <span className="text-sm text-[var(--color-gray-500)]">
                    {user?.language === 'es' ? 'Filtrar:' : 'Filter:'}
                </span>
                {(['all', 'driver', 'passenger'] as RoleFilter[]).map((filter) => (
                    <button
                        key={filter}
                        onClick={() => setRoleFilter(filter)}
                        className={`
              px-3 py-1.5 rounded-full text-sm font-medium transition-all
              ${roleFilter === filter
                                ? 'bg-[var(--color-primary-100)] text-[var(--color-primary-700)]'
                                : 'bg-[var(--color-gray-100)] text-[var(--color-gray-600)] hover:bg-[var(--color-gray-200)]'
                            }
            `}
                    >
                        {filter === 'all'
                            ? (user?.language === 'es' ? 'Todos' : 'All')
                            : filter === 'driver'
                                ? t.trips.asDriver
                                : t.trips.asPassenger
                        }
                    </button>
                ))}
            </div>

            {/* Trips List */}
            {filteredItems.length > 0 ? (
                <div className="space-y-4">
                    {filteredItems.map((item) => {
                        const tripDate = new Date(item.date);
                        // Make sure we have valid dates
                        if (isNaN(tripDate.getTime())) return null;

                        const isToday = tripDate.toDateString() === new Date().toDateString();
                        const isTomorrow = tripDate.toDateString() === new Date(Date.now() + 86400000).toDateString();
                        const isDriver = item.role === 'driver';

                        return (
                            <Card key={item.role === 'passenger' ? item.reservationId : item.id} className="relative">
                                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                                    {/* Date */}
                                    <div className="flex items-center gap-4 sm:min-w-[120px]">
                                        <div className={`
                      text-center p-3 rounded-xl min-w-[70px]
                      ${isToday
                                                ? 'bg-[var(--color-primary-100)]'
                                                : isTomorrow
                                                    ? 'bg-amber-100'
                                                    : 'bg-[var(--color-gray-100)]'
                                            }
                    `}>
                                            <p className="text-xs text-[var(--color-gray-500)] uppercase">
                                                {tripDate.toLocaleDateString(user?.language, { weekday: 'short' })}
                                            </p>
                                            <p className={`text-2xl font-bold ${isToday ? 'text-[var(--color-primary-600)]' : 'text-[var(--foreground)]'}`}>
                                                {tripDate.getDate()}
                                            </p>
                                            <p className="text-xs text-[var(--color-gray-500)]">
                                                {tripDate.toLocaleDateString(user?.language, { month: 'short' })}
                                            </p>
                                        </div>
                                        {isToday && (
                                            <Badge variant="primary" dot>
                                                {user?.language === 'es' ? 'Hoy' : 'Today'}
                                            </Badge>
                                        )}
                                        {isTomorrow && (
                                            <Badge variant="warning" dot>
                                                {user?.language === 'es' ? 'Mañana' : 'Tomorrow'}
                                            </Badge>
                                        )}
                                    </div>

                                    {/* Trip details */}
                                    <div className="flex-1">
                                        <div className="flex items-start gap-3 mb-2">
                                            <div className="flex flex-col items-center mt-1">
                                                <div className="w-2 h-2 rounded-full bg-green-500" />
                                                <div className="w-0.5 h-6 bg-[var(--color-gray-200)]" />
                                                <div className="w-2 h-2 rounded-full bg-red-500" />
                                            </div>
                                            <div>
                                                <p className="font-medium text-[var(--foreground)]">{item.origin?.split(',')[0]}</p>
                                                <p className="text-sm text-[var(--color-gray-500)] mt-2">{item.destination?.split(',')[0]}</p>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-4 text-sm text-[var(--color-gray-500)]">
                                            <span className="flex items-center gap-1">
                                                <ClockIcon />
                                                {item.departureTime}
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <UserIcon />
                                                {isDriver
                                                    ? `${(item.totalSeats || 0) - (item.seatsAvailable || 0)}/${item.totalSeats} ${t.trips.passengers}`
                                                    : (item.driverName || 'Driver')
                                                }
                                            </span>
                                            <Badge variant={isDriver ? 'info' : 'success'} size="sm">
                                                {isDriver ? t.trips.asDriver : t.trips.asPassenger}
                                            </Badge>
                                            {item.reservationStatus === 'cancelled' && (
                                                <Badge variant="danger" size="sm">Cancelled</Badge>
                                            )}
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex items-center gap-2 sm:ml-auto">
                                        {activeTab === 'upcoming' && item.reservationStatus !== 'cancelled' && item.status !== 'cancelled' && (
                                            <>
                                                {isDriver && !item.isConfirmed && (
                                                    <Button
                                                        size="sm"
                                                        variant="success"
                                                        leftIcon={<CheckIcon />}
                                                        onClick={() => handleConfirm(item.id)}
                                                    >
                                                        {t.trips.confirmTrip}
                                                    </Button>
                                                )}
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    leftIcon={<XIcon />}
                                                    className="text-red-500 hover:text-red-600 hover:bg-red-50"
                                                    onClick={() => handleCancel(item)}
                                                >
                                                    {t.trips.cancelTrip}
                                                </Button>
                                            </>
                                        )}
                                        {activeTab === 'past' && item.isConfirmed && (
                                            <Badge variant="success">
                                                {user?.language === 'es' ? 'Completado' : 'Completed'}
                                            </Badge>
                                        )}
                                    </div>
                                </div>
                            </Card>
                        );
                    })}
                </div>
            ) : (
                <Card className="text-center py-16">
                    <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-[var(--color-gray-100)] flex items-center justify-center text-[var(--color-gray-400)]">
                        <CarIcon />
                    </div>
                    <h3 className="text-lg font-medium text-[var(--foreground)] mb-2">
                        {t.trips.noTrips}
                    </h3>
                    <p className="text-[var(--color-gray-500)]">
                        {activeTab === 'upcoming'
                            ? (user?.language === 'es'
                                ? 'No tienes viajes programados. ¡Busca uno o publica una ruta!'
                                : "No scheduled trips. Search for one or publish a route!"
                            )
                            : (user?.language === 'es'
                                ? 'No tienes viajes anteriores.'
                                : 'No past trips.'
                            )
                        }
                    </p>
                </Card>
            )}
        </div>
    );
}
