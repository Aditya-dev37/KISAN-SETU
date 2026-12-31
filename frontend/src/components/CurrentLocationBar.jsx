import React, { useState, useMemo } from 'react';
import { 
  MapPin, 
  Compass, 
  Loader2, 
  CheckCircle2, 
  AlertCircle, 
  ChevronDown, 
  Search, 
  X, 
  PlusCircle, 
  RotateCcw,
  SlidersHorizontal
} from 'lucide-react';
import { useLocation } from '../hooks/useLocation';

export const CurrentLocationBar = ({ nearestMandi = null }) => {
  const { location, detectLocation, setManualLocation, popularPlaces } = useLocation();
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [placeSearch, setPlaceSearch] = useState('');
  const [selectedStateFilter, setSelectedStateFilter] = useState('All');

  // Extract unique sorted states for fast filtering
  const availableStates = useMemo(() => {
    const set = new Set();
    popularPlaces.forEach(p => {
      if (p.state) set.add(p.state);
    });
    return ['All', ...Array.from(set).sort()];
  }, [popularPlaces]);

  // Filtered places based on search text and state
  const filteredPlaces = useMemo(() => {
    let list = popularPlaces;
    if (selectedStateFilter !== 'All') {
      list = list.filter(p => p.state.toLowerCase() === selectedStateFilter.toLowerCase());
    }
    if (placeSearch.trim()) {
      const q = placeSearch.toLowerCase().trim();
      list = list.filter(p => 
        p.city.toLowerCase().includes(q) ||
        p.state.toLowerCase().includes(q)
      );
    }
    return list;
  }, [popularPlaces, selectedStateFilter, placeSearch]);

  // Check if current search query can be added as a custom place
  const canAddCustomPlace = useMemo(() => {
    const q = placeSearch.trim().toLowerCase();
    if (!q || q.length < 2) return false;
    return !popularPlaces.some(p => p.city.toLowerCase() === q);
  }, [placeSearch, popularPlaces]);

  const handleAddCustomPlace = () => {
    if (!placeSearch.trim()) return;
    const cleanName = placeSearch.trim();
    // Default to Maharashtra or selected state coordinates
    const fallbackLat = 19.7515;
    const fallbackLon = 75.7139;
    const st = selectedStateFilter !== 'All' ? selectedStateFilter : (location.state || "India");
    setManualLocation(cleanName, st, fallbackLat, fallbackLon);
    setIsPickerOpen(false);
    setPlaceSearch('');
  };

  return (
    <div className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs relative">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-200">
          <MapPin className="w-5 h-5 text-emerald-600" />
        </div>
        <div>
          <div className="flex items-center gap-1.5 font-black text-gray-900 text-sm sm:text-base">
            <span>Current Place: {location.label || location.city || "Pune, Maharashtra"}</span>
            {location.isDetected && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                <span>Verified Place</span>
              </span>
            )}
          </div>

          <div className="text-gray-500 mt-0.5 flex flex-wrap items-center gap-2">
            {location.error ? (
              <span className="text-amber-600 flex items-center gap-1 font-medium">
                <AlertCircle className="w-3.5 h-3.5" />
                {location.error}
              </span>
            ) : nearestMandi ? (
              <span className="text-emerald-700 font-semibold flex items-center gap-1">
                <span>Nearest Mandi:</span>
                <strong className="text-gray-900">{nearestMandi.name}</strong>
                <span className="bg-emerald-50 text-emerald-800 px-1.5 py-0.2 rounded border border-emerald-200 font-bold">
                  {nearestMandi.distanceKm} km away
                </span>
              </span>
            ) : (
              <span>Nearest APMC Mandis are automatically sorted by distance to {location.city || "your farm"}</span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
        {/* Change / Add Place Button */}
        <button
          type="button"
          onClick={() => setIsPickerOpen(!isPickerOpen)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 hover:border-gray-300 bg-gray-50 hover:bg-gray-100 text-gray-700 font-bold transition-all cursor-pointer"
        >
          <MapPin className="w-3.5 h-3.5 text-emerald-600" />
          <span>Change Place</span>
          <span className="text-[10px] text-gray-400 font-normal">({popularPlaces.length}+)</span>
          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isPickerOpen ? 'rotate-180' : ''}`} />
        </button>

        {/* Detect GPS / Location Button */}
        <button
          onClick={detectLocation}
          disabled={location.isDetecting}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition-all shadow-xs active:scale-95 cursor-pointer"
        >
          {location.isDetecting ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Detecting Place...</span>
            </>
          ) : (
            <>
              <Compass className="w-3.5 h-3.5" />
              <span>Detect My Place</span>
            </>
          )}
        </button>
      </div>

      {/* Popover Place Picker Modal/Dropdown */}
      {isPickerOpen && (
        <div className="absolute right-4 top-full mt-2 z-50 w-84 sm:w-96 bg-white rounded-2xl shadow-2xl border border-gray-200 p-4 space-y-3 animate-in fade-in zoom-in-95 duration-150 text-left">
          {/* Header with Close button */}
          <div className="flex items-center justify-between pb-2 border-b border-gray-100">
            <div>
              <span className="font-bold text-gray-900 text-xs">Select or Add Indian District / Place</span>
              <p className="text-[10px] text-gray-400">Over {popularPlaces.length} agricultural districts available</p>
            </div>
            <button 
              onClick={() => setIsPickerOpen(false)}
              className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100 transition-colors"
              title="Close / Remove picker"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Search Input & State Filter */}
          <div className="space-y-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Type district, village, or state (e.g. Pune, Ludhiana, Karnal)..."
                value={placeSearch}
                onChange={(e) => setPlaceSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-2 rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
              {placeSearch && (
                <button
                  type="button"
                  onClick={() => setPlaceSearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* State Filter Select */}
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-3 h-3 text-gray-400 shrink-0" />
              <select
                value={selectedStateFilter}
                onChange={(e) => setSelectedStateFilter(e.target.value)}
                className="w-full text-[11px] bg-gray-50 border border-gray-200 rounded-lg px-2 py-1 text-gray-700 font-medium focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                {availableStates.map(st => (
                  <option key={st} value={st}>
                    {st === 'All' ? 'All States (Entire India)' : st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Custom Place Option (if farmer types a village or town) */}
          {canAddCustomPlace && (
            <button
              type="button"
              onClick={handleAddCustomPlace}
              className="w-full p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 text-emerald-800 text-left transition-colors flex items-center gap-2"
            >
              <PlusCircle className="w-4 h-4 text-emerald-600 shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="font-bold text-xs truncate">Use "{placeSearch.trim()}"</div>
                <div className="text-[10px] text-emerald-600">Click to set as your custom location</div>
              </div>
            </button>
          )}

          {/* Scrollable Districts List */}
          <div className="max-h-60 overflow-y-auto space-y-1 pr-1 divide-y divide-gray-50">
            {filteredPlaces.length === 0 && !canAddCustomPlace ? (
              <div className="text-center text-gray-400 py-6 text-xs">
                <p>No matching districts found</p>
                <p className="text-[10px] text-gray-400 mt-1">Try searching another name or type your village name above</p>
              </div>
            ) : (
              filteredPlaces.map((p) => {
                const isSelected = location.city?.toLowerCase() === p.city.toLowerCase();
                return (
                  <button
                    key={`${p.city}_${p.state}`}
                    type="button"
                    onClick={() => {
                      setManualLocation(p.city, p.state, p.lat, p.lon);
                      setIsPickerOpen(false);
                      setPlaceSearch('');
                    }}
                    className={`w-full px-3 py-2 rounded-xl text-left text-xs transition-colors flex items-center justify-between ${
                      isSelected
                        ? 'bg-emerald-50 text-emerald-900 font-bold border border-emerald-200'
                        : 'hover:bg-gray-50 text-gray-700'
                    }`}
                  >
                    <div>
                      <span className="font-bold">{p.city}</span>
                      <span className="text-gray-400 text-[10px] ml-1.5">({p.state})</span>
                    </div>
                    {isSelected && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    )}
                  </button>
                );
              })
            )}
          </div>

          {/* Bottom Actions: Reset to GPS & Dismiss */}
          <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px]">
            <button
              type="button"
              onClick={() => {
                detectLocation();
                setIsPickerOpen(false);
              }}
              className="text-emerald-700 hover:text-emerald-800 font-bold flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset to Auto GPS</span>
            </button>
            <button
              type="button"
              onClick={() => setIsPickerOpen(false)}
              className="text-gray-400 hover:text-gray-600 font-medium cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
