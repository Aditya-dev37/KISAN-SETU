import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  MapPin, 
  Star, 
  CheckCircle2, 
  Calendar, 
  ShieldCheck, 
  ShoppingCart, 
  Plus, 
  Minus, 
  ChevronDown, 
  ChevronUp,
  Info,
  Truck
} from 'lucide-react';
import { productService } from '../../services/productService';
import { formatPrice, formatDate, formatDistance } from '../../utils/formatters';
import { QualityBadge } from '../../components/Badge';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';

export const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const { t, translateCrop, translateCategory, translateUnit } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedQty, setSelectedQty] = useState(1);
  const [farmerDetailsOpen, setFarmerDetailsOpen] = useState(true);

  useEffect(() => {
    productService.getProductById(id)
      .then(res => setProduct(res))
      .catch(err => console.error("Error fetching product", err))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <LoadingSpinner text="Loading farm crop details..." />;
  }

  if (!product) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-500">Product not found.</p>
        <button
          onClick={() => navigate('/consumer/marketplace')}
          className="mt-4 px-4 py-2 rounded-xl bg-green-600 text-white font-semibold text-xs"
        >
          {t('backToProduce', 'Back to Marketplace')}
        </button>
      </div>
    );
  }

  const unitPrice = product.farmerPrice + product.logisticsCharge;
  const totalPrice = unitPrice * selectedQty;

  const handleAdd = () => {
    addToCart(product, selectedQty);
    showToast(`Added ${selectedQty} ${product.unit} of ${product.name} to Cart`);
  };

  return (
    <div className="space-y-6">
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-green-600 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{t('backToProduce', 'Back to Marketplace')}</span>
      </button>

      {/* Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Product Photo & Gallery (5 Cols) */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative rounded-3xl overflow-hidden bg-gray-100 border border-gray-200/80 shadow-xs h-96">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 left-4">
              <span className="px-3 py-1 rounded-lg text-xs font-bold bg-white/95 text-gray-900 shadow-xs">
                {translateCategory(product.category)}
              </span>
            </div>
            <div className="absolute top-4 right-4">
              <QualityBadge grade={product.qualityGrade} />
            </div>
          </div>

          {/* Thumbnail Strip */}
          <div className="grid grid-cols-4 gap-3">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className={`h-20 rounded-2xl overflow-hidden border-2 cursor-pointer bg-gray-50 ${
                  idx === 0 ? 'border-green-600 ring-2 ring-green-600/20' : 'border-gray-200 opacity-70 hover:opacity-100'
                }`}
              >
                <img
                  src={product.image}
                  alt=""
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Right: Details, Pricing Breakdown & Add to Cart (6 Cols) */}
        <div className="lg:col-span-6 space-y-6 bg-white p-6 sm:p-8 rounded-3xl border border-gray-200/80 shadow-xs">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">{translateCrop(product.name)}</h1>
            <p className="text-sm text-gray-500 mt-1 leading-relaxed">{product.description}</p>
          </div>

          {/* Farmer Profile Card */}
          <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200/70 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-green-100 text-green-700 font-black flex items-center justify-center text-lg">
                {product.farmerName.charAt(0)}
              </div>
              <div>
                <div className="flex items-center gap-1.5 font-bold text-gray-900">
                  <span>{product.farmerName}</span>
                  {product.farmerVerified && <CheckCircle2 className="w-4 h-4 text-green-600" />}
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-500 mt-0.5">
                  <span>{product.village}, {product.district}</span>
                  <span>•</span>
                  <span className="text-green-700 font-semibold">{formatDistance(product.distanceKm)}</span>
                </div>
              </div>
            </div>

            <div className="text-right">
              <div className="flex items-center gap-1 text-amber-500 justify-end">
                <Star className="w-4 h-4 fill-amber-400" />
                <span className="text-sm font-bold text-gray-900">{product.farmerRating || 4.9}</span>
              </div>
              <span className="text-[11px] text-gray-400">{t('verifiedFarmer', 'Verified Farmer')}</span>
            </div>
          </div>

          {/* Harvest & Quality Specs */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
              <span className="text-gray-400 font-medium">Harvest Date:</span>
              <p className="font-bold text-gray-900 mt-0.5">{formatDate(product.harvestDate)}</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-xl border border-gray-100">
              <span className="text-gray-400 font-medium">Available In Stock:</span>
              <p className="font-bold text-gray-900 mt-0.5">{product.quantity} {product.unit}</p>
            </div>
          </div>

          {/* Transparent Pricing Breakdown Table (Exact UX Requirement) */}
          <div className="p-5 rounded-2xl bg-green-50/40 border border-green-200/80 space-y-3">
            <h3 className="text-xs font-bold text-green-900 uppercase tracking-wider">
              {t('priceBreakdown', 'Transparent Price Breakdown')}
            </h3>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>{t('farmerBasePrice', 'Farmer Base Price')}</span>
                <span className="font-semibold text-gray-900">{formatPrice(product.farmerPrice)} /{product.unit}</span>
              </div>

              <div className="flex justify-between text-gray-600">
                <span>{t('colDistance', 'Distance')}</span>
                <span className="font-semibold text-gray-900">{formatDistance(product.distanceKm)}</span>
              </div>

              <div className="flex justify-between text-gray-600">
                <span>{t('logisticsCost', 'Logistics Cost')}</span>
                <span className="font-semibold text-gray-900">{formatPrice(product.logisticsCharge)} /{product.unit}</span>
              </div>

              <div className="pt-2 border-t border-green-200 flex justify-between items-baseline text-base font-bold text-gray-900">
                <span>{t('youPay', 'You Pay')}</span>
                <span className="text-xl font-extrabold text-green-700">{formatPrice(unitPrice)} /{product.unit}</span>
              </div>
            </div>
          </div>

          {/* Quantity Selector & Dynamic Total */}
          <div className="flex items-center justify-between pt-2">
            <div>
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">
                {t('quantity', 'Select Quantity')} ({product.unit})
              </span>
              <div className="flex items-center gap-3 border border-gray-300 rounded-xl p-1 w-fit bg-white">
                <button
                  type="button"
                  onClick={() => setSelectedQty(prev => Math.max(1, prev - 1))}
                  className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center font-bold text-base text-gray-900">{selectedQty}</span>
                <button
                  type="button"
                  onClick={() => setSelectedQty(prev => prev + 1)}
                  className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="text-right">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">
                {t('totalPrice', 'Total Price')}
              </span>
              <span className="text-2xl font-black text-green-700">
                {formatPrice(totalPrice)}
              </span>
            </div>
          </div>

          {/* Full-Width Add to Cart Button */}
          <button
            onClick={handleAdd}
            className="w-full py-4 rounded-2xl bg-green-600 hover:bg-green-700 text-white font-extrabold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-green-600/20 active:scale-98"
          >
            <ShoppingCart className="w-5 h-5" />
            <span>{t('addToCart', 'Add to Cart')} ({selectedQty} {product.unit})</span>
          </button>

          {/* Expandable Farmer Details Section */}
          <div className="border-t border-gray-100 pt-4">
            <button
              onClick={() => setFarmerDetailsOpen(!farmerDetailsOpen)}
              className="w-full flex items-center justify-between text-xs font-bold text-gray-700 uppercase tracking-wider"
            >
              <span>About Farm & Direct Dispatch</span>
              {farmerDetailsOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {farmerDetailsOpen && (
              <div className="mt-3 text-xs text-gray-600 space-y-2 leading-relaxed bg-gray-50 p-4 rounded-xl border border-gray-100">
                <p>
                  Produce is harvested upon order confirmation directly by <strong>{product.farmerName}</strong> in <strong>{product.village}</strong>.
                </p>
                <p>
                  Zero chemical preservatives used. Transport vehicle departs within 4 hours of field harvest.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
