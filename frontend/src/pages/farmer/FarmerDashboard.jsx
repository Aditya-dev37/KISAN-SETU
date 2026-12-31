import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Package, 
  CheckCircle2, 
  Clock, 
  TrendingUp, 
  Store, 
  Mic, 
  Truck, 
  ArrowUpRight,
  ShieldCheck,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { farmerService } from '../../services/farmerService';
import { formatPrice } from '../../utils/formatters';
import { StatusBadge } from '../../components/Badge';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { useAuth } from '../../context/AuthContext';

export const FarmerDashboard = () => {
  const navigate = useNavigate();
  const { t, translateCrop } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    farmerService.getDashboardStats()
      .then(res => setData(res))
      .catch(err => console.error("Error loading farmer stats", err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <LoadingSpinner text="Loading Farmer Command Center..." />;
  }

  const stats = data?.stats || {
    totalOrders: 47,
    completedOrders: 38,
    ordersToDispatch: 6,
    totalEarnings: 124500
  };

  const recentOrders = data?.recentOrders || [];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-green-700 bg-green-50 px-3 py-1 rounded-full w-fit mb-2 border border-green-200">
            <ShieldCheck className="w-4 h-4" />
            <span>Verified PM-KISAN Farmer Account • Nashik District</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
            {t('farmerDashboardTitle', 'Farmer Dashboard')}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {t('farmerDashboardSubtitle', 'Real-time harvest performance, pending dispatches, and market access shortcuts.')}
          </p>
        </div>
      </div>

      {/* Row 1: Four Stat Cards (4-Column Grid) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Orders */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-xs hover:shadow-md transition-shadow relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('totalOrders', 'Total Orders')}</span>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Package className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-extrabold text-gray-900">{stats.totalOrders}</span>
            <span className="text-xs text-green-600 font-medium ml-2">↑ 12%</span>
          </div>
          <div className="mt-2 text-xs text-gray-400">All seasonal contracts</div>
          <div className="absolute bottom-0 inset-x-0 h-1 bg-blue-500" />
        </div>

        {/* Completed Orders */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-xs hover:shadow-md transition-shadow relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('completedOrders', 'Completed')}</span>
            <div className="w-10 h-10 rounded-xl bg-green-50 text-green-600 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-extrabold text-gray-900">{stats.completedOrders}</span>
            <span className="text-xs text-gray-500 font-medium ml-2">81% fulfillment</span>
          </div>
          <div className="mt-2 text-xs text-gray-400">Delivered & settled</div>
          <div className="absolute bottom-0 inset-x-0 h-1 bg-green-500" />
        </div>

        {/* Orders to Dispatch */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-xs hover:shadow-md transition-shadow relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('ordersToDispatch', 'To Dispatch')}</span>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-extrabold text-amber-600">{stats.ordersToDispatch}</span>
            <span className="text-xs text-amber-700 font-medium ml-2">Action required</span>
          </div>
          <div className="mt-2 text-xs text-gray-400">Packaging ready for pickup</div>
          <div className="absolute bottom-0 inset-x-0 h-1 bg-amber-500" />
        </div>

        {/* Total Earnings */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-xs hover:shadow-md transition-shadow relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('totalEarnings', 'Total Earnings')}</span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl sm:text-3xl font-extrabold text-gray-900">
              {formatPrice(stats.totalEarnings)}
            </span>
          </div>
          <div className="mt-2 text-xs text-emerald-600 font-medium">Direct DBT deposited</div>
          <div className="absolute bottom-0 inset-x-0 h-1 bg-emerald-500" />
        </div>
      </div>

      {/* Row 2: Quick Actions (4-Column Grid) */}
      <div>
        <h2 className="text-lg font-bold text-gray-900 mb-4">{t('quickActions', 'Quick Marketplace Actions')}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            onClick={() => navigate('/farmer/store')}
            className="group p-5 bg-white rounded-2xl border border-gray-200/80 hover:border-green-500 shadow-xs hover:shadow-md transition-all text-left flex flex-col justify-between"
          >
            <div className="w-12 h-12 rounded-xl bg-green-50 text-green-600 flex items-center justify-center group-hover:scale-105 transition-transform mb-3">
              <Store className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center justify-between">
                <span className="font-bold text-gray-900">{t('navMyStore', 'My Store')}</span>
                <ArrowUpRight className="w-4 h-4 text-gray-400 group-hover:text-green-600" />
              </div>
              <p className="text-xs text-gray-500 mt-1">Manage farm inventory & list crops</p>
            </div>
          </button>

          <button
            onClick={() => navigate('/farmer/voice-listing')}
            className="group p-5 bg-white rounded-2xl border border-gray-200/80 hover:border-emerald-500 shadow-xs hover:shadow-md transition-all text-left flex flex-col justify-between"
          >
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform mb-3">
              <Mic className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center justify-between">
                <span className="font-bold text-gray-900">{t('navVoiceListing', 'Voice Listing')}</span>
                <ArrowUpRight className="w-4 h-4 text-gray-400 group-hover:text-emerald-600" />
              </div>
              <p className="text-xs text-gray-500 mt-1">Speak in Hindi/native language</p>
            </div>
          </button>

          <button
            onClick={() => navigate('/farmer/bulk-demand')}
            className="group p-5 bg-white rounded-2xl border border-gray-200/80 hover:border-blue-500 shadow-xs hover:shadow-md transition-all text-left flex flex-col justify-between"
          >
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-105 transition-transform mb-3">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center justify-between">
                <span className="font-bold text-gray-900">{t('navBulkDemand', 'Bulk Demand')}</span>
                <ArrowUpRight className="w-4 h-4 text-gray-400 group-hover:text-blue-600" />
              </div>
              <p className="text-xs text-gray-500 mt-1">View Exporter & Govt procurement</p>
            </div>
          </button>

          <button
            onClick={() => navigate('/farmer/mandi-prices')}
            className="group p-5 bg-white rounded-2xl border border-gray-200/80 hover:border-amber-500 shadow-xs hover:shadow-md transition-all text-left flex flex-col justify-between"
          >
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-105 transition-transform mb-3">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center justify-between">
                <span className="font-bold text-gray-900">{t('navMandi', 'Mandi Prices')}</span>
                <ArrowUpRight className="w-4 h-4 text-gray-400 group-hover:text-amber-600" />
              </div>
              <p className="text-xs text-gray-500 mt-1">Check nearby APMC market rates</p>
            </div>
          </button>
        </div>
      </div>

      {/* Row 3: Recent Orders Table */}
      <div className="bg-white rounded-2xl border border-gray-200/80 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-gray-900">{t('recentOrdersTitle', 'Recent Consumer Orders')}</h2>
            <p className="text-xs text-gray-500 mt-0.5">{t('recentOrdersSubtitle', 'Showing last 5 dispatches and active orders')}</p>
          </div>
          <span className="text-xs font-semibold text-green-700 bg-green-50 px-2.5 py-1 rounded-md border border-green-200">
            5 Orders
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-gray-50/70 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <th className="py-3.5 px-5">{t('colCrop', 'Crop')}</th>
                <th className="py-3.5 px-5">{t('colBuyer', 'Buyer')}</th>
                <th className="py-3.5 px-5">{t('colQuantity', 'Quantity')}</th>
                <th className="py-3.5 px-5">{t('colAmount', 'Amount')}</th>
                <th className="py-3.5 px-5">{t('colStatus', 'Status')}</th>
                <th className="py-3.5 px-5">{t('colDate', 'Date')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium text-gray-700">
              {recentOrders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50/80 transition-colors">
                  <td className="py-4 px-5 font-bold text-gray-900">
                    {translateCrop(order.crop)}
                  </td>
                  <td className="py-4 px-5 text-gray-600">
                    {order.buyer}
                  </td>
                  <td className="py-4 px-5">
                    {order.quantity}
                  </td>
                  <td className="py-4 px-5 font-semibold text-gray-900">
                    {order.amount}
                  </td>
                  <td className="py-4 px-5">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="py-4 px-5 text-xs text-gray-500">
                    {order.date}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
