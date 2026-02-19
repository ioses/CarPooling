'use client';

import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in Next.js
// Leaflet's default icon paths are often broken in bundlers
const DefaultIcon = L.icon({
    iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

interface MapProps {
    center?: [number, number];
    zoom?: number;
    markers?: Array<{
        position: [number, number];
        title?: string;
    }>;
    onLocationSelect?: (lat: number, lng: number) => void;
    height?: string;
}

// Component to handle map clicks
function LocationSelector({ onSelect }: { onSelect: (lat: number, lng: number) => void }) {
    const map = useMapEvents({
        click(e) {
            onSelect(e.latlng.lat, e.latlng.lng);
            map.flyTo(e.latlng, map.getZoom());
        },
    });
    return null;
}

// Component to update view when center changes
function Recenter({ center }: { center: [number, number] }) {
    const map = useMap();
    useEffect(() => {
        map.setView(center);
    }, [center, map]);
    return null;
}

export default function Map({
    center = [43.2630, -2.9350], // Default: Bilbao
    zoom = 13,
    markers = [],
    onLocationSelect,
    height = '400px'
}: MapProps) {

    return (
        <div style={{ height, width: '100%', borderRadius: '0.5rem', overflow: 'hidden' }}>
            <MapContainer
                center={center}
                zoom={zoom}
                style={{ height: '100%', width: '100%' }}
                scrollWheelZoom={false}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {/* Helper to center map on prop change */}
                <Recenter center={center} />

                {/* Helper to selecting location on click */}
                {onLocationSelect && <LocationSelector onSelect={onLocationSelect} />}

                {/* Render markers */}
                {markers.map((marker, idx) => (
                    <Marker key={idx} position={marker.position}>
                        {marker.title && <Popup>{marker.title}</Popup>}
                    </Marker>
                ))}
            </MapContainer>
        </div>
    );
}
