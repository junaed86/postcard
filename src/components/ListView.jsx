import React, { useState } from 'react';
import { Box, Typography, Popover } from '@mui/material';

export default function ListView({ data, selectedCardId, onSelectCard }) {
  // Adjusted column proportions to give the stacked date block enough space
  const gridTemplate = "80px 1fr 15% 25%";

  // Popover Anchor States
  const [anchorEl, setAnchorEl] = useState(null);
  const [hoveredCard, setHoveredCard] = useState(null);

  const handlePopoverOpen = (event, card) => {
    setAnchorEl(event.currentTarget);
    setHoveredCard(card);
  };

  const handlePopoverClose = () => {
    setAnchorEl(null);
    setHoveredCard(null);
  };

  const isPopoverOpen = Boolean(anchorEl);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, width: '100%' }}>

      {/* Table Header Row Component */}
      <Box sx={{
        display: 'grid',
        gridTemplateColumns: gridTemplate,
        gap: 2,
        px: 2,
        py: 1,
        borderBottom: '1px solid #e2e8f0',
        alignItems: 'center'
      }}>
        <Typography variant="caption" sx={{ fontWeight: '700', color: '#475569' }}>Image</Typography>
        <Typography variant="caption" sx={{ fontWeight: '700', color: '#475569' }}>Country</Typography>
        <Typography variant="caption" sx={{ fontWeight: '700', color: '#475569' }}>Distance</Typography>
        <Typography variant="caption" sx={{ fontWeight: '700', color: '#475569' }}>Timeline</Typography>
      </Box>

      {/* Dynamic Interactive Rows Box */}
      <Box sx={{
        overflowY: 'auto',
        maxHeight: 'calc(100vh - 280px)',
        pr: 1,
        '&::-webkit-scrollbar': { width: '6px' },
        '&::-webkit-scrollbar-track': { background: 'transparent' },
        '&::-webkit-scrollbar-thumb': { background: '#cbd5e1', borderRadius: '20px' },
        '&::-webkit-scrollbar-thumb:hover': { background: '#94a3b8' }
      }}>
        {data.map((card) => {
          const isSelected = card.id === selectedCardId;

          return (
            <Box
              key={card.id}
              onClick={() => onSelectCard(isSelected ? null : card.id)}
              sx={{
                display: 'grid',
                gridTemplateColumns: gridTemplate,
                gap: 2,
                p: 1.5,
                mb: 1,
                alignItems: 'center',
                borderRadius: '6px',
                cursor: 'pointer',
                border: isSelected ? '1px solid #ef4444' : '1px solid #f1f5f9',
                bgcolor: isSelected ? '#fff1f2' : '#ffffff',
                transition: 'all 0.2s ease',
                '&:hover': {
                  bgcolor: isSelected ? '#fff1f2' : '#f8fafc',
                  borderColor: isSelected ? '#ef4444' : '#cbd5e1',
                }
              }}
            >
              {/* 1. Thumbnail Image Container */}
              <Box 
                onMouseEnter={(e) => handlePopoverOpen(e, card)}
                onMouseLeave={handlePopoverClose}
                sx={{
                  width: '70px',
                  height: '44px',
                  borderRadius: '4px',
                  overflow: 'hidden',
                  bgcolor: '#e2e8f0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '1px solid #cbd5e1',
                  transition: 'transform 0.15s ease',
                  '&:hover': {
                    transform: 'scale(1.03)',
                    borderColor: '#94a3b8'
                  }
                }}
              >
                <img
                  src={`/postcard_images/${card.name}`}
                  alt={card.id}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover'
                  }}
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.parentNode.innerHTML = `<span style="font-size: 9px; color: #94a3b8; font-weight: bold;">🖼️ Void</span>`;
                  }}
                />
              </Box>

              {/* 2. Textual Orientation Paths */}
              <Box sx={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                <Typography variant="body2" sx={{ fontWeight: 600, color: '#1e293b', noWrap: true, fontSize: 12 }}>
                  {card.origin_country}
                </Typography>
                <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 500, fontSize: 11 }}>
                  → {card.receiving_country}
                </Typography>
              </Box>

              {/* 3. Distance Metrics */}
              <Typography variant="body2" sx={{ color: '#334155', fontWeight: 500, fontSize: 12 }}>
                {card.distance?.toLocaleString()} km
              </Typography>

              {/* 4. Dual-Date Stacked Timeline Display */}
              <Box sx={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                <Typography variant="body2" sx={{ color: '#475569', fontWeight: 500, fontSize: 12, whiteSpace: 'nowrap' }}>
                  <span style={{ color: '#94a3b8', fontSize: '11px', fontWeight: 700 }}>S:</span> {card.date_sent}
                </Typography>
                <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 500, fontSize: 12, whiteSpace: 'nowrap' }}>
                  <span style={{ color: '#94a3b8', fontSize: '10px', fontWeight: 700 }}>R:</span> {card.date_received}
                </Typography>
              </Box>

            </Box>
          );
        })}
      </Box>

      {/* Non-blocking Global Hover Popover View Window */}
      <Popover
        id="mouse-over-popover"
        sx={{ pointerEvents: 'none' }}
        open={isPopoverOpen}
        anchorEl={anchorEl}
        anchorOrigin={{ vertical: 'center', horizontal: 'right' }}
        transformOrigin={{ vertical: 'center', horizontal: 'left' }}
        onClose={handlePopoverClose}
        disableRestoreFocus
        slotProps={{
          paper: {
            sx: {
              p: 0.5,
              ml: 1.5,
              bgcolor: '#ffffff',
              boxShadow: '0 10px 25px -5px rgba(0,0,0,0.15), 0 8px 10px -6px rgba(0,0,0,0.1)',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
              overflow: 'hidden'
            }
          }
        }}
      >
        {hoveredCard && (
          <Box sx={{ width: '280px', height: '180px', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#f8fafc' }}>
            <img
              src={`/postcard_images/${hoveredCard.name}`}
              alt="Preview"
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.parentNode.innerHTML = `<span style="font-size: 12px; color: #94a3b8; font-weight: 600;">🖼️ Image Not Found</span>`;
              }}
            />
          </Box>
        )}
      </Popover>
    </Box>
  );
}