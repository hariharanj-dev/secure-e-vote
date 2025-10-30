import React, { useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

// Note: Ensure Leaflet CSS and image files are imported in App.jsx or main entry file.
// import 'leaflet/dist/images/marker-icon-2x.png';
// import 'leaflet/dist/images/marker-icon.png';
// import 'leaflet/dist/images/marker-shadow.png';


// --- COMPREHENSIVE MOCK GEOLOCATION DATA FOR ALL 38 TAMIL NADU DISTRICTS ---
// Coordinates are approximated to the center of the respective district headquarters/major city.
const MOCK_LOCATION_COORDINATES = {
    'chennai': [13.0827, 80.2707],
    'chengalpattu': [12.6841, 80.0097],
    'kallakurichi': [11.7335, 78.0069],
    'tiruvallur': [13.1979, 80.0052],
    'kanchipuram': [12.8344, 79.7013],
    'vellore': [12.9165, 79.1325],
    'ranipet': [12.9287, 79.1601],
    'tirupattur': [12.2152, 78.5770],
    'tiruvannamalai': [12.2201, 79.0601],
    'krishnagiri': [12.5186, 78.2255],
    'dharmapuri': [12.1466, 78.1633],
    'salem': [11.6643, 78.1460],
    'namakkal': [11.2335, 78.1500],
    'erode': [11.3410, 77.7282], // Previously used
    'tiruppur': [11.1000, 77.3400],
    'coimbatore': [11.0168, 76.9558], // Previously used
    'nilgiris': [11.4063, 76.6932], // Udhagamandalam
    'cuddalore': [11.7610, 79.7732],
    'perambalur': [11.2307, 78.8687],
    'ariyalur': [11.1332, 79.0768],
    'tiruchirappalli': [10.7905, 78.7047],
    'karur': [10.9500, 78.0800],
    'thanjavur': [10.7870, 79.1378],
    'thiruvarur': [10.7731, 79.6450],
    'nagapattinam': [10.7650, 79.8450],
    'mayiladuthurai': [11.1011, 79.6542],
    'pudukkottai': [10.3800, 78.8100],
    'sivaganga': [9.8510, 78.4890],
    'madurai': [9.9252, 78.1198],
    'theni': [10.0000, 77.4700],
    'dindigul': [10.3687, 77.9839],
    'ramanathapuram': [9.3800, 78.8300],
    'virudhunagar': [9.5800, 77.9500],
    'thoothukudi': [8.7700, 78.1300],
    'tirunelveli': [8.7139, 77.7567],
    'tenkasi': [8.9700, 77.3000],
    'kanniyakumari': [8.0883, 77.5385], // Nagercoil
    'viluppuram': [11.9560, 79.4975],
};

// --- HELPER FUNCTION: Create Custom Marker Icon ---
// We'll create a custom icon that changes color based on the number of votes.
const createVoteIcon = (voteCount) => {
    let color = '#06B6D4'; // Default: Cyan
    let size = 25;

    if (voteCount >= 5) {
        color = '#DC2626'; // Red for high votes
        size = 40;
    } else if (voteCount >= 2) {
        color = '#F59E0B'; // Amber for medium votes
        size = 35;
    }

    // Leaflet requires L.divIcon to create custom HTML markers
    return L.divIcon({
        className: 'custom-div-icon',
        html: `<div style="background-color: ${color}; width: ${size}px; height: ${size}px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; border: 3px solid white; box-shadow: 0 0 5px rgba(0,0,0,0.5);">${voteCount}</div>`,
        iconSize: [size, size],
        iconAnchor: [size / 2, size],
        popupAnchor: [0, -size],
    });
};


export default function LocationMap({ locationData }) {
    // 1. Prepare data for map markers (memoized for performance)
    const markers = useMemo(() => {
        return Object.entries(locationData || {})
            .map(([locationName, votes]) => {
                // Normalize location name to lowercase to match the MOCK_LOCATION_COORDINATES keys
                const normalizedName = locationName.toLowerCase(); 
                const coords = MOCK_LOCATION_COORDINATES[normalizedName];
                
                if (coords) {
                    return {
                        name: locationName,
                        votes: votes,
                        position: coords,
                        icon: createVoteIcon(votes),
                    };
                }
                // If the data has a location not in our mock list, we skip it.
                return null;
            })
            .filter(Boolean); // Filter out locations without coordinates
    }, [locationData]);

    // 2. Determine Map Center and Zoom
    // Default center for Tamil Nadu
    const defaultCenter = [10.7905, 78.7047]; // Tiruchirappalli (Central TN)
    const defaultZoom = 7; // Zoom level to fit the entire state

    const hasData = markers.length > 0;
    
    // If there is data, adjust center to focus on the area with votes
    const mapCenter = hasData ? markers.sort((a, b) => b.votes - a.votes)[0].position : defaultCenter;
    const mapZoom = hasData ? 8 : defaultZoom; // Zoom in slightly if we have data points

    if (!hasData) {
        return (
            <div className="p-6 bg-teal-50 border-t-4 border-teal-500 rounded-lg shadow-xl h-[400px] flex items-center justify-center">
                <p className="text-gray-500">No voting location data with known coordinates to display.</p>
            </div>
        );
    }

    return (
        <div className="p-6 bg-teal-50 border-t-4 border-teal-500 rounded-lg shadow-xl transition hover:shadow-2xl">
            <h4 className="font-extrabold text-xl text-gray-800 mb-4">Live Tamil Nadu District Voting Map 🗺️</h4>
            <div className="h-[400px] rounded-lg overflow-hidden border border-gray-300">
                <MapContainer 
                    center={mapCenter} 
                    zoom={mapZoom} 
                    scrollWheelZoom={true} // Allow zooming with mouse wheel
                    className="h-full w-full"
                >
                    {/* Map Tiles: OpenStreetMap */}
                    <TileLayer
                        attribution='&copy; <a href="http://osm.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    {/* Markers for Voting Locations */}
                    {markers.map((marker) => (
                        <Marker 
                            key={marker.name} 
                            position={marker.position} 
                            icon={marker.icon}
                        >
                            <Popup>
                                <div className="font-bold text-lg">{marker.name} District</div>
                                <div>Votes Cast: <span className="text-teal-600 font-extrabold">{marker.votes}</span></div>
                            </Popup>
                        </Marker>
                    ))}
                </MapContainer>
            </div>
            <p className="mt-3 text-xs text-gray-600">
                Markers show voting locations. The **size and color of the circle** indicate the volume of votes (larger/redder = more votes).
            </p>
        </div>
    );
}