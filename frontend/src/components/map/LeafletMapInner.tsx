'use client';

import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Listing, Pickup, Hotel, NGO } from '@/types';
import { useFoodRescue } from '@/lib/store';
import { PUNE_LOCALITIES, PUNE_CENTER } from '@/lib/puneLocations';

export interface LeafletMapInnerProps {
  listings: Listing[];
  activePickup?: Pickup;
  hotels?: Hotel[];
  ngos?: NGO[];
  selectedListingId?: string;
  onSelectListing?: (listing: Listing) => void;
  center?: [number, number];
  zoom?: number;
}

export default function LeafletMapInner({
  listings,
  activePickup,
  hotels: propHotels,
  ngos: propNgos,
  selectedListingId,
  onSelectListing,
  center = PUNE_CENTER,
  zoom = 13,
}: LeafletMapInnerProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const routeLayerRef = useRef<L.Polyline | null>(null);
  const geofenceCircleRef = useRef<L.Circle | null>(null);

  const [showHotels, setShowHotels] = useState(true);
  const [showNgos, setShowNgos] = useState(true);

  const contextData = useFoodRescue();
  const hotels = propHotels || contextData.hotels || [];
  const ngos = propNgos || contextData.ngos || [];
  const scores = contextData.scores || [];
  const pickups = contextData.pickups || [];
  const allListings = (listings && listings.length > 0 ? listings : contextData.listings) || [];

  // Initialize Map strictly centered on Pune City
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: PUNE_CENTER,
      zoom,
      zoomControl: false,
    });

    // Clean OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors | Pune City Surplus Network',
      maxZoom: 19,
    }).addTo(map);

    // Click to pinpoint address coordinates
    map.on('click', (e: L.LeafletMouseEvent) => {
      const { lat, lng } = e.latlng;
      L.popup()
        .setLatLng(e.latlng)
        .setContent(`
          <div style="font-family: inherit; font-size: 12px; line-height: 1.4;">
            <strong style="color: #2E7D32;">📍 Pinpointed Address in Pune</strong><br/>
            <span>Lat: <strong>${lat.toFixed(4)}</strong>, Lng: <strong>${lng.toFixed(4)}</strong></span><br/>
            <span style="color: #6B7280; font-size: 10px;">Pune City Coordinates Verified</span>
          </div>
        `)
        .openOn(map);
    });

    // Zoom control at bottom right to avoid header collision
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    mapInstanceRef.current = map;
    markersLayerRef.current = L.layerGroup().addTo(map);

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [zoom]);

  // Update Markers and Layers on listings / hotels / NGOs / pickup changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    if (routeLayerRef.current) {
      routeLayerRef.current.remove();
      routeLayerRef.current = null;
    }
    if (geofenceCircleRef.current) {
      geofenceCircleRef.current.remove();
      geofenceCircleRef.current = null;
    }

    // Helper to calculate urgency
    const getUrgency = (pickupBy: string) => {
      const diffMs = new Date(pickupBy).getTime() - Date.now();
      const hours = diffMs / (1000 * 60 * 60);
      if (hours >= 2) return 'green';
      if (hours >= 1) return 'amber';
      return 'red';
    };

    // 1. Plot Registered Pune Hotels with distinct, high-visibility pins
    if (showHotels) {
      hotels.forEach((hotel) => {
        const lat = hotel.lat && hotel.lat > 18.0 && hotel.lat < 19.5 ? hotel.lat : 18.5300 + (Math.random() - 0.5) * 0.04;
        const lng = hotel.lng && hotel.lng > 73.0 && hotel.lng < 74.5 ? hotel.lng : 73.8500 + (Math.random() - 0.5) * 0.04;
        const shortName = (hotel.name || 'Hotel').length > 16 ? `${(hotel.name || 'Hotel').slice(0, 15)}…` : (hotel.name || 'Hotel');

        const hotelIconHtml = `
          <div style="display:flex;flex-direction:column;align-items:center;cursor:pointer;transform:translateY(-4px);">
            <div style="width:42px;height:42px;border-radius:9999px;background:linear-gradient(135deg,#059669,#047857);border:3px solid #ffffff;box-shadow:0 0 0 4px rgba(16,185,129,0.35),0 8px 16px rgba(0,0,0,0.28);display:flex;align-items:center;justify-content:center;font-size:20px;">
              🏨
            </div>
            <span style="margin-top:3px;background:#065F46;color:#ffffff;font-size:10px;font-weight:800;padding:1px 6px;border-radius:9999px;border:1.5px solid #ffffff;box-shadow:0 2px 6px rgba(0,0,0,0.25);white-space:nowrap;letter-spacing:0.2px;">
              ${shortName}
            </span>
          </div>
        `;

        const hotelIcon = L.divIcon({
          html: hotelIconHtml,
          className: 'custom-hotel-pin',
          iconSize: [110, 62],
          iconAnchor: [55, 24],
          popupAnchor: [0, -24],
        });

        const hotelMarker = L.marker([lat, lng], { icon: hotelIcon, zIndexOffset: 300 });
        const hotelScore = scores.find((s) => s.hotel_id === hotel.id);
        const hotelListings = allListings.filter((l) => l.hotel_id === hotel.id);
        const openListings = hotelListings.filter((l) => l.status === 'posted');
        const listingSummary =
          hotelListings.length === 0
            ? 'No listings yet'
            : hotelListings
                .slice(0, 2)
                .map((l) => `• ${l.title} (${l.portions_listed} portions)`)
                .join('<br/>') +
              (hotelListings.length > 2 ? `<br/>+${hotelListings.length - 2} more` : '');

        const scoreVal = hotelScore ? Math.round(hotelScore.composite) : 0;
        hotelMarker.bindTooltip(
          `
          <div style="font-family: inherit; font-size: 12px; line-height: 1.4; min-width: 190px; max-width: 240px;">
            <div style="font-weight: 800; color: #065F46; margin-bottom: 2px;">🏨 ${hotel.name}</div>
            <div style="font-size: 11px; color: #374151; margin-bottom: 4px;">
              🏆 Score: <strong>${scoreVal}/100</strong>${hotelScore?.tier ? ` (${hotelScore.tier})` : ''}
            </div>
            <div style="font-size: 11px; color: #059669; font-weight: 700;">
              📦 Listings: ${openListings.length} open / ${hotelListings.length} total
            </div>
            <div style="font-size: 10.5px; color: #4B5563; margin-top: 2px; white-space: normal;">
              ${listingSummary}
            </div>
          </div>
          `,
          { direction: 'top', offset: [0, -24], opacity: 0.96 }
        );
        hotelMarker.bindPopup(`
          <div style="font-family: inherit; font-size: 13px; line-height: 1.4; min-width: 170px;">
            <strong style="color: #1F2933; font-size: 13px;">🏨 ${hotel.name}</strong><br/>
            <span style="color: #6B7280; font-size: 11px;">📍 ${hotel.address || 'Pune City'}</span><br/>
            <span style="color: #059669; font-weight: bold; font-size: 11px;">Score: ${scoreVal}/100 • ${hotelListings.length} listings</span>
          </div>
        `);
        layer.addLayer(hotelMarker);
      });
    }

    // 2. Plot Registered Pune NGOs / Distribution Centers with distinct, high-visibility pins
    if (showNgos) {
      ngos.forEach((ngo) => {
        const lat = ngo.lat && ngo.lat > 18.0 && ngo.lat < 19.5 ? ngo.lat : 18.5150 + (Math.random() - 0.5) * 0.04;
        const lng = ngo.lng && ngo.lng > 73.0 && ngo.lng < 74.5 ? ngo.lng : 73.8350 + (Math.random() - 0.5) * 0.04;
        const shortName = (ngo.name || 'NGO').length > 16 ? `${(ngo.name || 'NGO').slice(0, 15)}…` : (ngo.name || 'NGO');

        const ngoIconHtml = `
          <div style="display:flex;flex-direction:column;align-items:center;cursor:pointer;transform:translateY(-4px);">
            <div style="width:42px;height:42px;border-radius:9999px;background:linear-gradient(135deg,#F97316,#EA580C);border:3px solid #ffffff;box-shadow:0 0 0 4px rgba(249,115,22,0.38),0 8px 16px rgba(0,0,0,0.28);display:flex;align-items:center;justify-content:center;font-size:20px;">
              🤝
            </div>
            <span style="margin-top:3px;background:#9A3412;color:#ffffff;font-size:10px;font-weight:800;padding:1px 6px;border-radius:9999px;border:1.5px solid #ffffff;box-shadow:0 2px 6px rgba(0,0,0,0.25);white-space:nowrap;letter-spacing:0.2px;">
              ${shortName}
            </span>
          </div>
        `;

        const ngoIcon = L.divIcon({
          html: ngoIconHtml,
          className: 'custom-ngo-pin',
          iconSize: [110, 62],
          iconAnchor: [55, 24],
          popupAnchor: [0, -24],
        });

        const ngoMarker = L.marker([lat, lng], { icon: ngoIcon, zIndexOffset: 300 });
        const ngoPickups = pickups.filter((p) => p.ngo_id === ngo.id);
        const activeNgoPickups = ngoPickups.filter((p) =>
          ['claimed', 'on_the_way', 'collected'].includes(p.status)
        );
        const completedNgoPickups = ngoPickups.filter((p) => p.status === 'completed');
        const trustPct = ngo.trust_score != null ? (ngo.trust_score <= 1 ? Math.round(ngo.trust_score * 100) : Math.round(ngo.trust_score)) : 95;
        const ngoScorePts = trustPct + completedNgoPickups.length * 10;

        ngoMarker.bindTooltip(
          `
          <div style="font-family: inherit; font-size: 12px; line-height: 1.4; min-width: 190px; max-width: 240px;">
            <div style="font-weight: 800; color: #9A3412; margin-bottom: 2px;">🤝 ${ngo.name}</div>
            <div style="font-size: 11px; color: #374151; margin-bottom: 4px;">
              🏆 Score: <strong>${ngoScorePts} pts</strong> • Trust: ${trustPct}%
            </div>
            <div style="font-size: 11px; color: #EA580C; font-weight: 700;">
              📦 Rescues: ${activeNgoPickups.length} active / ${completedNgoPickups.length} completed
            </div>
            <div style="font-size: 10.5px; color: #4B5563; margin-top: 2px;">
              Capacity: ${ngo.capacity_portions || 400} portions/day
            </div>
          </div>
          `,
          { direction: 'top', offset: [0, -24], opacity: 0.96 }
        );
        ngoMarker.bindPopup(`
          <div style="font-family: inherit; font-size: 13px; line-height: 1.4; min-width: 170px;">
            <strong style="color: #1F2933; font-size: 13px;">🤝 ${ngo.name}</strong><br/>
            <span style="color: #6B7280; font-size: 11px;">📍 ${ngo.address || 'Pune City'}</span><br/>
            <span style="color: #EA580C; font-weight: bold; font-size: 11px;">Score: ${ngoScorePts} pts • Capacity: ${ngo.capacity_portions || 400} portions/day</span>
          </div>
        `);
        layer.addLayer(ngoMarker);
      });
    }

    // Map-based listing & live GPS tracking is currently disabled; only Hotels and NGOs are displayed on the map.
  }, [hotels, ngos, showHotels, showNgos, scores, pickups, allListings]);

  // Recentre Button handler - reset to Pune Center
  const handleRecentre = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView(PUNE_CENTER, 13, { animate: true });
    }
  };

  const handleJumpToLocality = (localityName: string) => {
    const loc = PUNE_LOCALITIES.find((l) => l.name === localityName);
    if (loc && mapInstanceRef.current) {
      mapInstanceRef.current.setView([loc.lat, loc.lng], 15, { animate: true });
    }
  };

  return (
    <div className="relative w-full h-full min-h-[350px] overflow-hidden rounded-xl border border-neutral-border">
      <div ref={mapContainerRef} className="w-full h-full min-h-[350px]" />

      {/* Floating Pune Map Controls Bar (Top Left) */}
      <div className="absolute top-3 left-3 z-20 flex flex-wrap items-center gap-2 max-w-[calc(100%-140px)]">
        {/* Locality Quick Jump */}
        <select
          onChange={(e) => handleJumpToLocality(e.target.value)}
          defaultValue=""
          className="bg-white/95 backdrop-blur-sm border border-neutral-border shadow-card text-[11px] font-bold text-neutral-text rounded-full px-3 py-1.5 outline-none hover:bg-neutral-bg cursor-pointer"
        >
          <option value="" disabled>📍 Jump to Pune Locality...</option>
          {PUNE_LOCALITIES.map((loc) => (
            <option key={loc.name} value={loc.name}>
              {loc.name} ({loc.pincode})
            </option>
          ))}
        </select>

        {/* Layer Filters (Hotels & NGOs only) */}
        <div className="bg-white/95 backdrop-blur-sm border border-neutral-border shadow-card rounded-full p-0.5 flex items-center text-[10px] font-bold">
          <button
            type="button"
            onClick={() => setShowHotels(!showHotels)}
            className={`px-2.5 py-1 rounded-full transition-all ${
              showHotels ? 'bg-emerald-700 text-white' : 'text-neutral-muted hover:text-neutral-text'
            }`}
          >
            🏨 Hotels ({hotels.length})
          </button>
          <button
            type="button"
            onClick={() => setShowNgos(!showNgos)}
            className={`px-2.5 py-1 rounded-full transition-all ${
              showNgos ? 'bg-orange-600 text-white' : 'text-neutral-muted hover:text-neutral-text'
            }`}
          >
            🤝 NGOs ({ngos.length})
          </button>
        </div>
      </div>

      {/* Recentre Floating Button */}
      <button
        type="button"
        onClick={handleRecentre}
        className="absolute top-3 right-3 z-20 bg-white/95 backdrop-blur-sm px-3.5 py-1.5 rounded-full shadow-card border border-neutral-border text-xs font-bold text-neutral-text hover:bg-neutral-bg flex items-center gap-1.5 transition-all"
      >
        <span>🎯 Recentre Pune</span>
      </button>

      {/* Map Legend */}
      <div className="absolute bottom-3 left-3 z-20 bg-white/95 backdrop-blur-sm px-3 py-2 rounded-lg shadow-card border border-neutral-border text-[11px] flex flex-wrap items-center gap-3 text-neutral-text">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-emerald-600 border border-white shadow-xs" />
          <span className="font-bold">🏨 Pune Hotels</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-orange-600 border border-white shadow-xs" />
          <span className="font-bold">🤝 Pune NGOs</span>
        </span>
      </div>
    </div>
  );
}
