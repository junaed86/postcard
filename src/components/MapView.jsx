import React, { useRef, useEffect, useState } from 'react';
import { Typography, Box, Button, Chip } from '@mui/material';

const COUNTRY_COORDINATES = {
  "UZ": { lat: 41.3775, lng: 64.5853, name: "Uzbekistan" },
  "NL": { lat: 52.1326, lng: 5.2913, name: "Netherlands" },
  "LV": { lat: 56.8796, lng: 24.6032, name: "Latvia" },
  "AT": { lat: 47.5162, lng: 14.5501, name: "Austria" },
  "BR": { lat: -14.2350, lng: -51.9253, name: "Brazil" },
  "DE": { lat: 51.1657, lng: 10.4515, name: "Germany" },
  "US": { lat: 37.0902, lng: -95.7129, name: "United States" },
  "RU": { lat: 61.5240, lng: 105.3188, name: "Russia" },
  "FR": { lat: 46.2276, lng: 2.2137, name: "France" },
  "GB": { lat: 55.3781, lng: -3.4360, name: "United Kingdom" },
  "CN": { lat: 35.8617, lng: 104.1954, name: "China" },
  "JP": { lat: 36.2048, lng: 138.2529, name: "Japan" },
  "IN": { lat: 20.5937, lng: 78.9629, name: "India" },
  "FI": { lat: 61.9241, lng: 25.7482, name: "Finland" },
  "BY": { lat: 53.7098, lng: 27.9534, name: "Belarus" },
  "UA": { lat: 48.3794, lng: 31.1656, name: "Ukraine" },
  "PL": { lat: 51.9194, lng: 19.1451, name: "Poland" },
  "CA": { lat: 56.1304, lng: -106.3468, name: "Canada" },
  "AU": { lat: -25.2744, lng: 133.7751, name: "Australia" },
  "IT": { lat: 41.8719, lng: 12.5674, name: "Italy" },
  "ES": { lat: 40.4637, lng: -3.7492, name: "Spain" },
  "TW": { lat: 23.6978, lng: 120.9605, name: "Taiwan" },
  "HK": { lat: 22.3193, lng: 114.1694, name: "Hong Kong" },
  "ZA": { lat: -30.5595, lng: 22.9375, name: "South Africa" },
  "VE": { lat: 6.4238, lng: -66.5897, name: "Venezuela" },
  "VG": { lat: 18.4207, lng: -64.6399, name: "British Virgin Islands" }
};

export default function MapView({ data, selectedCardId }) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const mapImageRef = useRef(null);

  const [transform, setTransform] = useState({ scale: 1, x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [mapLoaded, setMapLoaded] = useState(false);

  const macroColors = { 0: '#f43f5e', 1: '#10b981', 2: '#3b82f6' };

  // Expanded multi-topic color tokens mapping sub-categories
  const subClusterColors = {
    "0_0": "#16a34a", // Nature -> Forests (Green)
    "0_1": "#0d9488", // Nature -> Mountains (Teal)
    "1_0": "#ea580c", // Architecture -> Historical (Orange)
    "1_1": "#ca8a04", // Architecture -> Modern (Yellow)
    "2_0": "#1d4ed8", // Coastline -> Beach (Deep Blue)
  };

  useEffect(() => {
    const img = new Image();
    img.src = 'https://upload.wikimedia.org/wikipedia/commons/8/83/Equirectangular_projection_SW.jpg';
    img.onload = () => {
      mapImageRef.current = img;
      setMapLoaded(true);
    };
  }, []);

  const handleReset = () => setTransform({ scale: 1, x: 0, y: 0 });

  const handleWheel = (e) => {
    e.preventDefault();
    const zoomIntensity = 0.1;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const wheelX = (mouseX - transform.x) / transform.scale;
    const wheelY = (mouseY - transform.y) / transform.scale;

    const zoomFactor = e.deltaY < 0 ? (1 + zoomIntensity) : (1 - zoomIntensity);
    const nextScale = Math.max(1, Math.min(transform.scale * zoomFactor, 12));

    setTransform({ scale: nextScale, x: mouseX - wheelX * nextScale, y: mouseY - wheelY * nextScale });
  };

  const handleMouseDown = (e) => {
    if (e.button !== 0) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - transform.x, y: e.clientY - transform.y });
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    setTransform(prev => ({ ...prev, x: e.clientX - dragStart.x, y: e.clientY - dragStart.y }));
  };

  const handleMouseUp = () => setIsDragging(false);

  const projectPoints = (lat, lng, width, height) => {
    const x = ((lng + 180) * (width / 360));
    const y = ((90 - lat) * (height / 180));
    return { x, y };
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !data) return;

    const ctx = canvas.getContext('2d');
    const width = containerRef.current.clientWidth;
    const height = 340;

    canvas.width = width;
    canvas.height = height;
    ctx.clearRect(0, 0, width, height);

    ctx.save();
    ctx.translate(transform.x, transform.y);
    ctx.scale(transform.scale, transform.scale);

    if (mapImageRef.current) {
      ctx.globalAlpha = 0.35;
      ctx.drawImage(mapImageRef.current, 0, 0, width, height);
    }

    const isDeepZoomActive = transform.scale > 2.5;
    const activeCard = data.find((c) => c.id === selectedCardId);

    // LAYER 1: Background Paths
    data.forEach((card) => {
      if (card.id === selectedCardId) return;

      const origin = COUNTRY_COORDINATES[card.origin_iso];
      const target = COUNTRY_COORDINATES[card.receiving_iso];
      if (!origin || !target) return;

      const pStart = projectPoints(origin.lat, origin.lng, width, height);
      const pEnd = projectPoints(target.lat, target.lng, width, height);

      ctx.beginPath();
      ctx.moveTo(pStart.x, pStart.y);

      const midX = (pStart.x + pEnd.x) / 2;
      const midY = (pStart.y + pEnd.y) / 2 - 35;
      ctx.quadraticCurveTo(midX, midY, pEnd.x, pEnd.y);

      // Resolve sub-topic colors dynamically based on zoom scale
      let dynamicColor = macroColors[card.cluster_id];
      if (isDeepZoomActive && card.sub_cluster_id !== undefined) {
        const subKey = `${card.cluster_id}_${card.sub_cluster_id}`;
        dynamicColor = subClusterColors[subKey] || dynamicColor;
      }

      ctx.strokeStyle = dynamicColor || '#94a3b8';

      const isOutlier = card.travel_days > 120;
      if (isOutlier) {
        ctx.lineWidth = 2.2 / transform.scale;
        ctx.setLineDash([4 / transform.scale, 4 / transform.scale]);
        ctx.globalAlpha = 0.75;
      } else {
        ctx.lineWidth = 1.6 / transform.scale;
        ctx.setLineDash([]);
        ctx.globalAlpha = isDeepZoomActive ? 0.60 : 0.45;
      }
      ctx.stroke();
    });

    ctx.setLineDash([]);

    // LAYER 2: Foreground Selection Arc
    if (activeCard) {
      const origin = COUNTRY_COORDINATES[activeCard.origin_iso];
      const target = COUNTRY_COORDINATES[activeCard.receiving_iso];

      if (origin && target) {
        const pStart = projectPoints(origin.lat, origin.lng, width, height);
        const pEnd = projectPoints(target.lat, target.lng, width, height);

        const midX = (pStart.x + pEnd.x) / 2;
        const midY = (pStart.y + pEnd.y) / 2 - 50;

        ctx.globalAlpha = 1.0;
        let activeThemeColor = macroColors[activeCard.cluster_id];
        if (isDeepZoomActive && activeCard.sub_cluster_id !== undefined) {
          const subKey = `${activeCard.cluster_id}_${activeCard.sub_cluster_id}`;
          activeThemeColor = subClusterColors[subKey] || activeThemeColor;
        }

        ctx.beginPath();
        ctx.moveTo(pStart.x, pStart.y);
        ctx.quadraticCurveTo(midX, midY, pEnd.x, pEnd.y);
        ctx.strokeStyle = activeThemeColor;
        ctx.lineWidth = 8 / transform.scale;
        ctx.globalAlpha = 0.35;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(pStart.x, pStart.y);
        ctx.quadraticCurveTo(midX, midY, pEnd.x, pEnd.y);
        ctx.strokeStyle = activeThemeColor;
        ctx.lineWidth = 3 / transform.scale;
        ctx.globalAlpha = 1.0;
        ctx.stroke();

        // Terminal pins
        ctx.beginPath();
        ctx.arc(pStart.x, pStart.y, 5 / transform.scale, 0, 2 * Math.PI);
        ctx.fillStyle = activeThemeColor;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5 / transform.scale;
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(pEnd.x, pEnd.y, 5 / transform.scale, 0, 2 * Math.PI);
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5 / transform.scale;
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#0f172a';
        ctx.font = `bold ${Math.max(8, 11 / transform.scale)}px sans-serif`;

        const textOffset = 6 / transform.scale;
        const originTextX = pStart.x > width - 180 ? pStart.x - (120 / transform.scale) : pStart.x + textOffset;
        const targetTextX = pEnd.x > width - 180 ? pEnd.x - (120 / transform.scale) : pEnd.x + textOffset;

        ctx.fillText(activeCard.origin_country, originTextX, pStart.y + (2 / transform.scale));
        ctx.fillText(activeCard.receiving_country, targetTextX, pEnd.y + (2 / transform.scale));

        if (activeCard.travel_days > 120) {
          ctx.fillStyle = '#ef4444';
          ctx.font = `bold ${Math.max(8, 10 / transform.scale)}px sans-serif`;
          ctx.fillText(`⚠️ Outlier Delay: ${activeCard.travel_days} Days`, pStart.x, pStart.y - (10 / transform.scale));
        }
      }
    }

    ctx.restore();
  }, [data, transform, selectedCardId, mapLoaded]);

  return (
    <Box ref={containerRef} sx={{ width: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#1e293b' }}>Map View</Typography>
          {transform.scale > 2.5 && (
            <Chip label="Hierarchical Sub-Topics Unlocked" size="small" sx={{ bgcolor: '#eff6ff', color: '#1e40af', fontWeight: 600, fontSize: '10px', height: '20px' }} />
          )}
        </Box>
        <Button size="small" variant="outlined" onClick={handleReset} sx={{ textTransform: 'none', fontSize: '11px', fontWeight: 600, color: '#64748b' }}>Reset</Button>
      </Box>
      <canvas ref={canvasRef} onWheel={handleWheel} onMouseDown={handleMouseDown} onMouseMove={handleMouseMove} onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp} style={{ cursor: isDragging ? 'grabbing' : 'grab', width: '100%', height: '340px', backgroundColor: '#fafafa', borderRadius: '8px', border: '1px solid #e2e8f0' }} />
    </Box>
  );
}