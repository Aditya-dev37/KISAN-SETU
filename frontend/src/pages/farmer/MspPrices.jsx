import React, { useEffect, useState } from 'react';
import { Search, Info, ShieldAlert, Sparkles, TrendingUp, TrendingDown } from 'lucide-react';
import { mspService } from '../../services/mspService';
import { formatPrice } from '../../utils/formatters';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { useAuth } from '../../context/AuthContext';

export const MspPrices = () => {
  const [mspList, setMspList] = useState([]);
  const [search, setSearch] = useState('');
  const [seasonFilter, setSeasonFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const { t, translateCrop } = useAuth();

  useEffect(() => {
    mspService.getMspRates()
      .then(res => setMspList(res))
      .catch(err => console.error("Error fetching MSP rates", err))
      .finally(() => setLoading(false));
  }, []);

  const filteredCrops = mspList.filter(item => {
    const cropTranslated = translateCrop(item.crop).toLowerCase();
    const matchesSearch = item.crop.toLowerCase().includes(search.toLowerCase()) || cropTranslated.includes(search.toLowerCase());
    const matchesSeason = seasonFilter === 'All' || item.season.toLowerCase() === seasonFilter.toLowerCase();
    return matchesSearch && matchesSeason;
  });

  const getCardTheme = (category) => {
    switch (category) {
      case 'Cereal': return 'border-amber-200 bg-amber-50/30 text-amber-900';
      case 'Oilseeds': return 'border-emerald-200 bg-emerald-50/30 text-emerald-900';
      case 'Pulses': return 'border-orange-200 bg-orange-50/30 text-orange-900';
      case 'Commercial': return 'border-sky-200 bg-sky-50/30 text-sky-900';
      default: return 'border-green-200 bg-green-50/30 text-green-900';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-800 border border-green-200 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Season 2025–26 Kharif & Rabi</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
            {t('mspTitle', 'Minimum Support Price (MSP)')}
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {t('mspSubtitle', 'Government benchmark procurement floor rates approved by the Cabinet Committee on Economic Affairs (CCEA).')}
          </p>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-white p-4 rounded-2xl border border-gray-200/80 shadow-xs">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('searchMandi', "Search crop name (e.g. Wheat, Soybean)...")}
            className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {[
            { id: 'All', label: t('allSeasons', 'All Seasons') },
            { id: 'Kharif', label: t('kharifSeason', 'Kharif Season') },
            { id: 'Rabi', label: t('rabiSeason', 'Rabi Season') }
          ].map((s) => (
            <button
              key={s.id}
              onClick={() => setSeasonFilter(s.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                seasonFilter === s.id
                  ? 'bg-green-600 text-white shadow-xs'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Crops 4-Column Grid */}
      {loading ? (
        <LoadingSpinner text="Loading official MSP rates..." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredCrops.map((item) => (
            <div
              key={item.id}
              className={`rounded-2xl p-5 border shadow-xs hover:shadow-md transition-all flex flex-col justify-between ${getCardTheme(item.category)} bg-white`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-3xl p-2 rounded-xl bg-gray-50 border border-gray-100">{item.emoji}</span>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                    item.season === 'Kharif' 
                      ? 'bg-emerald-100 text-emerald-800' 
                      : 'bg-amber-100 text-amber-800'
                  }`}>
                    {item.season}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-gray-900">{translateCrop(item.crop)}</h3>
                <p className="text-xs text-gray-500 font-medium">{item.category}</p>
              </div>

              <div className="mt-5 pt-4 border-t border-gray-100 space-y-2.5">
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-wide">{t('navMsp', 'MSP')} Rate</span>
                    <span className="text-[11px] text-gray-400 block font-normal">{t('perQuintal100kg', 'Per Quintal (100 kg)')}</span>
                  </div>
                  <span className="text-2xl font-black text-green-700">
                    {formatPrice(item.mspPerQuintal)}
                  </span>
                </div>

                {/* Farmer Friendly Simple Indicator */}
                {item.increaseOverPrevYear && (
                  <div className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold ${
                    item.increaseOverPrevYear.includes('-')
                      ? 'bg-rose-50 text-rose-800 border border-rose-200'
                      : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  }`}>
                    <span className="text-gray-500 font-medium">{t('vsLastYear', 'Vs last year')}:</span>
                    <div className="flex items-center gap-1.5 font-black text-xs sm:text-sm">
                      {item.increaseOverPrevYear.includes('-') ? (
                        <>
                          <TrendingDown className="w-4 h-4 text-rose-600 shrink-0" />
                          <span>{item.increaseOverPrevYear.replace('-', '')} {t('priceDecreased', 'Decreased')}</span>
                        </>
                      ) : (
                        <>
                          <TrendingUp className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>+{item.increaseOverPrevYear.replace('+', '')} {t('priceIncreased', 'Increased')}</span>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Info Callout */}
      <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-200/80 flex items-start gap-3">
        <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
        <div className="text-xs text-blue-900 space-y-1.5">
          <p className="font-bold text-sm">Farmer's Guide to MSP (Minimum Support Price)</p>
          <p className="text-blue-800/80 leading-relaxed">
            • <strong>Guaranteed Floor Price:</strong> If open mandi rates crash, the government is legally committed to purchase your produce at this minimum rate.
          </p>
          <p className="text-blue-800/80 leading-relaxed">
            • <strong>What does 'Increased' mean?</strong> It shows how much extra money per quintal (100 kg) the government added to this year's price compared to last year. (e.g., Wheat pays <strong>+₹150 more per bag</strong> this year).
          </p>
        </div>
      </div>
    </div>
  );
};
