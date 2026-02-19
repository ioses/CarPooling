'use client';

import React, { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { Card, CardHeader, CardContent, Button, Badge } from '@/components/ui';
import Map from '@/components/map';
import { routeService, tripService } from '@/lib/database';
import { Route, Trip } from '@/types';

// Icons
const ArrowLeftIcon = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
    </svg>
);

const EditIcon = () => (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
    </svg>
);

export default function RouteDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const { t, user } = useApp();
    const router = useRouter();
    const { id } = use(params);

    const [route, setRoute] = useState<Route | null>(null);
    const [trips, setTrips] = useState<Trip[]>([]);
    const [loading, setLoading] = useState(true);

    const daysOfWeekLabels = {
        0: t.routes.sunday,
        1: t.routes.monday,
        2: t.routes.tuesday,
        3: t.routes.wednesday,
        4: t.routes.thursday,
        5: t.routes.friday,
        6: t.routes.saturday,
    };

    useEffect(() => {
        const fetchRouteDetails = async () => {
            try {
                // Timeout protection
                const timeoutPromise = new Promise((_, reject) =>
                    setTimeout(() => reject(new Error('Timeout fetching route details')), 10000)
                );

                const routeData = await Promise.race([
                    routeService.getRoute(id),
                    timeoutPromise
                ]) as Route | null;

                setRoute(routeData);

                if (routeData) {
                    const tripsData = await Promise.race([
                        tripService.getTripsForRoute(id),
                        timeoutPromise
                    ]) as Trip[];
                    setTrips(tripsData);
                }
            } catch (error) {
                console.error('Error fetching route details:', error);
                alert('Connection error: Could not load route details. Please check console.');
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchRouteDetails();
        }
    }, [id]);

    if (loading) {
        return <div className="p-8 text-center">Loading...</div>;
    }

    if (!route) {
        return <div className="p-8 text-center">Route not found</div>;
    }

    // Prepare map markers
    const markers = [];
    if (route.originCoords) markers.push({ position: [route.originCoords.lat, route.originCoords.lng] as [number, number], title: t.routes.origin });
    if (route.destinationCoords) markers.push({ position: [route.destinationCoords.lat, route.destinationCoords.lng] as [number, number], title: t.routes.destination });

    // Calculate center
    const center: [number, number] = route.originCoords
        ? [route.originCoords.lat, route.originCoords.lng]
        : [43.2630, -2.9350];

    return (
        <div className="space-y-6 animate-fade-in max-w-5xl mx-auto">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button
                    onClick={() => router.back()}
                    className="p-2 rounded-lg hover:bg-[var(--color-gray-100)] transition-colors"
                >
                    <ArrowLeftIcon />
                </button>
                <div className="flex-1">
                    <h1 className="text-2xl font-bold text-[var(--foreground)]">
                        {user?.language === 'es' ? 'Detalles de la Ruta' : 'Route Details'}
                    </h1>
                </div>
                {user?.id === route.driverId && (
                    <Button variant="ghost" leftIcon={<EditIcon />} onClick={() => alert('TODO: Edit Route')}>
                        {t.common.edit}
                    </Button>
                )}
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                {/* Main Info */}
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <CardContent>
                            <div className="flex items-start justify-between mb-6">
                                <div className="flex items-start gap-4">
                                    <div className="flex flex-col items-center">
                                        <div className="w-3 h-3 rounded-full bg-green-500" />
                                        <div className="w-0.5 h-16 bg-[var(--color-gray-200)]" />
                                        <div className="w-3 h-3 rounded-full bg-red-500" />
                                    </div>
                                    <div className="space-y-8">
                                        <div>
                                            <p className="text-xs text-[var(--color-gray-500)] uppercase">{t.routes.origin}</p>
                                            <p className="text-lg font-medium text-[var(--foreground)]">{route.originAddress}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-[var(--color-gray-500)] uppercase">{t.routes.destination}</p>
                                            <p className="text-lg font-medium text-[var(--foreground)]">{route.destinationAddress}</p>
                                        </div>
                                    </div>
                                </div>
                                <Badge variant={route.isActive ? 'success' : 'warning'}>
                                    {route.isActive ? t.routes.active : t.routes.paused}
                                </Badge>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-6 border-t border-[var(--border-color)]">
                                <div>
                                    <p className="text-sm text-[var(--color-gray-500)]">{t.routes.departureTime}</p>
                                    <p className="font-medium">{route.departureTime}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-[var(--color-gray-500)]">{t.routes.availableSeats}</p>
                                    <p className="font-medium">{route.availableSeats}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-[var(--color-gray-500)]">{t.routes.distance}</p>
                                    <p className="font-medium">{route.distanceKm || '-'} km</p>
                                </div>
                                <div>
                                    <p className="text-sm text-[var(--color-gray-500)]">Duration</p>
                                    <p className="font-medium">{route.durationMinutes || '-'} min</p>
                                </div>
                            </div>

                            <div className="mt-6 pt-6 border-t border-[var(--border-color)]">
                                <p className="text-sm text-[var(--color-gray-500)] mb-2">{t.routes.daysOfWeek}</p>
                                <div className="flex flex-wrap gap-2">
                                    {route.daysOfWeek.map(day => (
                                        <Badge key={day} variant="primary">
                                            {daysOfWeekLabels[day as keyof typeof daysOfWeekLabels]}
                                        </Badge>
                                    ))}
                                </div>
                            </div>

                            {route.notes && (
                                <div className="mt-6 pt-6 border-t border-[var(--border-color)]">
                                    <p className="text-sm text-[var(--color-gray-500)] mb-1">{t.routes.notes}</p>
                                    <p className="text-[var(--foreground)] italic">"{route.notes}"</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Upcoming Trips */}
                    <Card>
                        <CardHeader title={user?.language === 'es' ? 'Próximos Viajes' : 'Upcoming Trips'} />
                        <CardContent>
                            {trips.length > 0 ? (
                                <div className="space-y-4">
                                    {trips.map(trip => (
                                        <div key={trip.id} className="flex items-center justify-between p-3 bg-[var(--color-gray-50)] rounded-lg">
                                            <div>
                                                <p className="font-medium">{new Date(trip.date).toLocaleDateString()}</p>
                                                <p className="text-sm text-[var(--color-gray-500)]">{trip.seatsAvailable} seats left</p>
                                            </div>
                                            {/* Changed 'secondary' to 'default' as 'secondary' was invalid */}
                                            <Badge variant={trip.status === 'confirmed' ? 'success' : 'default'}>
                                                {trip.status}
                                            </Badge>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-[var(--color-gray-500)] text-center py-4">
                                    {user?.language === 'es' ? 'No hay viajes programados próximamente' : 'No upcoming trips scheduled'}
                                </p>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Map Sidebar */}
                <div className="lg:col-span-1">
                    <Card className="h-full min-h-[400px] p-0 overflow-hidden flex flex-col">
                        <Map
                            height="100%"
                            center={center}
                            zoom={12}
                            markers={markers}
                        />
                    </Card>
                </div>
            </div>
        </div>
    );
}
