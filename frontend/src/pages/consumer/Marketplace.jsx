import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Search, 
  MapPin, 
  Star, 
  ShoppingCart, 
  CheckCircle2, 
  Carrot, 
  Apple, 
  Milk, 
  ArrowRight,
  Filter,
  SlidersHorizontal,
  Plus
} from 'lucide-react';
import { productService } from '../../services/productService';
import { formatPrice, formatDistance } from '../../utils/formatters';
import { QualityBadge } from '../../components/Badge';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { EmptyState } from '../../components/EmptyState';
import { CurrentLocationBar } from '../../components/CurrentLocationBar';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';

export const Marketplace = () => {
  const navigate = useNavigate();
  const { addToCart, totalItemsCount, grandTotal, totalLogisticsCost } = useCart();
  const { showToast } = useToast();
  const { t, translateCrop } = useAuth();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('distance'); // 'distance' | 'price_low' | 'price_high'

  useEffect(() => {
    productService.getProducts()
      .then(res => setProducts(res))
      .catch(err => console.error("Failed to load products", err))
      .finally(() => setLoading(false));
  }, []);

  const handleAddToCart = (e, product) => {
    e.stopPropagation();
    addToCart(product, 1);
    showToast(`Added 1 ${product.unit} of ${product.name} to Cart`);
  };

  // Category counts
  const categoryCounts = {
    Vegetables: products.filter(p => p.category === 'Vegetables').length,
    Fruits: products.filter(p => p.category === 'Fruits').length,
    Dairy: products.filter(p => p.category === 'Dairy').length
  };

  const filteredProducts = products.filter(p => {
    const matchesCat = selectedCategory === 'All' || p.category.toLowerCase() === selectedCategory.toLowerCase();
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
      translateCrop(p.name).toLowerCase().includes(search.toLowerCase()) ||
      p.farmerName.toLowerCase().includes(search.toLowerCase()) ||
      p.village.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  }).sort((a, b) => {
    if (sortBy === 'distance') return (a.distanceKm || 0) - (b.distanceKm || 0);
    if (sortBy === 'price_low') return (a.farmerPrice + a.logisticsCharge) - (b.farmerPrice + b.logisticsCharge);
    if (sortBy === 'price_high') return (b.farmerPrice + b.logisticsCharge) - (a.farmerPrice + a.logisticsCharge);
    return 0;
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-800 border border-green-200 mb-2">
          <span>Hyperlocal Harvest Market</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          {t('freshMarketplaceTitle', 'Fresh From the Farm')}
        </h1>
        <p className="text-sm text-gray-500 mt-0.5">
          {t('freshMarketplaceSubtitle', 'Order farm-direct fruits, vegetables, and dairy with 100% transparent farmer and logistics price breakdowns.')}
        </p>
      </div>

      {/* Live Current Location GPS Telemetry Bar */}
      <CurrentLocationBar />

      {/* 3 Large Category Cards (3-Column Grid) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Vegetables Card */}
        <div
          onClick={() => setSelectedCategory('Vegetables')}
          className={`group p-6 rounded-3xl border-2 transition-all cursor-pointer flex flex-col justify-between shadow-xs hover:shadow-md ${
            selectedCategory === 'Vegetables'
              ? 'border-green-600 bg-green-50/60 ring-1 ring-green-600'
              : 'border-green-100 bg-white hover:border-green-400'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="w-14 h-14 rounded-2xl bg-green-100 text-green-700 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Carrot className="w-8 h-8" />
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-800">
              {categoryCounts.Vegetables} Products
            </span>
          </div>
          <div className="mt-6">
            <h3 className="text-xl font-bold text-gray-900">{t('categoryVeg', 'Fresh Vegetables')}</h3>
            <p className="text-xs text-gray-500 mt-1">Directly from peri-urban smallholders</p>
            <div className="mt-4 flex items-center gap-1 text-green-700 text-xs font-bold group-hover:translate-x-1 transition-transform">
              <span>{t('categoryVeg', 'Browse Vegetables')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>

        {/* Fruits Card */}
        <div
          onClick={() => setSelectedCategory('Fruits')}
          className={`group p-6 rounded-3xl border-2 transition-all cursor-pointer flex flex-col justify-between shadow-xs hover:shadow-md ${
            selectedCategory === 'Fruits'
              ? 'border-orange-500 bg-orange-50/60 ring-1 ring-orange-500'
              : 'border-orange-100 bg-white hover:border-orange-400'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="w-14 h-14 rounded-2xl bg-orange-100 text-orange-700 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Apple className="w-8 h-8" />
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-orange-100 text-orange-800">
              {categoryCounts.Fruits} Products
            </span>
          </div>
          <div className="mt-6">
            <h3 className="text-xl font-bold text-gray-900">{t('categoryFruit', 'Fresh Fruits')}</h3>
            <p className="text-xs text-gray-500 mt-1">Orchard-ripened, naturally matured</p>
            <div className="mt-4 flex items-center gap-1 text-orange-700 text-xs font-bold group-hover:translate-x-1 transition-transform">
              <span>{t('categoryFruit', 'Browse Fruits')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>

        {/* Dairy Products Card */}
        <div
          onClick={() => setSelectedCategory('Dairy')}
          className={`group p-6 rounded-3xl border-2 transition-all cursor-pointer flex flex-col justify-between shadow-xs hover:shadow-md ${
            selectedCategory === 'Dairy'
              ? 'border-blue-600 bg-blue-50/60 ring-1 ring-blue-600'
              : 'border-blue-100 bg-white hover:border-blue-400'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="w-14 h-14 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Milk className="w-8 h-8" />
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800">
              {categoryCounts.Dairy} Products
            </span>
          </div>
          <div className="mt-6">
            <h3 className="text-xl font-bold text-gray-900">{t('categoryDairy', 'Dairy Products')}</h3>
            <p className="text-xs text-gray-500 mt-1">Gir Cow A2 Milk, Desi Ghee & Paneer</p>
            <div className="mt-4 flex items-center gap-1 text-blue-700 text-xs font-bold group-hover:translate-x-1 transition-transform">
              <span>{t('categoryDairy', 'Browse Dairy')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>
      </div>

      {/* Search Bar + Filter Row */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-white p-4 rounded-2xl border border-gray-200/80 shadow-xs">
        <div className="relative w-full sm:w-96">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search crop, farmer name, or village..."
            className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {['All', 'Vegetables', 'Fruits', 'Dairy', 'Grains'].map((c) => (
              <button
                key={c}
                onClick={() => setSelectedCategory(c)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedCategory === c
                    ? 'bg-green-600 text-white shadow-xs'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          {/* Sort Dropdown */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 bg-white"
          >
            <option value="distance">Nearest First</option>
            <option value="price_low">Price: Low to High</option>
            <option value="price_high">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Product Grid: 3 Columns */}
      {loading ? (
        <LoadingSpinner text="Harvesting local farm products..." />
      ) : filteredProducts.length === 0 ? (
        <EmptyState
          title="No farm products found"
          message="Try changing the category or search query to find available produce."
          actionLabel="View All Products"
          onAction={() => { setSelectedCategory('All'); setSearch(''); }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((p) => {
            const totalPrice = p.farmerPrice + p.logisticsCharge;

            return (
              <div
                key={p.id}
                onClick={() => navigate(`/consumer/product/${p.id}`)}
                className="group bg-white rounded-3xl border border-gray-200/80 shadow-xs hover:shadow-xl transition-all duration-200 cursor-pointer overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {/* Photo & Overlays */}
                  <div className="relative h-48 w-full bg-gray-100 overflow-hidden">
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-3 left-3">
                      <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-white/95 text-gray-900 shadow-xs backdrop-blur-xs">
                        {p.category}
                      </span>
                    </div>
                    <div className="absolute top-3 right-3">
                      <QualityBadge grade={p.qualityGrade} />
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-5">
                    <h3 className="font-bold text-gray-900 text-lg group-hover:text-green-600 transition-colors">
                      {translateCrop(p.name)}
                    </h3>

                    {/* Farmer Details & Distance */}
                    <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
                      <div className="flex items-center gap-1">
                        <span className="font-medium text-gray-700">{p.farmerName}</span>
                        {p.farmerVerified && <CheckCircle2 className="w-3.5 h-3.5 text-green-600" />}
                      </div>
                      <div className="flex items-center gap-1 text-gray-400">
                        <MapPin className="w-3 h-3 text-green-600" />
                        <span>{formatDistance(p.distanceKm)}</span>
                      </div>
                    </div>

                    <p className="text-xs text-gray-400 mt-0.5">{p.village}, {p.district}</p>

                    {/* Transparent Pricing Breakdown (Core UX Principle) */}
                    <div className="mt-4 p-3 rounded-2xl bg-gray-50 border border-gray-100 space-y-1 text-xs">
                      <div className="flex justify-between text-gray-500">
                        <span>{t('farmerBasePrice', 'Farmer Base Price')}:</span>
                        <span className="font-medium">{formatPrice(p.farmerPrice)}/{p.unit}</span>
                      </div>
                      <div className="flex justify-between text-gray-500">
                        <span>{t('logisticsCost', 'Logistics Cost')}:</span>
                        <span className="font-medium">+{formatPrice(p.logisticsCharge)}/{p.unit}</span>
                      </div>
                      <div className="pt-1.5 border-t border-gray-200/60 flex items-baseline justify-between text-gray-900">
                        <span className="font-bold">{t('totalPrice', 'Total Price')}:</span>
                        <span className="text-base font-extrabold text-green-700">
                          {formatPrice(totalPrice)} <span className="text-xs text-gray-400 font-normal">/{p.unit}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Add to Cart Button */}
                <div className="p-5 pt-0">
                  <button
                    onClick={(e) => handleAddToCart(e, p)}
                    className="w-full py-3 rounded-xl bg-green-600 hover:bg-green-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-colors active:scale-98"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>{t('addToCart', 'Add to Cart')}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Floating Bottom Cart Bar */}
      {totalItemsCount > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 max-w-md w-[92%] bg-gray-900/95 text-white p-3.5 px-5 rounded-2xl shadow-2xl flex items-center justify-between border border-white/10 backdrop-blur-md animate-in slide-in-from-bottom-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-green-500/20 text-green-400 flex items-center justify-center relative shrink-0">
              <ShoppingCart className="w-5 h-5" />
              <span className="absolute -top-1.5 -right-1.5 bg-green-500 text-white font-black text-[10px] w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                {totalItemsCount}
              </span>
            </div>
            <div>
              <p className="text-xs text-gray-300 font-semibold">{totalItemsCount} {totalItemsCount === 1 ? 'item' : 'items'} in Cart</p>
              <p className="text-sm font-extrabold text-white">
                ₹{grandTotal.toLocaleString('en-IN')} <span className="text-[11px] text-green-400 font-normal">(incl. ₹{totalLogisticsCost} delivery)</span>
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate('/consumer/cart')}
            className="py-2.5 px-4 rounded-xl bg-green-600 hover:bg-green-700 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-md shadow-green-600/30 cursor-pointer active:scale-95"
          >
            <span>View Cart</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
