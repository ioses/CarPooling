'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { Card, Button, Input } from '@/components/ui';
import Map from '@/components/map';
import { geocodingService, SearchResult } from '@/lib/geocoding';
import { routeService } from '@/lib/database';

// Icons
const LocationIcon = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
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

const ArrowLeftIcon = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
    </svg>
);

const SaveIcon = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
);

const SearchIcon = () => (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
);

type Coordinates = { lat: number; lng: number };

export default function NewRoutePage() {
    const { t, user } = useApp();
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    // Form state
    const [formData, setFormData] = useState({
        origin: '',
        destination: '',
        departureTime: '08:30',
        availableSeats: 3,
        daysOfWeek: [1, 2, 3, 4, 5], // Mon-Fri by default
        notes: '',
    });

    // Map state
    const [originCoords, setOriginCoords] = useState<Coordinates | null>(null);
    const [destCoords, setDestCoords] = useState<Coordinates | null>(null);
    const [mapCenter, setMapCenter] = useState<[number, number]>([43.2630, -2.9350]); // Bilbao
    const [activeField, setActiveField] = useState<'origin' | 'destination'>('origin');
    const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
    const [isSearching, setIsSearching] = useState(false);

    const daysOfWeek = [
        { value: 1, label: t.routes.monday },
        { value: 2, label: t.routes.tuesday },
        { value: 3, label: t.routes.wednesday },
        { value: 4, label: t.routes.thursday },
        { value: 5, label: t.routes.friday },
        { value: 6, label: t.routes.saturday },
        { value: 0, label: t.routes.sunday },
    ];

    const toggleDay = (day: number) => {
        setFormData(prev => ({
            ...prev,
            daysOfWeek: prev.daysOfWeek.includes(day)
                ? prev.daysOfWeek.filter(d => d !== day)
                : [...prev.daysOfWeek, day].sort(),
        }));
    };

    const handleSearchAddress = async (query: string, field: 'origin' | 'destination') => {
        if (query.length < 3) return;

        setIsSearching(true);
        setActiveField(field);
        const results = await geocodingService.searchAddress(query);
        setSearchResults(results);
        setIsSearching(false);
    };

    const handleSelectAddress = (result: SearchResult) => {
        const lat = parseFloat(result.lat);
        const lng = parseFloat(result.lon);

        if (activeField === 'origin') {
            setFormData(prev => ({ ...prev, origin: result.display_name }));
            setOriginCoords({ lat, lng });
            setMapCenter([lat, lng]);
            // Automatically switch to destination if empty
            if (!formData.destination) setActiveField('destination');
        } else {
            setFormData(prev => ({ ...prev, destination: result.display_name }));
            setDestCoords({ lat, lng });
            setMapCenter([lat, lng]);
        }
        setSearchResults([]);
    };

    const handleMapClick = async (lat: number, lng: number) => {
        const address = await geocodingService.getAddressFromCoordinates(lat, lng);

        if (activeField === 'origin') {
            setFormData(prev => ({ ...prev, origin: address }));
            setOriginCoords({ lat, lng });
        } else {
            setFormData(prev => ({ ...prev, destination: address }));
            setDestCoords({ lat, lng });
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Validate coordinates
            if (!originCoords || !destCoords) {
                alert(user?.language === 'es' ? 'Por favor selecciona ubicaciones válidas en el mapa' : 'Please select valid locations on the map');
                setLoading(false);
                return;
            }

            if (!user) {
                console.error('User context missing');
                alert('Error: Usuario no autenticado');
                setLoading(false);
                return;
            }

            console.log('Submitting route for user:', user.id);

            // Calculate distance and duration
            const distance = geocodingService.calculateDistance(
                originCoords.lat, originCoords.lng,
                destCoords.lat, destCoords.lng
            );
            const duration = geocodingService.calculateDuration(distance);

            console.log(`Calculated route stats: ${distance} km, ${duration} mins`);

            // Create a timeout promise
            const timeout = new Promise((_, reject) => {
                setTimeout(() => reject(new Error('Request timed out after 30 seconds - Database might be slow')), 30000);
            });

            // Race the route creation against the timeout
            await Promise.race([
                routeService.createRoute({
                    driverId: user.id,
                    originAddress: formData.origin,
                    originCoords: originCoords,
                    destinationAddress: formData.destination,
                    destinationCoords: destCoords,
                    daysOfWeek: formData.daysOfWeek,
                    departureTime: formData.departureTime,
                    availableSeats: formData.availableSeats,
                    distanceKm: distance,
                    durationMinutes: duration,
                    notes: formData.notes,
                }),
                timeout
            ]);

            alert(user?.language === 'es' ? 'Ruta creada correctamente' : 'Route created successfully');
            router.push('/routes');
        } catch (error: any) {
            console.error('Error creating route:', error);
            const errorMessage = error.message || error.error_description || JSON.stringify(error);
            alert(`${t.common.error}: ${errorMessage}`);
        } finally {
            console.log('Finally block reached, setting loading false');
            setLoading(false);
        }
    };

    // Prepare markers for the map
    const markers = [];
    if (originCoords) markers.push({ position: [originCoords.lat, originCoords.lng] as [number, number], title: t.routes.origin });
    if (destCoords) markers.push({ position: [destCoords.lat, destCoords.lng] as [number, number], title: t.routes.destination });

    return (
        <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button
                    onClick={() => router.back()}
                    className="p-2 rounded-lg hover:bg-[var(--color-gray-100)] transition-colors"
                >
                    <ArrowLeftIcon />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-[var(--foreground)]">{t.routes.newRoute}</h1>
                    <p className="text-[var(--color-gray-500)]">
                        {user?.language === 'es'
                            ? 'Publica una ruta recurrente para compartir viajes'
                            : 'Publish a recurring route to share rides'
                        }
                    </p>
                </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
                {/* Form Side */}
                <div className="space-y-6">
                    <Card>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Origin & Destination */}
                            <div className="space-y-4">
                                <div className="relative">
                                    <div className="flex gap-2">
                                        <div className="flex-1">
                                            <Input
                                                label={t.routes.origin}
                                                placeholder={user?.language === 'es' ? 'Ej: Getxo, Bizkaia' : 'E.g.: Getxo, Bizkaia'}
                                                value={formData.origin}
                                                onChange={(e) => setFormData({ ...formData, origin: e.target.value })}
                                                onFocus={() => setActiveField('origin')}
                                                leftIcon={<LocationIcon />}
                                                required
                                            />
                                        </div>
                                        <div className="pt-8">
                                            <button
                                                type="button"
                                                onClick={() => handleSearchAddress(formData.origin, 'origin')}
                                                className="p-2.5 bg-[var(--color-primary-100)] text-[var(--color-primary-700)] rounded-lg hover:bg-[var(--color-primary-200)] transition-colors"
                                                title="Buscar dirección"
                                            >
                                                <SearchIcon />
                                            </button>
                                        </div>
                                    </div>
                                    {/* Search Results Dropdown */}
                                    {activeField === 'origin' && searchResults.length > 0 && (
                                        <div className="absolute z-10 w-full mt-1 bg-white border border-[var(--border-color)] rounded-lg shadow-lg  div-result-container">
                                            {searchResults.map(result => (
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

                                <div className="relative">
                                    <div className="flex gap-2">
                                        <div className="flex-1">
                                            <Input
                                                label={t.routes.destination}
                                                placeholder={user?.language === 'es' ? 'Ej: Gran Vía 45, Bilbao' : 'E.g.: Gran Vía 45, Bilbao'}
                                                value={formData.destination}
                                                onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
                                                onFocus={() => setActiveField('destination')}
                                                leftIcon={<LocationIcon />}
                                                required
                                            />
                                        </div>
                                        <div className="pt-8">
                                            <button
                                                type="button"
                                                onClick={() => handleSearchAddress(formData.destination, 'destination')}
                                                className="p-2.5 bg-[var(--color-primary-100)] text-[var(--color-primary-700)] rounded-lg hover:bg-[var(--color-primary-200)] transition-colors"
                                                title="Buscar dirección"
                                            >
                                                <SearchIcon />
                                            </button>
                                        </div>
                                    </div>
                                    {/* Search Results Dropdown */}
                                    {activeField === 'destination' && searchResults.length > 0 && (
                                        <div className="absolute z-10 w-full mt-1 bg-white border border-[var(--border-color)] rounded-lg shadow-lg div-result-container">
                                            {searchResults.map(result => (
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

                            {/* Time & Seats */}
                            <div className="grid grid-cols-2 gap-4">
                                <Input
                                    label={t.routes.departureTime}
                                    type="time"
                                    value={formData.departureTime}
                                    onChange={(e) => setFormData({ ...formData, departureTime: e.target.value })}
                                    leftIcon={<ClockIcon />}
                                    required
                                />
                                <Input
                                    label={t.routes.availableSeats}
                                    type="number"
                                    min={1}
                                    max={7}
                                    value={formData.availableSeats}
                                    onChange={(e) => setFormData({ ...formData, availableSeats: parseInt(e.target.value) })}
                                    leftIcon={<UserIcon />}
                                    required
                                />
                            </div>

                            {/* Days of week */}
                            <div>
                                <label className="block text-sm font-medium text-[var(--color-gray-700)] mb-2">
                                    {t.routes.daysOfWeek} <span className="text-[var(--color-danger-500)]">*</span>
                                </label>
                                <div className="flex flex-wrap gap-2">
                                    {daysOfWeek.map(day => (
                                        <button
                                            key={day.value}
                                            type="button"
                                            onClick={() => toggleDay(day.value)}
                                            className={`
                            px-4 py-2 rounded-lg text-sm font-medium transition-all
                            ${formData.daysOfWeek.includes(day.value)
                                                    ? 'bg-[var(--color-primary-500)] text-white'
                                                    : 'bg-[var(--color-gray-100)] text-[var(--color-gray-600)] hover:bg-[var(--color-gray-200)]'
                                                }
                          `}
                                        >
                                            {day.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Notes */}
                            <div>
                                <label className="block text-sm font-medium text-[var(--color-gray-700)] mb-1.5">
                                    {t.routes.notes} <span className="text-[var(--color-gray-400)]">({t.common.optional})</span>
                                </label>
                                <textarea
                                    value={formData.notes}
                                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                    placeholder={user?.language === 'es'
                                        ? 'Ej: Salgo del parking del Corte Inglés'
                                        : 'E.g.: I leave from El Corte Inglés parking'
                                    }
                                    rows={3}
                                    className="
                        w-full px-4 py-2.5 rounded-lg
                        border border-[var(--border-color)]
                        bg-[var(--card-background)]
                        text-[var(--foreground)]
                        placeholder:text-[var(--color-gray-400)]
                        focus:outline-none focus:ring-2 focus:ring-[var(--color-primary-500)] focus:border-transparent
                        transition-all duration-200
                      "
                                />
                            </div>

                            {/* Actions */}
                            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--border-color)]">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    onClick={() => router.back()}
                                >
                                    {t.common.cancel}
                                </Button>
                                <Button
                                    type="submit"
                                    isLoading={loading}
                                    leftIcon={<SaveIcon />}
                                >
                                    {t.common.save}
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>

                {/* Map Side */}
                <div className="space-y-6">
                    <Card>
                        <div className="p-1">
                            <h3 className="text-sm font-medium text-[var(--color-gray-700)] mb-3 px-3">
                                {user?.language === 'es' ? 'Selecciona en el mapa' : 'Select on map'}
                            </h3>
                            <div className="bg-[var(--color-gray-100)] rounded-lg overflow-hidden border border-[var(--border-color)] relative z-0">
                                <Map
                                    height="500px"
                                    center={mapCenter}
                                    markers={markers}
                                    onLocationSelect={handleMapClick}
                                />
                                {isSearching && (
                                    <div className="absolute inset-0 bg-white/50 flex items-center justify-center z-[1000]">
                                        <div className="bg-white px-4 py-2 rounded-lg shadow-lg">
                                            Searching...
                                        </div>
                                    </div>
                                )}
                            </div>
                            <div className="mt-4 px-3 text-sm text-[var(--color-gray-500)]">
                                <p>
                                    {activeField === 'origin'
                                        ? (user?.language === 'es' ? '📍 Seleccionando Origen' : '📍 Selecting Origin')
                                        : (user?.language === 'es' ? '🏁 Seleccionando Destino' : '🏁 Selecting Destination')
                                    }
                                </p>
                                <p className="mt-1">
                                    {user?.language === 'es'
                                        ? 'Haz clic en el mapa para fijar la ubicación exacta.'
                                        : 'Click on the map to set the exact location.'}
                                </p>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
}
