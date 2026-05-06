import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// ── Fix Leaflet's broken default icon paths in Vite ──────────────
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// ── Inline SVG markers (no external image dependency) ────────────
function makeSvgIcon(color, label = '') {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="40" viewBox="0 0 32 40">
      <path d="M16 0C7.163 0 0 7.163 0 16c0 10 16 24 16 24S32 26 32 16C32 7.163 24.837 0 16 0z"
            fill="${color}" stroke="white" stroke-width="2"/>
      <circle cx="16" cy="16" r="7" fill="white" opacity="0.9"/>
      <text x="16" y="20" text-anchor="middle" font-size="10"
            font-family="Arial,sans-serif" font-weight="bold" fill="${color}">${label}</text>
    </svg>`;
  return L.divIcon({
    html: svg,
    className: '',
    iconSize:   [32, 40],
    iconAnchor: [16, 40],
    popupAnchor:[0, -42],
  });
}

const PRIORITY_COLORS = {
  Critical: '#ef4444',
  High:     '#f97316',
  Medium:   '#eab308',
  Low:      '#3b82f6',
};

const userLocationIcon = L.divIcon({
  html: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20">
    <circle cx="10" cy="10" r="8" fill="#2563eb" stroke="white" stroke-width="2.5" opacity="0.9"/>
    <circle cx="10" cy="10" r="3" fill="white"/>
  </svg>`,
  className: '',
  iconSize:   [20, 20],
  iconAnchor: [10, 10],
});

// ── Fly to location when coords change ───────────────────────────
function FlyToLocation({ lat, lng }) {
  const map = useMap();
  const prevRef = useRef(null);
  useEffect(() => {
    if (!lat || !lng) return;
    const key = `${lat},${lng}`;
    if (prevRef.current === key) return;
    prevRef.current = key;
    map.flyTo([lat, lng], 14, { animate: true, duration: 1.2 });
  }, [lat, lng, map]);
  return null;
}

// ── Click handler for location picking ───────────────────────────
function LocationPicker({ onLocationSelect, isSelecting }) {
  useMapEvents({
    click(e) {
      if (isSelecting && onLocationSelect) onLocationSelect(e.latlng);
    },
  });
  return null;
}

// ── Main component ────────────────────────────────────────────────
export default function IssueMap({
  issues = [],
  onLocationSelect,
  isSelecting = false,
  className = '',
  userLat,
  userLng,
}) {
  // Default center: world view — FlyToLocation will move it once coords arrive
  const defaultCenter = [20, 78]; // roughly center of India as a sensible default

  return (
    <div
      className={`relative w-full h-full min-h-[400px] rounded-2xl overflow-hidden
                  border border-gray-200 shadow-lg ${className}`}
    >
      {isSelecting && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000]
                        bg-blue-600 text-white text-xs px-4 py-2 rounded-full
                        shadow-lg font-semibold pointer-events-none animate-pulse">
          Click on the map to pin the exact location
        </div>
      )}

      <MapContainer
        center={defaultCenter}
        zoom={5}
        className="w-full h-full"
        style={{ cursor: isSelecting ? 'crosshair' : 'grab' }}
        // Prevent re-mount on prop changes
        key="main-map"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />

        {/* Fly to user location when it arrives */}
        <FlyToLocation lat={userLat} lng={userLng} />

        {/* User's current location dot */}
        {userLat && userLng && (
          <Marker position={[userLat, userLng]} icon={userLocationIcon}>
            <Popup>
              <div className="p-2 text-xs font-semibold text-blue-700">Your Location</div>
            </Popup>
          </Marker>
        )}

        {/* Issue markers */}
        {issues.map(issue => {
          if (!issue.lat || !issue.lng) return null;
          const color = PRIORITY_COLORS[issue.priority] || PRIORITY_COLORS.Low;
          const label = (issue.priority || 'L')[0];
          return (
            <Marker
              key={issue.id}
              position={[issue.lat, issue.lng]}
              icon={isSelecting ? makeSvgIcon('#2563eb', '+') : makeSvgIcon(color, label)}
            >
              {!isSelecting && (
                <Popup maxWidth={220}>
                  <div className="p-3">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span
                        className="text-[10px] font-bold px-2 py-0.5 rounded-full text-white"
                        style={{ background: color }}
                      >
                        {issue.priority || 'Low'}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        issue.status === 'Resolved' || issue.status === 'Closed'
                          ? 'bg-green-100 text-green-700'
                          : issue.status === 'In Progress'
                          ? 'bg-orange-100 text-orange-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {issue.status}
                      </span>
                    </div>
                    <h3 className="font-bold text-sm text-gray-900 mb-1 leading-snug">
                      {issue.title}
                    </h3>
                    <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed mb-2">
                      {issue.description}
                    </p>
                    <div className="flex items-center justify-between text-[10px] text-gray-400">
                      <span>{issue.categories?.name || 'General'}</span>
                      <span>{new Date(issue.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </Popup>
              )}
            </Marker>
          );
        })}

        <LocationPicker onLocationSelect={onLocationSelect} isSelecting={isSelecting} />
      </MapContainer>
    </div>
  );
}
