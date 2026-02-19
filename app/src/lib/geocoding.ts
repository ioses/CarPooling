// Service to interact with Nominatim (OpenStreetMap Geocoding)

const NOMINATIM_BASE_URL = 'https://nominatim.openstreetmap.org';

export interface SearchResult {
    place_id: number;
    display_name: string;
    lat: string;
    lon: string;
}

export const geocodingService = {
    // Search for an address
    async searchAddress(query: string): Promise<SearchResult[]> {
        if (query.length < 3) return [];

        try {
            const response = await fetch(
                `${NOMINATIM_BASE_URL}/search?format=json&q=${encodeURIComponent(query)}&limit=5&addressdetails=1`
            );

            if (!response.ok) throw new Error('Geocoding error');

            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Error searching address:', error);
            return [];
        }
    },

    // Reverse geocoding (get address from coordinates)
    async getAddressFromCoordinates(lat: number, lng: number): Promise<string> {
        try {
            const response = await fetch(
                `${NOMINATIM_BASE_URL}/reverse?format=json&lat=${lat}&lon=${lng}`
            );

            if (!response.ok) throw new Error('Reverse geocoding error');

            const data = await response.json();
            return data.display_name;
        } catch (error) {
            console.error('Error getting address:', error);
            return '';
        }
    },

    // Calculate distance between two coordinates in km (Haversine formula)
    calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
        const R = 6371; // Radius of the earth in km
        const dLat = this.deg2rad(lat2 - lat1);
        const dLon = this.deg2rad(lon2 - lon1);
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const d = R * c; // Distance in km
        return Math.round(d * 10) / 10; // Round to 1 decimal place
    },

    // Estimate duration in minutes (assuming average speed of 50km/h)
    calculateDuration(distanceKm: number): number {
        const averageSpeedKmH = 50;
        const durationHours = distanceKm / averageSpeedKmH;
        return Math.round(durationHours * 60);
    },

    deg2rad(deg: number): number {
        return deg * (Math.PI / 180);
    }
};
