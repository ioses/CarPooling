'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { Card, CardHeader, Button, Badge, Input } from '@/components/ui';
import { metricsService } from '@/lib/database';

// Icons
const CarIcon = () => (
    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7h8m-8 5h8M12 3c4.97 0 9 4.03 9 9s-4.03 9-9 9-9-4.03-9-9 4.03-9 9-9z" />
    </svg>
);

const RouteIcon = () => (
    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
    </svg>
);

const LeafIcon = () => (
    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 12.5c0-4.5 4.5-8 9-8s5 3.5 5 8c0 3-2 5.5-5 7.5-3-2-9-4.5-9-7.5z" />
    </svg>
);

const ShareIcon = () => (
    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
    </svg>
);

const DownloadIcon = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
);

type Period = 'month' | 'year' | 'all';

export default function DashboardPage() {
    const { t, user } = useApp();
    const [period, setPeriod] = useState<Period>('month');
    const [statsData, setStatsData] = useState({
        tripsAsDriver: 0,
        tripsAsPassenger: 0,
        kmShared: 0,
        kmSaved: 0,
        co2Avoided: 0
    });

    useEffect(() => {
        if (!user) return;

        const fetchMetrics = async () => {
            let fromDate: string | undefined;
            const now = new Date();

            if (period === 'month') {
                now.setMonth(now.getMonth() - 1);
                fromDate = now.toISOString().split('T')[0];
            } else if (period === 'year') {
                now.setFullYear(now.getFullYear() - 1);
                fromDate = now.toISOString().split('T')[0];
            }

            try {
                const data = await metricsService.getPersonalMetrics(user.id, fromDate);
                setStatsData(data);
            } catch (error) {
                console.error('Error fetching metrics:', error);
            }
        };

        fetchMetrics();
    }, [user, period]);

    const isSustainability = user?.role === 'sustainability' || user?.role === 'admin';

    const stats = [
        {
            label: t.dashboard.tripsCompleted,
            value: statsData.tripsAsDriver + statsData.tripsAsPassenger,
            icon: CarIcon,
            color: 'bg-blue-100 text-blue-600',
            trend: '', // Removed trend for MVP or can calculate if fetch updated
        },
        {
            label: t.dashboard.kmShared,
            value: Math.round(statsData.kmShared),
            unit: 'km',
            icon: ShareIcon,
            color: 'bg-purple-100 text-purple-600',
            trend: '',
        },
        {
            label: t.dashboard.kmSaved,
            value: Math.round(statsData.kmSaved),
            unit: 'km',
            icon: RouteIcon,
            color: 'bg-[var(--color-primary-100)] text-[var(--color-primary-600)]',
            trend: '',
        },
        {
            label: t.dashboard.co2Avoided,
            value: statsData.co2Avoided.toFixed(1),
            unit: 'kg',
            icon: LeafIcon,
            color: 'bg-green-100 text-green-600',
            trend: '',
        },
    ];

    // Placeholder for chart (still simplified for demo)
    const activityData = [
        { month: 'Ene', trips: 12 },
        { month: 'Feb', trips: 18 },
        { month: 'Mar', trips: 15 },
        { month: 'Abr', trips: 22 },
        { month: 'May', trips: 28 },
        { month: 'Jun', trips: 25 },
    ];
    const maxTrips = Math.max(...activityData.map(d => d.trips));

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-[var(--foreground)]">{t.dashboard.title}</h1>
                    <p className="text-[var(--color-gray-500)]">{t.dashboard.personalStats}</p>
                </div>

                {/* Period selector */}
                <div className="flex items-center gap-2 bg-[var(--color-gray-100)] p-1 rounded-lg">
                    {(['month', 'year', 'all'] as Period[]).map((p) => (
                        <button
                            key={p}
                            onClick={() => setPeriod(p)}
                            className={`
                px-4 py-2 rounded-md text-sm font-medium transition-all
                ${period === p
                                    ? 'bg-white text-[var(--foreground)] shadow-sm'
                                    : 'text-[var(--color-gray-500)] hover:text-[var(--foreground)]'
                                }
              `}
                        >
                            {t.dashboard[p === 'month' ? 'thisMonth' : p === 'year' ? 'thisYear' : 'allTime']}
                        </button>
                    ))}
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat, index) => (
                    <Card key={index}>
                        <div className="flex items-start justify-between mb-3">
                            <div className={`w-12 h-12 rounded-xl ${stat.color} flex items-center justify-center`}>
                                <stat.icon />
                            </div>
                            {stat.trend && (
                                <Badge variant="success" size="sm">
                                    {stat.trend}
                                </Badge>
                            )}
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-[var(--foreground)]">
                                {stat.value}
                                {stat.unit && (
                                    <span className="text-base font-normal text-[var(--color-gray-500)] ml-1">{stat.unit}</span>
                                )}
                            </p>
                            <p className="text-sm text-[var(--color-gray-500)]">{stat.label}</p>
                        </div>
                    </Card>
                ))}
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Activity Chart */}
                <Card className="lg:col-span-2">
                    <CardHeader
                        title={user?.language === 'es' ? 'Actividad de viajes' : 'Trip activity'}
                        subtitle={user?.language === 'es' ? 'Viajes por mes' : 'Trips per month'}
                    />
                    <div className="h-48 flex items-end justify-between gap-2 mt-4">
                        {activityData.map((data, index) => (
                            <div key={index} className="flex-1 flex flex-col items-center gap-2">
                                <div
                                    className="w-full bg-gradient-to-t from-[var(--color-primary-500)] to-[var(--color-primary-400)] rounded-t-lg transition-all hover:opacity-80"
                                    style={{ height: `${(data.trips / maxTrips) * 100}%` }}
                                />
                                <span className="text-xs text-[var(--color-gray-500)]">{data.month}</span>
                            </div>
                        ))}
                    </div>
                </Card>

                {/* Environmental Impact */}
                <Card>
                    <CardHeader
                        title={user?.language === 'es' ? 'Impacto ambiental' : 'Environmental impact'}
                    />
                    <div className="space-y-4 mt-4">
                        <div className="text-center p-4 bg-green-50 rounded-xl">
                            <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                                <LeafIcon />
                            </div>
                            <p className="text-3xl font-bold text-green-600">
                                {statsData.co2Avoided.toFixed(1)}
                            </p>
                            <p className="text-sm text-[var(--color-gray-600)]">kg CO₂ {user?.language === 'es' ? 'evitados' : 'avoided'}</p>
                        </div>

                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-[var(--color-gray-500)]">
                                    {user?.language === 'es' ? 'Equivalente a' : 'Equivalent to'}:
                                </span>
                            </div>
                            <div className="flex items-center gap-3 p-3 bg-[var(--color-gray-50)] rounded-lg">
                                <span className="text-2xl">🌳</span>
                                <div>
                                    <p className="font-medium text-[var(--foreground)]">
                                        {Math.round(statsData.co2Avoided / 21)} {user?.language === 'es' ? 'árboles' : 'trees'}
                                    </p>
                                    <p className="text-xs text-[var(--color-gray-500)]">
                                        {user?.language === 'es' ? 'plantados' : 'planted'}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-3 bg-[var(--color-gray-50)] rounded-lg">
                                <span className="text-2xl">⛽</span>
                                <div>
                                    <p className="font-medium text-[var(--foreground)]">
                                        {Math.round(statsData.kmSaved / 15)} L
                                    </p>
                                    <p className="text-xs text-[var(--color-gray-500)]">
                                        {user?.language === 'es' ? 'combustible ahorrado' : 'fuel saved'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </Card>
            </div>

            {/* Sustainability Dashboard Link (for admins/sustainability managers) */}
            {isSustainability && (
                <Card className="bg-gradient-to-r from-[var(--color-primary-50)] to-green-50 border-[var(--color-primary-200)]">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div>
                            <h3 className="text-lg font-semibold text-[var(--foreground)]">
                                {t.sustainability.title}
                            </h3>
                            <p className="text-[var(--color-gray-600)]">
                                {user?.language === 'es'
                                    ? 'Accede a métricas globales y reportes de la organización'
                                    : 'Access global metrics and organization reports'
                                }
                            </p>
                        </div>
                        <div className="flex gap-2">
                            <Button variant="secondary" leftIcon={<DownloadIcon />}>
                                {t.sustainability.exportCSV}
                            </Button>
                            <Button>
                                {t.common.viewAll}
                            </Button>
                        </div>
                    </div>
                </Card>
            )}
        </div>
    );
}
