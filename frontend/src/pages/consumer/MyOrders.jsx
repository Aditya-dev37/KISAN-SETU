import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingBag, Truck, Calendar, ArrowRight, CheckCircle2 } from 'lucide-react';
import { orderService } from '../../services/orderService';
import { formatPrice, formatDate } from '../../utils/formatters';
import { StatusBadge } from '../../components/Badge';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { EmptyState } from '../../components/EmptyState';
import { useAuth } from '../../context/AuthContext';

export const MyOrders = () => {
  const navigate = useNavigate();
  const { t } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('All');

  useEffect(() => {
    orderService.getOrders()
      .then(res => setOrders(res))
      .catch(err => console.error("Error loading consumer orders", err))
      .finally(() => setLoading(false));
  }, []);

  const filteredOrders = orders.filter(o => {
    if (activeTab === 'All') return true;
    if (activeTab === 'Pending') return o.status.toLowerCase() === 'pending';
    if (activeTab === 'In Transit') return o.status.toLowerCase() === 'dispatched' || o.status.toLowerCase() === 'in transit';
    if (activeTab === 'Delivered') return o.status.toLowerCase() === 'delivered';
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          {t('navMyOrders', 'My Orders')}
        </h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Track live dispatch status, delivery schedules, and farmer receipts.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex border-b border-gray-200">
        {['All', 'Pending', 'In Transit', 'Delivered'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`pb-3 px-5 text-sm font-bold border-b-2 transition-colors ${
              activeTab === tab
                ? 'border-green-600 text-green-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Orders List Layout */}
      {loading ? (
        <LoadingSpinner text="Fetching your orders..." />
      ) : filteredOrders.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="No orders found in this category"
          message="Explore fresh harvest available from local farmers and place your first order."
          actionLabel="Explore Marketplace"
          onAction={() => navigate('/consumer/marketplace')}
        />
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-2xl border border-gray-200/80 shadow-xs hover:shadow-md transition-shadow p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-2 flex-1 min-w-0">
                <div className="flex items-center gap-3">
                  <span className="font-mono font-black text-gray-900 text-base">{order.id}</span>
                  <StatusBadge status={order.status} />
                </div>

                <div>
                  <h3 className="text-base font-bold text-gray-900 leading-snug">{order.cropNames}</h3>
                  <p className="text-xs text-gray-500 flex items-center gap-1.5 mt-0.5">
                    <span>Direct dispatch by <strong>{order.farmerName}</strong> ({order.village})</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500 pt-1">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-gray-400" />
                    <span>Ordered: {formatDate(order.orderDate)}</span>
                  </div>
                  <div>•</div>
                  <div>
                    <span>Est. Delivery: <strong className="text-gray-700">{formatDate(order.estimatedDelivery)}</strong></span>
                  </div>
                </div>
              </div>

              {/* Amount & Track Button */}
              <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t sm:border-t-0 pt-3 sm:pt-0 border-gray-100 gap-3 shrink-0">
                <div className="text-left sm:text-right">
                  <span className="text-[11px] text-gray-400 block font-medium">Total Paid</span>
                  <span className="text-xl font-black text-gray-900">{formatPrice(order.totalAmount)}</span>
                </div>

                <button
                  onClick={() => navigate(`/consumer/track/${order.id.replace('#', '')}`)}
                  className="px-4 py-2.5 rounded-xl bg-green-50 hover:bg-green-100 text-green-700 font-bold text-xs flex items-center gap-1.5 transition-colors border border-green-200"
                >
                  <Truck className="w-4 h-4" />
                  <span>Track Order</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
