'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { Card, Button, Badge } from '@/components/ui';
import { routeService, tripService } from '@/lib/database';
import { Route } from '@/types';

// Icons
const PlusIcon = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
    </svg>
);

const EditIcon = () => (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
    </svg>
);

const PauseIcon = () => (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const TrashIcon = () => (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
);

const UserGroupIcon = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
);

const ClockIcon = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const MapIcon = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
    </svg>
);

const RouteIcon = () => (
    <svg className="w-16 h-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
    </svg>
);

export default function RoutesPage() {
    const { t, user } = useApp();
    const [routes, setRoutes] = useState<Route[]>([]);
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
        if (!user) return;

        const fetchRoutes = async () => {
            console.log('RoutesPage: Fetching routes...');
            try {
                // Timeout protection
                const timeoutPromise = new Promise((_, reject) =>
                    setTimeout(() => reject(new Error('Timeout fetching routes')), 10000)
                );

                const data = await Promise.race([
                    routeService.getMyRoutes(user.id),
                    timeoutPromise
                ]) as Route[];

                setRoutes(data);
            } catch (error) {
                console.error('Error fetching routes:', error);
                alert('Connection error: Could not load routes. Please check console.');
            } finally {
                setLoading(false);
            }
        };

        fetchRoutes();
    }, [user]);

    const handlePause = async (routeId: string, currentStatus: boolean) => {
        try {
            await routeService.updateRoute(routeId, { isActive: !currentStatus });
            // Update local state
            setRoutes(prev => prev.map(r =>
                r.id === routeId ? { ...r, isActive: !currentStatus } : r
            ));
        } catch (error) {
            console.error('Error pausing route:', error);
            alert(t.common.error);
        }
    };

    const handleDelete = async (routeId: string) => {
        if (confirm(user?.language === 'es' ? '¿Eliminar esta ruta?' : 'Delete this route?')) {
            try {
                await routeService.deleteRoute(routeId);
                // Update local state
                setRoutes(prev => prev.filter(r => r.id !== routeId));
            } catch (error) {
                console.error('Error deleting route:', error);
                alert(t.common.error);
            }
        }
    };

    if (loading) {
        return <div className="p-8 text-center">Loading...</div>;
    }

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-[var(--foreground)]">{t.routes.title}</h1>
                    <p className="text-[var(--color-gray-500)]">
                        {user?.language === 'es'
                            ? 'Gestiona tus rutas recurrentes'
                            : 'Manage your recurring routes'
                        }
                    </p>
                </div>
                <Link href="/routes/new">
                    <Button leftIcon={<PlusIcon />}>
                        {t.routes.newRoute}
                    </Button>
                </Link>
            </div>

            {/* Routes List */}
            {routes.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {routes.map((route) => {
                        return (
                            <Card key={route.id} className="relative">
                                {/* Status badge */}
                                <div className="absolute top-4 right-4">
                                    <Badge variant={route.isActive ? 'success' : 'warning'} dot>
                                        {route.isActive ? t.routes.active : t.routes.paused}
                                    </Badge>
                                </div>

                                {/* Route path visualization */}
                                <div className="flex items-start gap-4 mb-4">
                                    <div className="flex flex-col items-center">
                                        <div className="w-3 h-3 rounded-full bg-green-500" />
                                        <div className="w-0.5 h-12 bg-[var(--color-gray-200)]" />
                                        <div className="w-3 h-3 rounded-full bg-red-500" />
                                    </div>
                                    <div className="flex-1 space-y-4">
                                        <div>
                                            <p className="text-xs text-[var(--color-gray-500)] uppercase">{t.routes.origin}</p>
                                            <p className="font-medium text-[var(--foreground)]">{route.originAddress}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-[var(--color-gray-500)] uppercase">{t.routes.destination}</p>
                                            <p className="font-medium text-[var(--foreground)]">{route.destinationAddress}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Route details */}
                                <div className="grid grid-cols-3 gap-4 p-3 bg-[var(--color-gray-50)] rounded-lg mb-4">
                                    <div className="flex items-center gap-2">
                                        <ClockIcon />
                                        <div>
                                            <p className="text-sm font-medium text-[var(--foreground)]">{route.departureTime}</p>
                                            <p className="text-xs text-[var(--color-gray-500)]">{t.routes.departureTime}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <UserGroupIcon />
                                        <div>
                                            <p className="text-sm font-medium text-[var(--foreground)]">{route.availableSeats}</p>
                                            <p className="text-xs text-[var(--color-gray-500)]">{t.routes.availableSeats}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <MapIcon />
                                        <div>
                                            <p className="text-sm font-medium text-[var(--foreground)]">{route.distanceKm || '-'} km</p>
                                            <p className="text-xs text-[var(--color-gray-500)]">{t.routes.distance}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Days of week */}
                                <div className="flex flex-wrap gap-1 mb-4">
                                    {route.daysOfWeek?.map(day => (
                                        <Badge key={day} variant="primary" size="sm">
                                            {daysOfWeekLabels[day as keyof typeof daysOfWeekLabels].slice(0, 3)}
                                        </Badge>
                                    ))}
                                </div>

                                {/* Notes */}
                                {route.notes && (
                                    <p className="text-sm text-[var(--color-gray-500)] italic mb-4">
                                        "{route.notes}"
                                    </p>
                                )}

                                {/* Actions */}
                                <div className="flex items-center justify-between pt-4 border-t border-[var(--border-color)]">
                                    <p className="text-sm text-[var(--color-gray-500)]">
                                        {/* TODO: Fetch real upcoming trips count */}
                                        {user?.language === 'es' ? 'Gestión de ruta' : 'Route management'}
                                    </p>
                                    <div className="flex items-center gap-2">
                                        <Link href={`/routes/${route.id}`}>
                                            <Button variant="ghost" size="sm" leftIcon={<EditIcon />}>
                                                {t.common.edit}
                                            </Button>
                                        </Link>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            leftIcon={<PauseIcon />}
                                            onClick={() => handlePause(route.id, route.isActive)}
                                        >
                                            {route.isActive ? (user?.language === 'es' ? 'Pausar' : 'Pause') : (user?.language === 'es' ? 'Activar' : 'Activate')}
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            leftIcon={<TrashIcon />}
                                            className="text-red-500 hover:text-red-600 hover:bg-red-50"
                                            onClick={() => handleDelete(route.id)}
                                        >
                                            {t.common.delete}
                                        </Button>
                                    </div>
                                </div>
                            </Card>
                        );
                    })}
                </div>
            ) : (
                <Card className="text-center py-16">
                    <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-[var(--color-gray-100)] flex items-center justify-center text-[var(--color-gray-400)]">
                        <RouteIcon />
                    </div>
                    <h3 className="text-lg font-medium text-[var(--foreground)] mb-2">
                        {t.routes.noRoutes}
                    </h3>
                    <p className="text-[var(--color-gray-500)] mb-6">
                        {user?.language === 'es'
                            ? 'Empieza a compartir viajes publicando tu primera ruta recurrente'
                            : 'Start sharing rides by publishing your first recurring route'
                        }
                    </p>
                    <Link href="/routes/new">
                        <Button leftIcon={<PlusIcon />}>
                            {t.routes.createFirst}
                        </Button>
                    </Link>
                </Card>
            )}
        </div>
    );
}
