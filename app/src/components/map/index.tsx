import dynamic from 'next/dynamic';

// Dynamic import to avoid SSR issues with Leaflet
const Map = dynamic(
    () => import('./Map'),
    {
        ssr: false,
        loading: () => (
            <div className="h-[400px] w-full bg-[var(--color-gray-100)] animate-pulse rounded-lg flex items-center justify-center text-[var(--color-gray-500)]">
                Carregando mapa...
            </div>
        )
    }
);

export default Map;
