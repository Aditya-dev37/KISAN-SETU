import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { 
  calculateHaversineDistance, 
  resolveNearestPlaceName, 
  getMandiCoordinates,
  POPULAR_INDIAN_PLACES 
} from '../utils/indianLocations';

const LocationContext = createContext(null);

const DEFAULT_LOCATION = {
  latitude: 18.5204,
  longitude: 73.8567,
  label: "Pune, Maharashtra",
  city: "Pune",
  district: "Pune",
  state: "Maharashtra",
  isDetected: false,
  isDetecting: false,
  error: null
};

export const LocationProvider = ({ children }) => {
  const [location, setLocation] = useState(() => {
    try {
      const saved = localStorage.getItem('kisan_current_location');
      if (saved) {
        const parsed = JSON.parse(saved);
        // If old saved data had raw GPS coordinates in label, fix it
        if (parsed.label && parsed.label.includes('GPS Active')) {
          const resolved = resolveNearestPlaceName(parsed.latitude, parsed.longitude);
          return {
            ...parsed,
            label: resolved.label,
            city: resolved.city,
            district: resolved.district,
            state: resolved.state
          };
        }
        return parsed;
      }
    } catch (e) {}
    return DEFAULT_LOCATION;
  });

  // Reverse geocode latitude and longitude to real Indian place name
  const reverseGeocodeCoords = async (lat, lon) => {
    try {
      const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`);
      if (res.ok) {
        const data = await res.json();
        const city = data.city || data.locality || data.localityInfo?.administrative?.[2]?.name || data.localityInfo?.administrative?.[1]?.name || "Local Region";
        const state = data.principalSubdivision || "Maharashtra";
        const district = data.localityInfo?.administrative?.[2]?.name || city;
        return {
          city,
          district,
          state,
          label: `${city}, ${state}`
        };
      }
    } catch (err) {
      console.warn("External reverse geocoding failed, using local centroid resolver", err);
    }
    // Reliable offline centroid resolver
    return resolveNearestPlaceName(lat, lon);
  };

  // Fallback IP-based place detection
  const detectViaIp = async () => {
    try {
      const res = await fetch('https://api.bigdatacloud.net/data/reverse-geocode-client');
      if (res.ok) {
        const data = await res.json();
        const lat = data.latitude ? parseFloat(data.latitude) : 18.5204;
        const lon = data.longitude ? parseFloat(data.longitude) : 73.8567;
        const city = data.city || data.locality || "Pune";
        const state = data.principalSubdivision || "Maharashtra";
        const district = data.localityInfo?.administrative?.[2]?.name || city;
        const detected = {
          latitude: lat,
          longitude: lon,
          city,
          district,
          state,
          label: `${city}, ${state}`,
          isDetected: true,
          isDetecting: false,
          error: null
        };
        setLocation(detected);
        localStorage.setItem('kisan_current_location', JSON.stringify(detected));
        return true;
      }
    } catch (e) {
      console.warn("IP-based location detection failed:", e);
    }
    return false;
  };

  // Main location detector (GPS + Reverse Geocoding + IP fallback)
  const detectLocation = useCallback(async () => {
    setLocation(prev => ({ ...prev, isDetecting: true, error: null }));

    if (!navigator.geolocation) {
      const ipSuccess = await detectViaIp();
      if (!ipSuccess) {
        setLocation(prev => ({
          ...prev,
          isDetecting: false,
          error: "Geolocation not supported. Showing default regional hub."
        }));
      }
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const lat = parseFloat(latitude.toFixed(4));
        const lon = parseFloat(longitude.toFixed(4));

        // Perform reverse geocoding to get real place name (NOT coordinates!)
        const place = await reverseGeocodeCoords(lat, lon);

        const detected = {
          latitude: lat,
          longitude: lon,
          city: place.city,
          district: place.district || place.city,
          state: place.state,
          label: place.label,
          isDetected: true,
          isDetecting: false,
          error: null
        };

        setLocation(detected);
        localStorage.setItem('kisan_current_location', JSON.stringify(detected));
      },
      async (err) => {
        console.warn("GPS error, trying IP lookup:", err.message);
        const ipSuccess = await detectViaIp();
        if (!ipSuccess) {
          setLocation(prev => ({
            ...prev,
            isDetecting: false,
            error: "Location permission denied. Showing default hub."
          }));
        }
      },
      { timeout: 7000, enableHighAccuracy: true }
    );
  }, []);

  // Set location manually by selecting a place or city
  const setManualLocation = useCallback((city, state, lat, lon) => {
    const loc = {
      latitude: lat,
      longitude: lon,
      city,
      district: city,
      state,
      label: `${city}, ${state}`,
      isDetected: true,
      isDetecting: false,
      error: null
    };
    setLocation(loc);
    localStorage.setItem('kisan_current_location', JSON.stringify(loc));
  }, []);

  // Silent initial detection on first visit if not detected yet
  useEffect(() => {
    const saved = localStorage.getItem('kisan_current_location');
    if (!saved) {
      detectViaIp();
    }
  }, []);

  return (
    <LocationContext.Provider value={{
      location,
      detectLocation,
      setManualLocation,
      calculateHaversineDistance,
      getMandiCoordinates,
      popularPlaces: POPULAR_INDIAN_PLACES
    }}>
      {children}
    </LocationContext.Provider>
  );
};

export const useLocation = () => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
};
