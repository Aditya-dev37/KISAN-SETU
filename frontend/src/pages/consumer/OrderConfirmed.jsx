import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2, PackageCheck, Calendar, ArrowRight, ShoppingBag, MapPin } from 'lucide-react';
import { formatPrice, getEstimatedDeliveryDate } from '../../utils/formatters';
import { useAuth } from '../../context/AuthContext';

export const OrderConfirmed = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useAuth();
  const order = location.state?.order || {
    id: "#KS-2026-8899",
    cropNames: "Nashik Red Onion, Junnar Hybrid Tomatoes",
    totalAmount: 1285,
    farmerName: "Rameshwar Patil",
    village: "Pimpalgaon Baswant, Nashik",
    items: [
      { name: "Nashik Red Onion", quantity: 5, unit: "kg", total: 775 },
      { name: "Junnar Hybrid Tomatoes", quantity: 4, unit: "kg", total: 510 }
    ]
  };

  const deliveryDateFormatted = getEstimatedDeliveryDate(3);

  return (
    <div className="max-w-2xl mx-auto py-8 px-4 text-center space-y-6">
      {/* Animated Checkmark Badge */}
      <div className="flex justify-center">
        <div className="w-24 h-24 rounded-full bg-green-100 text-green-600 flex items-center justify-center shadow-xl shadow-green-600/20 animate-in zoom-in duration-300">
          <CheckCircle2 className="w-14 h-14" />
        </div>
      </div>

      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-green-700 bg-green-50 px-3 py-1 rounded-full border border-green-200">
          {t('orderPlacedSuccess', 'Order Placed Successfully')}
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-gray-900 mt-2">
          {t('orderConfirmedTitle', 'Order Confirmed!')}
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          {t('farmerDispatchNotice', 'The farmer has received your harvest dispatch request.')}
        </p>
      </div>

      {/* Order Details Card */}
      <div className="bg-white rounded-3xl border border-gray-200/80 shadow-xs p-6 text-left space-y-4">
        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
          <div>
            <span className="text-xs text-gray-400 font-semibold">{t('orderReference', 'Order Reference')}:</span>
            <p className="text-lg font-mono font-black text-gray-900">{order.id}</p>
          </div>

          <div className="text-right">
            <span className="text-xs text-gray-400 font-semibold">{t('estDeliveryDate', 'Estimated Delivery')}:</span>
            <p className="text-sm font-bold text-green-700 flex items-center gap-1.5 mt-0.5">
              <Calendar className="w-4 h-4" />
              <span>{deliveryDateFormatted}</span>
            </p>
          </div>
        </div>

        {/* Items list */}
        <div>
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
            {t('procuredItems', 'Procured Harvest Items')}
          </h3>
          <div className="space-y-2">
            {order.items?.map((item, idx) => (
              <div key={idx} className="flex justify-between items-center text-sm py-2 px-3 bg-gray-50 rounded-xl">
                <span className="font-semibold text-gray-800">
                  {item.name} <span className="text-xs text-gray-400 font-normal">({item.quantity} {item.unit})</span>
                </span>
                <span className="font-bold text-gray-900">{formatPrice(item.total || 350)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Total Row */}
        <div className="pt-3 border-t border-gray-100 flex items-baseline justify-between">
          <span className="font-bold text-gray-700">{t('totalPaid', 'Total Paid (Inclusive of Direct Logistics)')}</span>
          <span className="text-xl font-black text-green-700">{formatPrice(order.totalAmount)}</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
        <button
          onClick={() => navigate('/consumer/orders')}
          className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-green-600 hover:bg-green-700 text-white font-bold text-sm transition-colors shadow-md shadow-green-600/20"
        >
          {t('trackOrderLive', 'View My Orders & Track')}
        </button>

        <button
          onClick={() => navigate('/consumer/marketplace')}
          className="w-full sm:w-auto px-6 py-3.5 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 font-bold text-sm transition-colors"
        >
          {t('continueShopping', 'Continue Shopping')}
        </button>
      </div>
    </div>
  );
};
