import React, { useRef, useEffect, useState } from 'react';
import { Box, Typography, Button, Chip } from '@mui/material';

export default function ClusterView({ data, selectedCardId, onSelectCard }) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  
  const [transform, setTransform] = useState({ scale: 1, x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [hasDragged, setHasDragged] = useState(false); // Separates drag panning from precise target clicking
  const [renderTrigger, setRenderTrigger] = useState(0);

  const clusterColors = {
    0: '#f43f5e', // Nature Topic (Rose)
    1: '#10b981', // City Architecture (Emerald)
    2: '#3b82f6'  // Beach & Coastline (Blue)
  };

  const imageCache = useRef({});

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
    const nextScale = Math.max(0.8, Math.min(transform.scale * zoomFactor, 15));

    setTransform({
      scale: nextScale,
      x: mouseX - wheelX * nextScale,
      y: mouseY - wheelY * nextScale
    });
  };

  const handleMouseDown = (e) => {
    if (e.button !== 0) return; 
    setIsDragging(true);
    setHasDragged(false);
    setDragStart({ x: e.clientX - transform.x, y: e.clientY - transform.y });
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return; 
    setHasDragged(true);
    setTransform(prev => ({
      ...prev,
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    }));
  };

  const handleMouseUp = (e) => {
    setIsDragging(false);
    
    // If the user was panning, abort selection logic
    if (hasDragged) return;

    // Handle interactive on-demand click exploration
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    // Translate click positions back to matrix coordinates
    const transformedX = (clickX - transform.x) / transform.scale;
    const transformedY = (clickY - transform.y) / transform.scale;

    const width = canvas.width;
    const height = canvas.height;
    const isSemanticZoomActive = transform.scale > 3.5;

    let targetCardId = null;
    let closestDistance = isSemanticZoomActive ? 24 : 10; // Interactive hit-box radius boundaries

    data.forEach((card) => {
      const cx = card.x_2d * (width - 100) + 50;
      const cy = card.y_2d * (height - 100) + 50;
      
      const distance = Math.hypot(cx - transformedX, cy - transformedY);
      if (distance < closestDistance) {
        closestDistance = distance;
        targetCardId = card.id;
      }
    });

    // Fire matching selection state up to central dashboard control hub
    onSelectCard(targetCardId === selectedCardId ? null : targetCardId);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    const width = containerRef.current.clientWidth || 600;
    const height = 360; 
    canvas.width = width;
    canvas.height = height;

    ctx.clearRect(0, 0, width, height);
    ctx.save();
    
    ctx.translate(transform.x, transform.y);
    ctx.scale(transform.scale, transform.scale);

    const isSemanticZoomActive = transform.scale > 3.5;

    data.forEach((card) => {
      const cx = card.x_2d * (width - 100) + 50;
      const cy = card.y_2d * (height - 100) + 50;
      const isSelected = card.id === selectedCardId;

      if (isSemanticZoomActive) {
        const imgSize = 28 / transform.scale; 
        
        if (!imageCache.current[card.id]) {
          const img = new Image();
          img.src = `/postcard_images/${card.name}`;
          img.onload = () => {
            imageCache.current[card.id] = img;
            setRenderTrigger(prev => prev + 1); 
          };
          imageCache.current[card.id] = "LOADING"; 
        }

        const cachedImg = imageCache.current[card.id];
        if (cachedImg && cachedImg !== "LOADING") {
          ctx.drawImage(cachedImg, cx - imgSize, cy - (imgSize * 0.7), imgSize * 2, imgSize * 1.4);
          if (isSelected) {
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 3 / transform.scale;
            ctx.strokeRect(cx - imgSize, cy - (imgSize * 0.7), imgSize * 2, imgSize * 1.4);
          }
        } else {
          ctx.fillStyle = clusterColors[card.cluster_id] || '#cbd5e1';
          ctx.fillRect(cx - imgSize, cy - (imgSize * 0.7), imgSize * 2, imgSize * 1.4);
        }
      } else {
        ctx.beginPath();
        ctx.arc(cx, cy, isSelected ? 7 : 3.5, 0, 2 * Math.PI);
        ctx.fillStyle = clusterColors[card.cluster_id] || '#94a3b8';
        ctx.fill();
        
        if (isSelected) {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.stroke();
          
          ctx.beginPath();
          ctx.arc(cx, cy, 10, 0, 2 * Math.PI);
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }
    });

    ctx.restore();
  }, [data, transform, selectedCardId, renderTrigger]);

  return (
    <Box ref={containerRef} sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Sleek Tool Action Header Panel */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#1e293b' }}>
            Cluster View
          </Typography>
          {transform.scale > 3.5 && (
            <Chip 
              label="Preview Mode Active" 
              size="small" 
              sx={{ bgcolor: '#e0f2fe', color: '#0369a1', fontWeight: 600, fontSize: '10px', height: '20px' }} 
            />
          )}
        </Box>
        <Button 
          size="small" 
          variant="outlined" 
          onClick={handleReset} 
          sx={{ textTransform: 'none', fontSize: '11px', fontWeight: 600, color: '#64748b', '&:hover': { color: '#0f172a' } }}
        >
          Reset
        </Button>
      </Box>

      {/* Canvas Layer */}
      <canvas
        ref={canvasRef}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={() => setIsDragging(false)}
        style={{
          cursor: isDragging ? 'grabbing' : 'grab',
          width: '100%',
          height: '360px',
          backgroundColor: '#f8fafc',
          borderRadius: '8px',
          border: '1px solid #e2e8f0'
        }}
      />

      {/* Categories Legend Footer */}
      <Box sx={{ display: 'flex', gap: 3, justifyContent: 'center', mt: 2 }}>
        <Typography variant="caption" sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 600, color: '#475569' }}>
          <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#f43f5e' }} /> Nature
        </Typography>
        <Typography variant="caption" sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 600, color: '#475569' }}>
          <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#10b981' }} /> Architecture
        </Typography>
        <Typography variant="caption" sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 600, color: '#475569' }}>
          <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#3b82f6' }} /> Beach & Coast
        </Typography>
      </Box>
    </Box>
  );
}