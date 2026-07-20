import React from 'react';
import { Paper, TextField, Select, MenuItem, Slider, FormControl, InputLabel, Box, Typography } from '@mui/material';

export default function FilterPanel({
  searchQuery,
  setSearchQuery,
  selectedCountry,
  setSelectedCountry,
  maxDistance,
  setMaxDistance
}) {

  // Real layout ISO options based on your dataset profile 
  const countryOptions = [
    { code: 'All', label: 'All Countries' },
    { code: 'Uzbekistan', label: 'UZ - Uzbekistan' },
    { code: 'Netherlands', label: 'NL - Netherlands' },
    { code: 'Latvia', label: 'LV - Latvia' },
    { code: 'Austria', label: 'AT - Austria' },
    { code: 'Germany', label: 'DE - Germany' },
  ];

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        w: '100%'
      }}
    >
      <Typography variant="subtitle2" sx={{ color: '#0f172a', fontWeight: 700, fontSize: '13px', letterSpacing: '-0.2px' }}>
        Filters
      </Typography>

      {/* Search Input Box */}
      <TextField
        fullWidth
        size="small"
        placeholder="Search by country..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        sx={{
          input: { color: '#0f172a', fontSize: '13px' },
          '& .MuiOutlinedInput-root': {
            bgcolor: '#ffffff',
            borderRadius: '8px',
            '& fieldset': { borderColor: '#e2e8f0' },
            '&:hover fieldset': { borderColor: '#94a3b8' },
            '&.Mui-focused fieldset': { borderColor: '#0f172a', borderWidth: '1.5px' }
          }
        }}
      />

      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
        {/* Country Selector Dropdown */}
        <FormControl size="small" sx={{ flex: 1 }}>
          <InputLabel id="country-label" sx={{ color: '#64748b', fontSize: '13px', '&.Mui-focused': { color: '#0f172a' } }}>Country</InputLabel>
          <Select
            labelId="country-label"
            label="Country"
            value={selectedCountry}
            onChange={(e) => setSelectedCountry(e.target.value)}
            sx={{
              color: '#0f172a',
              bgcolor: '#ffffff',
              fontSize: '13px',
              borderRadius: '8px',
              '.MuiOutlinedInput-notchedOutline': { borderColor: '#e2e8f0' },
              '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#94a3b8' },
              '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#0f172a', borderWidth: '1.5px' }
            }}
          >
            {countryOptions.map((item) => (
              <MenuItem sx={{ fontSize: '13px' }} key={item.code} value={item.code}>
                {item.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {/* Distance Range Slider */}
        <Box sx={{ flex: 1, px: 1 }}>
          <Typography variant="caption" sx={{ color: '#64748b', fontWeight: 600, display: 'block', mb: 0.5, fontSize: '11px' }}>
            Distance ({maxDistance.toLocaleString()} km)
          </Typography>
          <Slider
            size="small"
            value={maxDistance}
            min={0}
            max={20000}
            step={500}
            onChange={(e, val) => setMaxDistance(val)}
            sx={{
              color: '#0f172a',
              py: 1,
              '& .MuiSlider-rail': { bgcolor: '#cbd5e1', opacity: 1 },
              '& .MuiSlider-thumb': {
                width: 14,
                height: 14,
                transition: '0.2s ease',
                '&:before': { boxShadow: '0 2px 4px rgba(0,0,0,0.1)' },
                '&:hover, &.Mui-focusVisible, &.Mui-active': {
                  boxShadow: '0px 0px 0px 6px rgba(15, 23, 42, 0.16)'
                }
              }
            }}
          />
        </Box>
      </Box>
    </Box>
  );
}