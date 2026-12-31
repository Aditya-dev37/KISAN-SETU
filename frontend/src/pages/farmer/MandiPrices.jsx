import React, { useEffect, useState, useMemo } from 'react';
import { 
  MapPin, 
  Clock, 
  AlertTriangle, 
  ChevronRight, 
  TrendingUp, 
  Sparkles, 
  Search, 
  Filter, 
  RotateCcw,
  Building2,
  CheckCircle2
} from 'lucide-react';
import { mandiService } from '../../services/mandiService';
import { formatPrice } from '../../utils/formatters';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { CurrentLocationBar } from '../../components/CurrentLocationBar';
import { useAuth } from '../../context/AuthContext';
import { useLocation } from '../../hooks/useLocation';

export const MandiPrices = () => {
  const { t, translateCrop, translateUnit } = useAuth();
  const { location, calculateHaversineDistance, getMandiCoordinates } = useLocation();
  const [mandis, setMandis] = useState([]);
  const [selectedMandi, setSelectedMandi] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isLiveFeed, setIsLiveFeed] = useState(true);
  const [totalAvailable, setTotalAvailable] = useState(0);
  const [availableStates, setAvailableStates] = useState([]);
  
  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedState, setSelectedState] = useState('All');

  useEffect(() => {
    fetchMandiData(selectedState);
  }, [selectedState]);

  const fetchMandiData = (stateFilter) => {
    setLoading(true);
    const params = { limit: 2000 };
    if (stateFilter && stateFilter !== 'All') {
      params.state = stateFilter;
    }

    mandiService.getMandiPrices(params)
      .then(res => {
        const list = Array.isArray(res) ? res : (res?.data || []);
        setMandis(list);
        setIsLiveFeed(res?.isLive !== false);
        setTotalAvailable(res?.totalMandis || list.length);
        if (res?.states && res.states.length > 0) {
          setAvailableStates(res.states);
        }
        if (list.length > 0) {
          setSelectedMandi(list[0]);
        } else {
          setSelectedMandi(null);
        }
      })
      .catch(err => {
        console.error("Error fetching mandis", err);
      })
      .finally(() => setLoading(false));
  };

  // Dynamically compute real distance from farmer's detected place to every Mandi
  const mandisWithDistance = useMemo(() => {
    if (!mandis || mandis.length === 0) return [];

    return mandis.map(mandi => {
      const coords = getMandiCoordinates(mandi);
      let dist = null;
      if (location && location.latitude && location.longitude && coords) {
        dist = calculateHaversineDistance(location.latitude, location.longitude, coords.lat, coords.lon);
      }
      const effectiveDistance = dist != null ? Math.round(dist) : (mandi.distanceKm || 50);

      return {
        ...mandi,
        latitude: coords.lat,
        longitude: coords.lon,
        distanceKm: effectiveDistance
      };
    });
  }, [mandis, location, calculateHaversineDistance, getMandiCoordinates]);

  // Client-side search filtering & SORT BY DISTANCE (Nearest Mandi First)
  const filteredMandis = useMemo(() => {
    let list = mandisWithDistance;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(m => 
        m.name.toLowerCase().includes(q) ||
        m.district.toLowerCase().includes(q) ||
        m.state.toLowerCase().includes(q) ||
        m.crops.some(c => c.crop.toLowerCase().includes(q) || translateCrop(c.crop).toLowerCase().includes(q))
      );
    }

    // Sort ascending by distanceKm -> Closest Mandi is always at index 0!
    return [...list].sort((a, b) => (a.distanceKm || 9999) - (b.distanceKm || 9999));
  }, [mandisWithDistance, searchQuery, translateCrop]);

  // Nearest mandi to the farmer's location
  const nearestMandi = filteredMandis.length > 0 ? filteredMandis[0] : null;

  // Automatically select nearest mandi when list or location updates
  useEffect(() => {
    if (filteredMandis.length > 0 && (!selectedMandi || !filteredMandis.some(m => m.id === selectedMandi.id))) {
      setSelectedMandi(filteredMandis[0]);
    }
  }, [filteredMandis]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-800 border border-green-200 mb-2">
            <span className="w-2 h-2 rounded-full bg-green-600 animate-pulse" />
            <TrendingUp className="w-3.5 h-3.5 text-green-700" />
            <span>
              {isLiveFeed ? "🔴 Live Agmarknet Feed • data.gov.in Direct API" : "Simulated APMC Feed"}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
            {t('mandiTitle', 'Nearby & National Mandi Prices')}
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {t('mandiSubtitle', 'Real-time wholesale modal, minimum, and maximum rates across primary agricultural produce market yards.')}
          </p>
        </div>

        {/* Total Mandis Badge */}
        <div className="flex items-center gap-3 bg-white px-4 py-2.5 rounded-2xl border border-gray-200/80 shadow-xs">
          <Building2 className="w-5 h-5 text-green-600 shrink-0" />
          <div>
            <div className="text-xs text-gray-400 font-medium">{t('availableApmcs', 'Available APMCs')}</div>
            <div className="text-lg font-black text-gray-900 leading-none">
              {totalAvailable > 0 ? totalAvailable.toLocaleString() : mandis.length} {t('mandisCount', 'Mandis')}
            </div>
          </div>
        </div>
      </div>

      {/* Live Current Farm Location Bar */}
      <CurrentLocationBar nearestMandi={nearestMandi} />

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200/80 shadow-xs flex flex-col md:flex-row items-center gap-3">
        {/* Search Input */}
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={t('searchMandiPlaceholder', 'Search by mandi name, district, or crop (e.g. Pune, Onion, Wheat)...')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-600 transition-all"
          />
        </div>

        {/* State Filter Dropdown */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="relative min-w-[180px] w-full md:w-auto">
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="w-full py-2.5 pl-3 pr-8 rounded-xl bg-gray-50 border border-gray-200 text-sm font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-600 transition-all cursor-pointer appearance-none"
            >
              <option value="All">{t('allStatesNational', '🇮🇳 All States (National)')}</option>
              {availableStates.map(st => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
            <ChevronRight className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 rotate-90 pointer-events-none" />
          </div>

          {/* Reset Filters */}
          {(searchQuery || selectedState !== 'All') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedState('All');
              }}
              className="p-2.5 rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors shrink-0"
              title="Reset Filters"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="py-12">
          <LoadingSpinner text="Fetching Live APMC Mandi rates from data.gov.in..." />
        </div>
      ) : (
        /* 2-Column Grid Layout */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Side: Mandi Cards List (5 Columns on Desktop) */}
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                {t('mandiDirectory', 'Mandi Directory')} ({filteredMandis.length} {t('shown', 'shown')})
              </h2>
              {selectedState !== 'All' && (
                <span className="text-xs font-semibold text-green-700 bg-green-50 px-2 py-0.5 rounded-md">
                  {selectedState}
                </span>
              )}
            </div>

            <div className="max-h-[700px] overflow-y-auto space-y-2.5 pr-1">
              {filteredMandis.length === 0 ? (
                <div className="p-8 text-center bg-white rounded-2xl border border-gray-200 text-gray-500 text-sm">
                  {t('noMandisMatch', 'No mandis match your current search or state filter.')}
                </div>
              ) : (
                filteredMandis.map((mandi) => {
                  const isSelected = selectedMandi?.id === mandi.id;

                  return (
                    <div
                      key={mandi.id}
                      onClick={() => setSelectedMandi(mandi)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                        isSelected
                          ? 'border-green-600 bg-green-50/50 shadow-md shadow-green-600/5 ring-1 ring-green-600'
                          : 'border-gray-200/80 bg-white hover:border-gray-300 hover:shadow-xs'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          isSelected ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600'
                        }`}>
                          <MapPin className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-900 text-sm sm:text-base leading-tight">
                            {mandi.name}
                          </h3>
                          <p className="text-xs text-gray-500 font-medium mt-0.5">
                            {mandi.district}, {mandi.state}
                          </p>
                          <div className="flex items-center gap-2 mt-2">
                            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-gray-100 text-gray-700">
                              {mandi.distanceKm} {t('kmAway', 'km away')}
                            </span>
                            {mandi.id === nearestMandi?.id && (
                              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1">
                                <span>⭐ Nearest APMC</span>
                              </span>
                            )}
                            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-green-50 text-green-800 border border-green-100">
                              {mandi.crops.length} {mandi.crops.length === 1 ? t('commodity', 'Commodity') : t('commodities', 'Commodities')}
                            </span>
                          </div>
                        </div>
                      </div>

                      <ChevronRight className={`w-5 h-5 shrink-0 ${isSelected ? 'text-green-600' : 'text-gray-300'}`} />
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Side: Selected Mandi Detail Panel (7 Columns on Desktop) */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-gray-200/80 shadow-xs p-6 sticky top-6">
            {selectedMandi ? (
              <div className="space-y-6">
                {/* Detail Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-gray-100 gap-3">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-black text-gray-900">{selectedMandi.name}</h2>
                    <p className="text-xs text-gray-500 mt-1 font-medium">
                      {selectedMandi.district}, {selectedMandi.state} • ~{selectedMandi.distanceKm} km {t('transitRadius', 'transit radius')}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-green-50 border border-green-200 text-green-800 text-xs font-bold shrink-0">
                    <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
                    <span>{t('liveMarketFeed', 'Live Market Feed')}</span>
                  </div>
                </div>

                {/* Crops Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-gray-50/70 border-b border-gray-100 text-xs font-bold text-gray-500 uppercase tracking-wider">
                        <th className="py-3 px-4">{t('colCrop', 'Commodity / Variety')}</th>
                        <th className="py-3 px-4 text-right">{t('colModalPrice', 'Modal Rate')}</th>
                        <th className="py-3 px-4 text-right">{t('colMinPrice', 'Min Price')}</th>
                        <th className="py-3 px-4 text-right">{t('colMaxPrice', 'Max Price')}</th>
                        <th className="py-3 px-4 text-right">{t('colArrivals', 'Est. Arrivals')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 font-medium">
                      {selectedMandi.crops.map((c, i) => {
                        const modalPerKg = (c.modalPrice / 100).toFixed(1);
                        const minPerKg = (c.minPrice / 100).toFixed(1);
                        const maxPerKg = (c.maxPrice / 100).toFixed(1);

                        return (
                          <tr key={i} className="hover:bg-gray-50/80 transition-colors">
                            <td className="py-3.5 px-4">
                              <div className="font-bold text-gray-900 text-sm">{translateCrop(c.crop)}</div>
                              {c.variety && (
                                <div className="text-[11px] text-gray-400 font-normal mt-0.5">
                                  {c.variety} • <span className="text-gray-500 font-medium">{c.grade}</span>
                                </div>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <div className="font-black text-green-700 text-base">
                                {formatPrice(c.modalPrice)}
                                <span className="text-xs text-gray-500 font-normal">/{translateUnit(c.unit)}</span>
                              </div>
                              <div className="text-[11px] font-bold text-green-800 bg-green-50/80 border border-green-200/60 inline-block px-1.5 py-0.5 rounded mt-0.5">
                                ≈ ₹{modalPerKg}/kg
                              </div>
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <div className="font-bold text-gray-700 text-sm">{formatPrice(c.minPrice)}</div>
                              <div className="text-[11px] text-gray-400 font-normal">₹{minPerKg}/kg</div>
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <div className="font-bold text-gray-700 text-sm">{formatPrice(c.maxPrice)}</div>
                              <div className="text-[11px] text-gray-400 font-normal">₹{maxPerKg}/kg</div>
                            </td>
                            <td className="py-3.5 px-4 text-right font-semibold text-gray-800 text-sm">
                              {c.arrivalsTonnes ? `${c.arrivalsTonnes} tonnes` : '—'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="p-3 bg-gray-50 rounded-xl text-xs text-gray-500 flex items-center justify-between">
                  <span>{t('mandiFooterNotice', 'Authorized APMC Mandi rates sourced via Open Government Data (OGD) data.gov.in.')}</span>
                  <span className="font-semibold text-gray-700">{t('unitQuintal100kg', 'Unit: Quintal (100 kg)')}</span>
                </div>
              </div>
            ) : (
              <div className="p-12 text-center text-gray-400 font-medium">
                {t('selectMandiPrompt', 'Select a mandi from the list to view live wholesale rates.')}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
