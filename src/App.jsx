import React, { useState, useMemo } from 'react';
import { Box, Typography, CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import FilterPanel from './components/FilterPanel';
import ListView from './components/ListView';
import ClusterView from './components/ClusterView';
import MapView from './components/MapView';
import postcards from '../public/data/postcards.json';


const appTheme = createTheme({
  typography: {
    fontFamily: '"Inter", "SF Pro Display", "-apple-system", BlinkMacSystemFont, sans-serif',
  },
});

export default function App() {
  const [selectedCardId, setSelectedCardId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('All');
  const [maxDistance, setMaxDistance] = useState(20000);

  const filteredPostcards = useMemo(() => {
    return postcards.filter(card => {
      const matchesSearch =
        (card?.cluster_label?.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (card?.origin_country?.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (card?.receiving_country?.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCountry =
        selectedCountry === 'All' ||
        card.origin_country === selectedCountry ||
        card.receiving_country === selectedCountry;

      const targetDistance = card.distance !== undefined ? card.distance : 0;
      const matchesDistance = targetDistance <= maxDistance;

      return matchesSearch && matchesCountry && matchesDistance;
    });
  }, [searchQuery, selectedCountry, maxDistance]);

  const limitedListData = useMemo(() => {
    return filteredPostcards.slice(0, 200);
  }, [filteredPostcards]);

  return (
    <ThemeProvider theme={appTheme}>
      <CssBaseline />
      <Box sx={{
        bgcolor: '#f8fafc',
        height: '100vh',
        width: '100vw',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}>

        {/* Modernized Full-Width Top Navigation Bar */}
        <Box sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          px: 3,
          py: 1.5,
          bgcolor: '#0f172a',
          color: '#ffffff',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
          zIndex: 10,
          width: '100%'
        }}>
          <Typography variant="h6" component="h1" sx={{ fontWeight: 800, letterSpacing: '-0.5px', fontSize: '1.2rem' }}>
            POSTCROSSING <span style={{ color: '#38bdf8', fontWeight: 400 }}></span>
          </Typography>
          <Typography variant="caption" sx={{ color: '#94a3b8', fontWeight: 600, bgcolor: '#1e293b', px: 2, py: 0.75, borderRadius: '20px', border: '1px solid #334155' }}>
            Visual Analytics Project • {filteredPostcards.length.toLocaleString()} Cards
          </Typography>
        </Box>

        {/* Full-Bleed Grid Layout Workspace Layout */}
        <Box sx={{
          display: 'grid',
          // INCREASE THE WIDTH HERE (e.g., change '360px' to '440px')
          gridTemplateColumns: { md: '440px 1fr' },
          gap: 2.5,
          p: 2.5,
          flexGrow: 1,
          width: '100%',
          height: 'calc(100vh - 58px)',
          overflow: 'hidden',
          boxSizing: 'border-box'
        }}>

          {/* Left Column: Fixed UI Controllers & Data List */}
          <Box sx={{
            bgcolor: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
            p: 2,
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
            height: '100%',
            overflow: 'hidden'
          }}>
            <FilterPanel
              searchQuery={searchQuery} setSearchQuery={setSearchQuery}
              selectedCountry={selectedCountry} setSelectedCountry={setSelectedCountry}
              maxDistance={maxDistance} setMaxDistance={setMaxDistance}
            />
            <ListView
              data={limitedListData}
              selectedCardId={selectedCardId}
              onSelectCard={setSelectedCardId}
            />
          </Box>

          {/* Right Column: Premium High-Dimension Visualization Canvas Spaces */}
          <Box sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 2.5,
            height: '100%',
            overflowY: 'auto',
            pr: 0.5,
            '&::-webkit-scrollbar': { width: '6px' },
            '&::-webkit-scrollbar-track': { background: 'transparent' },
            '&::-webkit-scrollbar-thumb': { background: '#cbd5e1', borderRadius: '20px' }
          }}>

            {/* M2 Canvas Card Container */}
            <Box sx={{
              minHeight: '440px',
              bgcolor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
              p: 2.5,
              display: 'flex',
              flexDirection: 'column'
            }}>
              <ClusterView
                data={filteredPostcards}
                selectedCardId={selectedCardId}
                onSelectCard={setSelectedCardId}
              />
            </Box>

            {/* M3 Canvas Card Container */}
            <Box sx={{
              minHeight: '440px',
              bgcolor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.05)',
              p: 2.5,
              display: 'flex',
              flexDirection: 'column'
            }}>
              <MapView
                data={filteredPostcards}
                selectedCardId={selectedCardId}
              />
            </Box>

          </Box>
        </Box>
      </Box>
    </ThemeProvider>
  );
}