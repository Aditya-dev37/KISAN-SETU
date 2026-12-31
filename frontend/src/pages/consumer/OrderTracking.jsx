import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  CheckCircle2, 
  Clock, 
  Truck, 
  Home, 
  MapPin, 
  Calendar,
  Package,
  ShieldCheck,
  Building2
} from 'lucide-react';
import { orderService } from '../../services/orderService';
import { formatPrice, formatDate } from '../../utils/formatters';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { useAuth } from '../../context/AuthContext';

export const OrderTracking = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { t } = useAuth();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderService.getOrderById(orderId)
      .then(res => setOrder(res))
      .catch(err => {
        console.error("Order tracking load error", err);
        // Fallback default
        setOrder({
          id: `#${orderId}`,
          farmerName: "Rameshwar Patil",
          village: "Pimpalgaon Baswant, Nashik",
          cropNames: "Nashik Red Onion, Junnar Hybrid Tomatoes",
          deliveryAddress: "Flat 402, Green Meadows, Kothrud, Pune, Maharashtra",
          totalAmount: 1285,
          trackingStage: 2,
          orderDate: "2026-09-04",
          estimatedDelivery: "2026-09-07",
          items: [
            { name: "Nashik Red Onion", quantity: 5, unit: "kg", total: 775 },
            { name: "Junnar Hybrid Tomatoes", quantity: 4, unit: "kg", total: 510 }
          ],
          trackingTimeline: [
            { stage: "Order Confirmed", completed: true, timestamp: "04 Sep 2026, 09:30 AM" },
            { stage: "Farmer Preparing", completed: true, timestamp: "04 Sep 2026, 11:15 AM" },
            { stage: "Out for Delivery", completed: false, timestamp: "Pending" },
            { stage: "Delivered", completed: false, timestamp: "Pending" }
          ]
        });
      })
      .finally(() => setLoading(false));
  }, [orderId]);

  if (loading) {
    return <LoadingSpinner text="Connecting to logistics tracking satellite..." />;
  }

  const stages = [
    {
      title: "Order Confirmed",
      icon: CheckCircle2,
      desc: "Order routed to local farmer",
      timestamp: order.trackingTimeline?.[0]?.timestamp || "04 Sep 2026, 09:30 AM",
      status: "completed"
    },
    {
      title: "Farmer Preparing",
      icon: Package,
      desc: "Produce being handpicked & packed",
      timestamp: order.trackingTimeline?.[1]?.timestamp || "In Progress",
      status: "active" // Pulsing amber dot
    },
    {
      title: "Out for Delivery",
      icon: Truck,
      desc: "Direct electric agri-van in transit",
      timestamp: order.trackingTimeline?.[2]?.timestamp || "Pending",
      status: "pending"
    },
    {
      title: "Delivered",
      icon: Home,
      desc: "Delivered at your doorstep",
      timestamp: order.trackingTimeline?.[3]?.timestamp || "Pending",
      status: "pending"
    }
  ];

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <button
        onClick={() => navigate('/consumer/orders')}
        className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-green-600 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{t('back', 'Back to My Orders')}</span>
      </button>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <span className="text-xs font-mono font-bold text-green-700 bg-green-50 px-2.5 py-1 rounded-md border border-green-200">
            {order.id}
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight mt-1.5">
            {t('trackingTitle', 'Live Dispatch Tracking')}
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Real-time farm-to-table transit updates with direct driver telemetry.
          </p>
        </div>

        <div className="text-right">
          <span className="text-xs text-gray-400 font-semibold block">Estimated Delivery</span>
          <span className="text-base font-bold text-gray-900">{formatDate(order.estimatedDelivery)}</span>
        </div>
      </div>

      {/* Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: 4-Stage Vertical Stepper (5 Cols) */}
        <div className="lg:col-span-5 bg-white p-6 sm:p-7 rounded-3xl border border-gray-200/80 shadow-xs space-y-6">
          <h2 className="text-base font-bold text-gray-900 pb-3 border-b border-gray-100">
            Fulfillment Journey
          </h2>

          <div className="relative pl-6 space-y-8 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-200">
            {stages.map((stage, idx) => {
              const StageIcon = stage.icon;
              const isCompleted = stage.status === 'completed';
              const isActive = stage.status === 'active';

              return (
                <div key={idx} className="relative group">
                  {/* Stepper Dot */}
                  <div className="absolute -left-[30px] top-1">
                    {isCompleted ? (
                      <div className="w-6 h-6 rounded-full bg-green-600 text-white flex items-center justify-center shadow-xs">
                        <CheckCircle2 className="w-4 h-4" />
                      </div>
                    ) : isActive ? (
                      <div className="relative flex items-center justify-center">
                        <span className="animate-ping absolute inline-flex h-5 w-5 rounded-full bg-amber-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-4 w-4 bg-amber-500 border-2 border-white shadow-xs" />
                      </div>
                    ) : (
                      <div className="w-5 h-5 rounded-full bg-gray-200 border-2 border-white" />
                    )}
                  </div>

                  {/* Stage Content */}
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className={`text-sm font-bold ${isActive ? 'text-amber-700' : isCompleted ? 'text-gray-900' : 'text-gray-400'}`}>
                        {stage.title}
                      </h3>
                      <span className={`text-[11px] font-medium ${isActive ? 'text-amber-600 font-bold' : 'text-gray-400'}`}>
                        {stage.timestamp}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">{stage.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Order Details Card & Live Map Placeholder (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Live Map Telemetry & Geolocation View */}
          <div className="bg-white rounded-3xl border border-gray-200/80 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/60">
              <span className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-green-600" />
                <span>Live Route & GPS Telemetry</span>
              </span>
              <span className="text-[11px] font-semibold text-green-700 bg-green-50 px-2 py-0.5 rounded-md border border-green-200">
                Pimpalgaon APMC (19.99° N) → Kothrud (18.52° N)
              </span>
            </div>

            {/* Interactive Route Canvas Placeholder */}
            {/* ─────────────────────────────────────────────
                INTEGRATION POINT: Maps / Geolocation
                Replace placeholder with real map component
                Project owner will provide: maps provider, API key,
                required location behavior (display only / routing / distance)
                Do NOT hardcode any map API key
                ───────────────────────────────────────────── */}
            <div className="w-full h-72 bg-gradient-to-b from-gray-900 to-gray-800 p-6 flex flex-col justify-between text-white relative overflow-hidden">
              {/* Route line simulation */}
              <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#22c55e_1px,transparent_1px)] [background-size:16px_16px]" />
              
              <div className="relative z-10 flex items-center justify-between">
                <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 text-xs">
                  <div className="w-2.5 h-2.5 rounded-full bg-green-400 animate-ping" />
                  <span className="font-semibold">Transit Vehicle: MH-15-EG-4402 (EV Agri-Van)</span>
                </div>
                <span className="text-xs font-mono text-gray-300">Speed: 42 km/h</span>
              </div>

              {/* Waypoint Diagram */}
              <div className="relative z-10 py-6 px-4">
                <div className="relative flex items-center justify-between">
                  {/* Dashed Line */}
                  <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 border-t-2 border-dashed border-green-500/60" />
                  
                  {/* Origin */}
                  <div className="relative flex flex-col items-center">
                    <div className="w-8 h-8 rounded-full bg-green-600 text-white flex items-center justify-center text-xs font-bold ring-4 ring-green-600/30">
                      F
                    </div>
                    <span className="text-[11px] font-bold mt-1 text-gray-300">Farm (Nashik)</span>
                    <span className="text-[9px] text-gray-400">08:00 AM</span>
                  </div>

                  {/* Vehicle in Transit */}
                  <div className="relative flex flex-col items-center">
                    <div className="w-9 h-9 rounded-full bg-amber-500 text-white flex items-center justify-center shadow-lg shadow-amber-500/50 ring-4 ring-amber-500/30 animate-pulse">
                      <Truck className="w-4 h-4" />
                    </div>
                    <span className="text-[11px] font-bold mt-1 text-amber-400">In Transit</span>
                    <span className="text-[9px] text-gray-400">Current GPS Active</span>
                  </div>

                  {/* Destination */}
                  <div className="relative flex flex-col items-center">
                    <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold ring-4 ring-blue-600/30">
                      C
                    </div>
                    <span className="text-[11px] font-bold mt-1 text-gray-300">Home (Pune)</span>
                    <span className="text-[9px] text-gray-400">ETA 2:30 PM</span>
                  </div>
                </div>
              </div>

              {/* Bottom API Key Plug-in prompt */}
              <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pt-3 border-t border-white/10 text-xs text-gray-400">
                <span>API integration: Ready to receive Google Maps / MapmyIndia Key</span>
                <span className="text-[11px] font-mono text-green-400 bg-green-950/60 px-2 py-0.5 rounded border border-green-800">
                  MAPS_API_KEY=pending
                </span>
              </div>
            </div>
          </div>

          {/* Order Details Breakdown Card */}
          <div className="bg-white rounded-3xl border border-gray-200/80 shadow-xs p-6 space-y-4">
            <h3 className="text-sm font-bold text-gray-900 pb-2 border-b border-gray-100">
              Order Details & Delivery Address
            </h3>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500">Farmer Source:</span>
                <span className="font-semibold text-gray-900">{order.farmerName} ({order.village})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Delivery Address:</span>
                <span className="font-semibold text-gray-900 text-right max-w-xs">{order.deliveryAddress}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Crops:</span>
                <span className="font-semibold text-gray-900">{order.cropNames}</span>
              </div>
              <div className="pt-2 border-t border-gray-100 flex justify-between text-sm font-bold">
                <span>Total Amount:</span>
                <span className="text-green-700">{formatPrice(order.totalAmount)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
