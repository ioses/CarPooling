'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { Card, Button, Badge } from '@/components/ui';
import { metricsService, tripService, reservationService } from '@/lib/database';
import { Trip, Reservation } from '@/types';

// Icons
const CarIcon = () => (
  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h8m-8 5h8M12 3c4.97 0 9 4.03 9 9s-4.03 9-9 9-9-4.03-9-9 4.03-9 9-9z" />
  </svg>
);

const RouteIcon = () => (
  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
  </svg>
);

const SearchIcon = () => (
  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
);

const LeafIcon = () => (
  <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 12.5c0-4.5 4.5-8 9-8s5 3.5 5 8c0 3-2 5.5-5 7.5-3-2-9-4.5-9-7.5z" />
  </svg>
);

const ArrowRightIcon = () => (
  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
  </svg>
);

interface UpcomingTripDisplay {
  id: string;
  routeId: string;
  origin: string;
  destination: string;
  date: Date;
  time: string;
  distance: number;
}

export default function HomePage() {
  const { t, user } = useApp();
  const isDriver = user?.role === 'driver' || user?.role === 'mixed';

  const [metrics, setMetrics] = useState({
    tripsAsDriver: 0,
    tripsAsPassenger: 0,
    kmShared: 0,
    kmSaved: 0,
    co2Avoided: 0
  });
  const [upcomingTrips, setUpcomingTrips] = useState<UpcomingTripDisplay[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      try {
        // 1. Fetch Personal Metrics
        const metricsData = await metricsService.getPersonalMetrics(user.id);
        setMetrics(metricsData);

        // 2. Fetch Upcoming Trips
        const now = new Date();
        const todayStr = now.toISOString().split('T')[0];

        let trips: UpcomingTripDisplay[] = [];

        if (isDriver) {
          const driverTrips = await tripService.getDriverTrips(user.id);
          trips = driverTrips
            .filter(t => t.date >= todayStr && t.status !== 'cancelled')
            .map(t => ({
              id: t.id,
              routeId: t.routeId,
              origin: t.route?.originAddress || '',
              destination: t.route?.destinationAddress || '',
              date: new Date(t.date),
              time: t.departureTime,
              distance: t.route?.distanceKm || 0
            }));
        }

        // Fetch passenger trips as well (mixed role or passenger)
        const reservations = await reservationService.getMyReservations(user.id);
        const passengerTrips = reservations
          .filter(r => r.trip && r.status === 'confirmed' && r.trip.date >= todayStr)
          .map(r => ({
            id: r.trip!.id,
            routeId: r.trip!.routeId,
            origin: r.trip!.route?.originAddress || '',
            destination: r.trip!.route?.destinationAddress || '',
            date: new Date(r.trip!.date),
            time: r.trip!.departureTime,
            distance: r.trip!.route?.distanceKm || 0
          }));

        // Combine and sort (deduplicating by ID)
        const allTrips = [...trips, ...passengerTrips];
        const uniqueTrips = Array.from(new Map(allTrips.map(item => [item.id, item])).values());

        const combined = uniqueTrips
          .sort((a, b) => a.date.getTime() - b.date.getTime())
          .slice(0, 3); // Top 3

        setUpcomingTrips(combined);

      } catch (error) {
        console.error('Error fetching homepage data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, isDriver]);

  // Stats for quick view
  const stats = [
    {
      label: t.dashboard.tripsCompleted,
      value: metrics.tripsAsDriver + metrics.tripsAsPassenger,
      icon: CarIcon,
      color: 'primary',
    },
    {
      label: t.dashboard.kmSaved,
      value: Math.round(metrics.kmSaved),
      unit: 'km',
      icon: RouteIcon,
      color: 'success',
    },
    {
      label: t.dashboard.co2Avoided,
      value: metrics.co2Avoided.toFixed(1),
      unit: 'kg',
      icon: LeafIcon,
      color: 'primary',
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-[var(--color-primary-500)] to-[var(--color-primary-700)] rounded-2xl p-6 sm:p-8 text-white overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />

        <div className="relative z-10">
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">
            {t.dashboard.welcome}, {user?.fullName.split(' ')[0]}! 👋
          </h1>
          <p className="text-white/80 text-lg mb-6 max-w-xl">
            {user?.language === 'es'
              ? 'Juntos reducimos emisiones y mejoramos nuestra movilidad. ¡Cada viaje compartido cuenta!'
              : 'Together we reduce emissions and improve our mobility. Every shared trip counts!'}
          </p>

          <div className="flex flex-wrap gap-3">
            {isDriver ? (
              <Link href="/routes/new">
                <Button variant="secondary" rightIcon={<ArrowRightIcon />}>
                  {t.routes.newRoute}
                </Button>
              </Link>
            ) : (
              <Link href="/search">
                <Button variant="secondary" rightIcon={<ArrowRightIcon />}>
                  {t.nav.search}
                </Button>
              </Link>
            )}
            <Link href="/dashboard">
              <Button variant="ghost" className="text-white border border-white/30 hover:bg-white/20">
                {t.nav.dashboard}
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map((stat, index) => (
          <Card key={index} className="flex items-center gap-4">
            <div className={`
              w-12 h-12 rounded-xl flex items-center justify-center
              ${stat.color === 'primary'
                ? 'bg-[var(--color-primary-100)] text-[var(--color-primary-600)]'
                : 'bg-[var(--color-success-100)] text-green-600'
              }
            `}>
              <stat.icon />
            </div>
            <div>
              <p className="text-2xl font-bold text-[var(--foreground)]">
                {stat.value}
                {stat.unit && <span className="text-base font-normal text-[var(--color-gray-500)] ml-1">{stat.unit}</span>}
              </p>
              <p className="text-sm text-[var(--color-gray-500)]">{stat.label}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* Quick Actions & Upcoming Trips */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Actions */}
        <Card>
          <h2 className="text-lg font-semibold text-[var(--foreground)] mb-4">
            {user?.language === 'es' ? 'Acciones rápidas' : 'Quick actions'}
          </h2>
          <div className="space-y-3">
            <Link href="/search" className="block">
              <div className="flex items-center gap-4 p-4 rounded-xl bg-[var(--color-gray-50)] hover:bg-[var(--color-gray-100)] transition-colors group">
                <div className="w-10 h-10 rounded-lg bg-[var(--color-primary-100)] text-[var(--color-primary-600)] flex items-center justify-center">
                  <SearchIcon />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-[var(--foreground)]">{t.search.title}</p>
                  <p className="text-sm text-[var(--color-gray-500)]">{t.search.subtitle}</p>
                </div>
                <ArrowRightIcon />
              </div>
            </Link>

            {isDriver && (
              <Link href="/routes/new" className="block">
                <div className="flex items-center gap-4 p-4 rounded-xl bg-[var(--color-gray-50)] hover:bg-[var(--color-gray-100)] transition-colors group">
                  <div className="w-10 h-10 rounded-lg bg-green-100 text-green-600 flex items-center justify-center">
                    <RouteIcon />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-[var(--foreground)]">{t.routes.newRoute}</p>
                    <p className="text-sm text-[var(--color-gray-500)]">
                      {user?.language === 'es' ? 'Publica tu ruta recurrente' : 'Publish your recurring route'}
                    </p>
                  </div>
                  <ArrowRightIcon />
                </div>
              </Link>
            )}

            <Link href="/trips" className="block">
              <div className="flex items-center gap-4 p-4 rounded-xl bg-[var(--color-gray-50)] hover:bg-[var(--color-gray-100)] transition-colors group">
                <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
                  <CarIcon />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-[var(--foreground)]">{t.trips.title}</p>
                  <p className="text-sm text-[var(--color-gray-500)]">
                    {user?.language === 'es' ? 'Gestiona tus viajes' : 'Manage your trips'}
                  </p>
                </div>
                <ArrowRightIcon />
              </div>
            </Link>
          </div>
        </Card>

        {/* Upcoming Trips */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-[var(--foreground)]">
              {t.trips.upcoming}
            </h2>
            <Link href="/trips">
              <Button variant="ghost" size="sm">
                {t.common.viewAll}
              </Button>
            </Link>
          </div>

          {upcomingTrips.length > 0 ? (
            <div className="space-y-3">
              {upcomingTrips.map((trip) => {
                const tripDate = trip.date;
                const isToday = tripDate.toDateString() === new Date().toDateString();

                return (
                  <div
                    key={trip.id}
                    className="flex items-center gap-4 p-4 rounded-xl border border-[var(--border-color)] hover:border-[var(--color-primary-300)] transition-colors"
                  >
                    <div className="text-center min-w-[50px]">
                      <p className="text-xs text-[var(--color-gray-500)] uppercase">
                        {tripDate.toLocaleDateString(user?.language, { weekday: 'short' })}
                      </p>
                      <p className="text-xl font-bold text-[var(--foreground)]">
                        {tripDate.getDate()}
                      </p>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-[var(--foreground)] truncate">
                        {trip.origin.split(',')[0]} → {trip.destination.split(',')[0]}
                      </p>
                      <p className="text-sm text-[var(--color-gray-500)]">
                        {trip.time} · {trip.distance} km
                      </p>
                    </div>
                    {isToday && (
                      <Badge variant="primary" dot>
                        {user?.language === 'es' ? 'Hoy' : 'Today'}
                      </Badge>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 text-[var(--color-gray-500)]">
              <CarIcon />
              <p className="mt-2">{t.trips.noTrips}</p>
            </div>
          )}
        </Card>
      </div>

      {/* Environmental Impact Banner */}
      <Card className="bg-gradient-to-r from-green-50 to-[var(--color-primary-50)] border-green-200">
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center text-green-600">
            <LeafIcon />
          </div>
          <div className="flex-1 text-center sm:text-left">
            <h3 className="text-lg font-semibold text-[var(--foreground)]">
              {user?.language === 'es' ? '¡Gracias por contribuir!' : 'Thank you for contributing!'}
            </h3>
            <p className="text-[var(--color-gray-600)]">
              {user?.language === 'es'
                ? `Has evitado ${metrics.co2Avoided.toFixed(1)} kg de CO₂ compartiendo viajes. Equivale a plantar ${Math.round(metrics.co2Avoided / 21)} árboles.`
                : `You have avoided ${metrics.co2Avoided.toFixed(1)} kg of CO₂ by sharing trips. Equivalent to planting ${Math.round(metrics.co2Avoided / 21)} trees.`
              }
            </p>
          </div>
          <Link href="/sustainability" className="hidden sm:block">
            <Button variant="success" size="sm">
              {t.common.viewAll}
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
