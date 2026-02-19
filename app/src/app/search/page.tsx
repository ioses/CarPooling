'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Card, Button, Badge, Input } from '@/components/ui';
import { routeService, reservationService } from '@/lib/database';
import { geocodingService, SearchResult } from '@/lib/geocoding';
import { Route } from '@/types';

// Icons
const LocationIcon = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
);

const CalendarIcon = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
);

const UserIcon = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
);

const StarIcon = () => (
    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
);

const SearchIcon = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
);

export default function SearchPage() {
    const { t, user } = useApp();
    const [origin, setOrigin] = useState('');
    const [destination, setDestination] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [searchResults, setSearchResults] = useState<Route[]>([]);
    const [searched, setSearched] = useState(false);
    const [loading, setLoading] = useState(false);
    const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null);

    // Geocoding state
    const [geoResults, setGeoResults] = useState<SearchResult[]>([]);
    const [activeField, setActiveField] = useState<'origin' | 'destination' | null>(null);

    const handleSearchAddress = (query: string, field: 'origin' | 'destination') => {
        if (field === 'origin') setOrigin(query);
        else setDestination(query);

        if (query.length < 3) {
            setGeoResults([]);
            return;
        }

        // Debounce search
        if (searchTimeout) clearTimeout(searchTimeout);

        const timeout = setTimeout(async () => {
            setActiveField(field);
            try {
                const results = await geocodingService.searchAddress(query);
                setGeoResults(results);
            } catch (error) {
                console.error('Geocoding error:', error);
            }
        }, 500);

        setSearchTimeout(timeout);
    };

    const handleSelectAddress = (result: SearchResult) => {
        if (activeField === 'origin') {
            setOrigin(result.display_name);
        } else {
            setDestination(result.display_name);
        }
        setGeoResults([]);
        setActiveField(null);
        if (searchTimeout) clearTimeout(searchTimeout);
    };

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setSearched(false);

        try {
            // Timeout protection
            const timeoutPromise = new Promise((_, reject) =>
                setTimeout(() => reject(new Error('Search request timed out')), 10000)
            );

            // Simplified search logic: searching Routes instead of Trips for demo purposes
            // This assumes if a route exists for M-F, it's available.
            const routes = await Promise.race([
                routeService.searchRoutes({
                    origin: origin.split(',')[0], // Use first part of address for broader match
                    destination: destination.split(',')[0],
                    date: date
                }),
                timeoutPromise
            ]) as Route[];

            setSearchResults(routes);
        } catch (error) {
            console.error('Error searching routes:', error);
            alert(t.common.error + ': ' + (error as Error).message);
        } finally {
            setLoading(false);
            setSearched(true);
        }
    };

    const handleReserve = async (routeId: string) => {
        if (!user) {
            alert(user?.language === 'es' ? 'Inicia sesión para reservar' : 'Please login to reserve');
            return;
        }

        if (!confirm(user?.language === 'es' ? '¿Confirmar reserva para este viaje?' : 'Confirm reservation?')) return;

        try {
            await reservationService.reserveRoute(routeId, date, user.id);
            alert(user?.language === 'es' ? '¡Reserva confirmada! Consulta "Mis Viajes"' : 'Reservation confirmed! Check "My Trips"');
            // Optional: Refresh search to show updated availability
        } catch (error) {
            console.error('Reservation error:', error);
            alert((user?.language === 'es' ? 'Error al reservar: ' : 'Reservation error: ') + (error as Error).message);
        }
    };

    return (
        <div className="space-y-6 animate-fade-in max-w-5xl mx-auto">
            {/* Search Header */}
            <div className="text-center mb-8">
                <h1 className="text-2xl sm:text-3xl font-bold text-[var(--foreground)] mb-2">
                    {t.search.title}
                </h1>
                <p className="text-[var(--color-gray-500)]">{t.search.subtitle}</p>
            </div>

            {/* Search Form */}
            <Card className="max-w-4xl mx-auto overflow-visible relative z-20">
                <form onSubmit={handleSearch} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative">
                        {/* Origin Input */}
                        <div className="relative">
                            <Input
                                label={t.routes.origin}
                                placeholder={t.search.originPlaceholder}
                                value={origin}
                                onChange={(e) => handleSearchAddress(e.target.value, 'origin')}
                                onFocus={() => setActiveField('origin')}
                                leftIcon={<LocationIcon />}
                            />
                            {activeField === 'origin' && geoResults.length > 0 && (
                                <div className="absolute z-50 w-full mt-1 bg-white border border-[var(--border-color)] rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                    {geoResults.map(result => (
                                        <button
                                            key={result.place_id}
                                            type="button"
                                            onClick={() => handleSelectAddress(result)}
                                            className="w-full text-left px-4 py-2 hover:bg-[var(--color-gray-50)] text-sm border-b last:border-0 border-[var(--border-color)]"
                                        >
                                            {result.display_name}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Destination Input */}
                        <div className="relative">
                            <Input
                                label={t.routes.destination}
                                placeholder={t.search.destinationPlaceholder}
                                value={destination}
                                onChange={(e) => handleSearchAddress(e.target.value, 'destination')}
                                onFocus={() => setActiveField('destination')}
                                leftIcon={<LocationIcon />}
                            />
                            {activeField === 'destination' && geoResults.length > 0 && (
                                <div className="absolute z-50 w-full mt-1 bg-white border border-[var(--border-color)] rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                    {geoResults.map(result => (
                                        <button
                                            key={result.place_id}
                                            type="button"
                                            onClick={() => handleSelectAddress(result)}
                                            className="w-full text-left px-4 py-2 hover:bg-[var(--color-gray-50)] text-sm border-b last:border-0 border-[var(--border-color)]"
                                        >
                                            {result.display_name}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Input
                            label={t.search.date}
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            leftIcon={<CalendarIcon />}
                        />
                        <div className="flex items-end">
                            <Button
                                type="submit"
                                className="w-full"
                                isLoading={loading}
                                leftIcon={<SearchIcon />}
                            >
                                {t.search.searchButton}
                            </Button>
                        </div>
                    </div>
                </form>
            </Card>

            {/* Results */}
            {searched && (
                <div className="space-y-4 relative z-0">
                    <h2 className="text-xl font-semibold text-[var(--foreground)]">
                        {t.search.results} ({searchResults.length})
                    </h2>

                    {searchResults.length > 0 ? (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            {searchResults.map((route) => {
                                const driver = route.driver;
                                if (!driver) return null;

                                return (
                                    <Card key={route.id} hover className="relative">
                                        {/* Status badge */}
                                        <div className="absolute top-4 right-4">
                                            <Badge variant="success">
                                                {route.availableSeats} {t.trips.available}
                                            </Badge>
                                        </div>

                                        {/* Driver info */}
                                        <div className="flex items-center gap-3 mb-4">
                                            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[var(--color-primary-400)] to-[var(--color-primary-600)] flex items-center justify-center text-white font-medium">
                                                {driver.fullName?.split(' ').map(n => n[0]).join('').slice(0, 2) || 'U'}
                                            </div>
                                            <div>
                                                <p className="font-medium text-[var(--foreground)]">{driver.fullName || 'Conductor'}</p>
                                                <div className="flex items-center gap-1 text-amber-500">
                                                    <StarIcon />
                                                    <span className="text-sm text-[var(--color-gray-500)] ml-1">5.0</span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Route info */}
                                        <div className="space-y-3 mb-4">
                                            <div className="flex items-start gap-3">
                                                <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center mt-0.5">
                                                    <div className="w-2 h-2 rounded-full bg-green-500" />
                                                </div>
                                                <div>
                                                    <p className="font-medium text-[var(--foreground)] line-clamp-1" title={route.originAddress}>{route.originAddress}</p>
                                                    <p className="text-sm text-[var(--color-gray-500)]">{route.departureTime}</p>
                                                </div>
                                            </div>

                                            <div className="flex items-start gap-3">
                                                <div className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center mt-0.5">
                                                    <div className="w-2 h-2 rounded-full bg-red-500" />
                                                </div>
                                                <div>
                                                    <p className="font-medium text-[var(--foreground)] line-clamp-1" title={route.destinationAddress}>{route.destinationAddress}</p>
                                                    <p className="text-sm text-[var(--color-gray-500)]">
                                                        ~{route.durationMinutes || 0} min
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Actions */}
                                        <div className="flex items-center justify-between pt-3 border-t border-[var(--border-color)]">
                                            <p className="text-lg font-semibold text-[var(--color-primary-600)]">
                                                {route.distanceKm || 0} km
                                            </p>
                                            <Button onClick={() => handleReserve(route.id)}>
                                                {t.search.reserve}
                                            </Button>
                                        </div>
                                    </Card>
                                );
                            })}
                        </div>
                    ) : (
                        <Card className="text-center py-12">
                            <div className="w-16 h-16 rounded-full bg-[var(--color-gray-100)] flex items-center justify-center mx-auto mb-4">
                                <SearchIcon />
                            </div>
                            <p className="text-[var(--color-gray-500)]">{t.search.noAvailable}</p>
                        </Card>
                    )}
                </div>
            )}
        </div>
    );
}
