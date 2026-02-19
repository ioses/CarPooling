'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { Card, CardHeader, Button, Badge } from '@/components/ui';
import { metricsService, sedeService } from '@/lib/database';
import { Sede } from '@/types';

// Icons
const DownloadIcon = () => (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
);

const UsersIcon = () => (
    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
);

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

const TrendUpIcon = () => (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
    </svg>
);

type Period = 'month' | 'quarter' | 'year';

export default function SustainabilityPage() {
    const { t, user } = useApp();
    const [period, setPeriod] = useState<Period>('month');
    const [selectedSede, setSelectedSede] = useState<string>('all');
    const [sedes, setSedes] = useState<Sede[]>([]);

    // Metrics State
    const [metrics, setMetrics] = useState({
        activeUsers: 0,
        totalTrips: 0,
        totalKmSaved: 0,
        totalCO2Avoided: 0,
    });

    useEffect(() => {
        // Fetch Sedes
        const fetchSedes = async () => {
            try {
                const data = await sedeService.getAll();
                setSedes(data);
            } catch (err) {
                console.error('Error fetching sedes:', err);
            }
        };
        fetchSedes();
    }, []);

    useEffect(() => {
        // Fetch Metrics
        const fetchMetrics = async () => {
            const data = await metricsService.getGlobalMetrics(period);
            setMetrics(data);
        };
        fetchMetrics();
    }, [period, selectedSede]); // selectedSede ignores for now, pending implementation

    const stats = [
        {
            label: t.sustainability.totalUsers,
            value: metrics.activeUsers,
            icon: UsersIcon,
            color: 'bg-blue-100 text-blue-600',
            trend: '', // Removed mock trend
        },
        {
            label: t.sustainability.totalTrips,
            value: metrics.totalTrips,
            icon: CarIcon,
            color: 'bg-purple-100 text-purple-600',
            trend: '',
        },
        {
            label: t.sustainability.totalKmSaved,
            value: metrics.totalKmSaved.toLocaleString(),
            unit: 'km',
            icon: RouteIcon,
            color: 'bg-[var(--color-primary-100)] text-[var(--color-primary-600)]',
            trend: '',
        },
        {
            label: t.sustainability.totalCO2,
            value: metrics.totalCO2Avoided.toLocaleString(),
            unit: 'kg',
            icon: LeafIcon,
            color: 'bg-green-100 text-green-600',
            trend: '',
        },
    ];

    // Placeholder for trend data (requires aggregation API)
    const trendData: { month: string; trips: number; co2: number }[] = [];
    const maxTrips = 100; // default scale

    const handleExport = (format: 'csv' | 'xlsx') => {
        alert(user?.language === 'es'
            ? `Funcionalidad de exportación en desarrollo (${format.toUpperCase()})`
            : `Export functionality under development (${format.toUpperCase()})`
        );
    };

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-[var(--foreground)]">{t.sustainability.title}</h1>
                    <p className="text-[var(--color-gray-500)]">
                        {user?.language === 'es'
                            ? 'Métricas de impacto ambiental de la organización'
                            : 'Organization environmental impact metrics'
                        }
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <Button variant="secondary" leftIcon={<DownloadIcon />} onClick={() => handleExport('csv')}>
                        {t.sustainability.exportCSV}
                    </Button>
                    <Button variant="secondary" leftIcon={<DownloadIcon />} onClick={() => handleExport('xlsx')}>
                        {t.sustainability.exportXLSX}
                    </Button>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                {/* Period selector */}
                <div className="flex items-center gap-2 bg-[var(--color-gray-100)] p-1 rounded-lg">
                    {(['month', 'quarter', 'year'] as Period[]).map((p) => (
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
                            {p === 'month'
                                ? (user?.language === 'es' ? 'Mes' : 'Month')
                                : p === 'quarter'
                                    ? (user?.language === 'es' ? 'Trimestre' : 'Quarter')
                                    : (user?.language === 'es' ? 'Año' : 'Year')
                            }
                        </button>
                    ))}
                </div>

                {/* Sede selector */}
                <select
                    value={selectedSede}
                    onChange={(e) => setSelectedSede(e.target.value)}
                    className="
            px-4 py-2 rounded-lg
            border border-[var(--border-color)]
            bg-[var(--card-background)]
            text-[var(--foreground)]
            focus:outline-none focus:ring-2 focus:ring-[var(--color-primary-500)]
          "
                >
                    <option value="all">{user?.language === 'es' ? 'Todas las sedes' : 'All locations'}</option>
                    {sedes.map(sede => (
                        <option key={sede.id} value={sede.id}>{sede.name}</option>
                    ))}
                </select>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat, index) => (
                    <Card key={index}>
                        <div className="flex items-start justify-between mb-3">
                            <div className={`w-12 h-12 rounded-xl ${stat.color} flex items-center justify-center`}>
                                <stat.icon />
                            </div>
                            {/* Trend removed for real data consistency */}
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
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Trend Chart - Placeholder for now due to complex aggregation needed */}
                <Card>
                    <CardHeader
                        title={t.sustainability.trend}
                        subtitle={user?.language === 'es' ? 'Viajes por mes (Histórico)' : 'Trips per month (History)'}
                    />
                    <div className="h-64 flex items-center justify-center text-[var(--color-gray-400)] border border-dashed border-[var(--color-gray-200)] rounded-lg mt-4">
                        {user?.language === 'es' ? 'Gráfica disponible con más datos históricos' : 'Chart available with more historical data'}
                    </div>
                </Card>

                {/* CO2 Impact */}
                <Card>
                    <CardHeader
                        title={user?.language === 'es' ? 'Impacto CO₂' : 'CO₂ Impact'}
                        subtitle={user?.language === 'es' ? 'Emisiones evitadas (kg)' : 'Avoided emissions (kg)'}
                    />
                    <div className="mt-4 space-y-6">
                        {/* Big number */}
                        <div className="text-center p-6 bg-gradient-to-br from-green-50 to-[var(--color-primary-50)] rounded-xl">
                            <p className="text-4xl font-bold text-green-600">{metrics.totalCO2Avoided.toFixed(1)}</p>
                            <p className="text-[var(--color-gray-600)]">kg CO₂ {user?.language === 'es' ? 'evitados' : 'avoided'}</p>
                        </div>

                        {/* Equivalents */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-4 bg-[var(--color-gray-50)] rounded-lg text-center">
                                <p className="text-2xl">🌳</p>
                                <p className="text-xl font-bold text-[var(--foreground)]">
                                    {Math.round(metrics.totalCO2Avoided / 21)}
                                </p>
                                <p className="text-xs text-[var(--color-gray-500)]">
                                    {user?.language === 'es' ? 'árboles equivalentes' : 'equivalent trees'}
                                </p>
                            </div>
                            <div className="p-4 bg-[var(--color-gray-50)] rounded-lg text-center">
                                <p className="text-2xl">🚗</p>
                                <p className="text-xl font-bold text-[var(--foreground)]">
                                    {Math.round(metrics.totalKmSaved / 15)}L
                                </p>
                                <p className="text-xs text-[var(--color-gray-500)]">
                                    {user?.language === 'es' ? 'combustible ahorrado' : 'fuel saved'}
                                </p>
                            </div>
                        </div>
                    </div>
                </Card>
            </div>

            {/* Sede Comparison - Placeholder */}
            <Card>
                <CardHeader
                    title={t.sustainability.bySede}
                    subtitle={user?.language === 'es' ? 'Comparativa entre sedes' : 'Comparison between locations'}
                />
                <div className="mt-4 p-8 text-center text-[var(--color-gray-500)]">
                    {user?.language === 'es'
                        ? 'La comparativa detallada por sedes estará disponible próximamente'
                        : 'Detailed location comparison coming soon'}
                </div>
            </Card>

            {/* Sustainability Parameters Info */}
            <Card className="bg-[var(--color-gray-50)]">
                <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-[var(--color-primary-100)] text-[var(--color-primary-600)] flex items-center justify-center flex-shrink-0">
                        <LeafIcon />
                    </div>
                    <div>
                        <h3 className="font-medium text-[var(--foreground)]">
                            {user?.language === 'es' ? 'Parámetros de cálculo' : 'Calculation parameters'}
                        </h3>
                        <p className="text-sm text-[var(--color-gray-600)] mt-1">
                            {user?.language === 'es'
                                ? 'Factor de emisiones: 0.12 kg CO₂/km · Método: conservador · Ocupación base: 1.2 personas/vehículo'
                                : 'Emissions factor: 0.12 kg CO₂/km · Method: conservative · Base occupancy: 1.2 people/vehicle'
                            }
                        </p>
                    </div>
                </div>
            </Card>
        </div>
    );
}
