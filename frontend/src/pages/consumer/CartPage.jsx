import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Trash2, 
  Plus, 
  Minus, 
  CheckCircle2, 
  ShieldCheck, 
  ArrowRight, 
  ShoppingBag, 
  Truck, 
  Loader2,
  AlertCircle,
  MapPin,
  Clock
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { orderService } from '../../services/orderService';
import { formatPrice } from '../../utils/formatters';
import { EmptyState } from '../../components/EmptyState';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';

export const CartPage = () => {
  const navigate = useNavigate();
  const { farmerGroups, totalItemsCount, totalProduceCost, totalLogisticsCost, grandTotal, updateQuantity, removeFromCart, clearCart } = useCart();
  const { showToast } = useToast();
  const { t, translateCrop, translateUnit } = useAuth();
  const [placingOrder, setPlacingOrder] = useState(false);

  const handlePlaceOrder = async () => {
    if (farmerGroups.length === 0) return;
    setPlacingOrder(true);

    try {
      // Gather all items
      const allItems = farmerGroups.flatMap(g => g.items);
      const res = await orderService.createOrder({
        buyerName: "Aditi Sharma",
        buyerPhone: "+91 98112 33445",
        deliveryAddress: "Flat 402, Green Meadows, Kothrud, Pune, Maharashtra",
        items: allItems,
        farmerSubtotal: totalProduceCost,
        logisticsTotal: totalLogisticsCost,
        totalAmount: grandTotal
      });

      setTimeout(() => {
        setPlacingOrder(false);
        clearCart();
        navigate('/consumer/order-confirmed', {
          state: {
            order: res
          }
        });
      }, 1000);
    } catch (err) {
      setPlacingOrder(false);
      showToast("Order placement failed", "error");
    }
  };

  if (farmerGroups.length === 0) {
    return (
      <EmptyState
        icon={ShoppingBag}
        title={t('emptyCartTitle', "Your Cart is Empty")}
        message={t('emptyCartMsg', "You haven't added any farm fresh produce to your cart yet.")}
        actionLabel={t('exploreProduce', "Explore Farm Produce")}
        onAction={() => navigate('/consumer/marketplace')}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
          {t('cartTitle', 'Review & Place Order')}
        </h1>
        <p className="text-sm text-gray-500 mt-0.5">
          {t('cartSubtitle', 'Items grouped by local farmer for efficient direct dispatch routing.')}
        </p>
      </div>

      {/* Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left (Wider, 8 Cols): Items Grouped by Farmer */}
        <div className="lg:col-span-8 space-y-6">
          {farmerGroups.map((group) => (
            <div
              key={group.farmerId}
              className="bg-white rounded-3xl border border-gray-200/80 shadow-xs overflow-hidden"
            >
              {/* Farmer Group Header */}
              <div className="p-4 sm:p-5 border-b border-gray-100 bg-gray-50/70 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-green-100 text-green-700 font-bold text-xs flex items-center justify-center">
                    {group.farmerName.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 font-bold text-gray-900 text-sm">
                      <span>{t('dispatchFrom', 'Dispatch from')} {group.farmerName}</span>
                      {group.verified && <CheckCircle2 className="w-3.5 h-3.5 text-green-600" />}
                    </div>
                    <p className="text-xs text-gray-400">{group.village}</p>
                  </div>
                </div>

                <div className="text-right text-xs">
                  <span className="text-gray-400">{t('logisticsFee', 'Logistics dispatch')}:</span>
                  <span className="font-bold text-gray-800 ml-1">
                    {formatPrice(group.logisticsSubtotal)}
                  </span>
                </div>
              </div>

              {/* Item Rows */}
              <div className="divide-y divide-gray-100 p-2 sm:p-4">
                {group.items.map((item) => (
                  <div key={item.id} className="p-3 sm:p-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-16 rounded-xl object-cover border border-gray-100 shrink-0"
                      />
                      <div className="min-w-0">
                        <h4 className="font-bold text-gray-900 text-sm truncate">{translateCrop(item.name)}</h4>
                        <p className="text-xs text-gray-500">
                          {t('farmerBasePrice', 'Produce')}: {formatPrice(item.farmerPrice)}/{translateUnit(item.unit)} • {t('logisticsCost', 'Logistics')}: {formatPrice(item.logisticsCharge)}/{translateUnit(item.unit)}
                        </p>
                        <p className="text-xs font-semibold text-green-700 sm:hidden mt-1">
                          {t('totalPrice', 'Line Total')}: {formatPrice(item.lineTotal)}
                        </p>
                      </div>
                    </div>

                    {/* Quantity Selector & Line Total */}
                    <div className="flex items-center gap-4 shrink-0">
                      <div className="flex items-center border border-gray-200 rounded-xl p-0.5 bg-gray-50">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="p-1 rounded-lg text-gray-600 hover:bg-white transition-colors"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs font-bold text-gray-900">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="p-1 rounded-lg text-gray-600 hover:bg-white transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="hidden sm:block text-right w-24">
                        <span className="text-sm font-extrabold text-gray-900">
                          {formatPrice(item.lineTotal)}
                        </span>
                      </div>

                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Group Subtotal Footer */}
              <div className="px-5 py-3 bg-gray-50/50 border-t border-gray-100 flex items-center justify-between text-xs text-gray-600 font-medium">
                <span>{t('produceSubtotal', 'Farmer Subtotal')}: {formatPrice(group.farmerSubtotal)} + {t('logisticsFee', 'Logistics')}: {formatPrice(group.logisticsSubtotal)}</span>
                <span className="font-bold text-gray-900 text-sm">{t('totalPrice', 'Group Total')}: {formatPrice(group.groupTotal)}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Right Panel (4 Cols): Order Summary */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-gray-200/80 shadow-xs p-6 space-y-5 sticky top-24">
          <h2 className="text-lg font-bold text-gray-900 pb-3 border-b border-gray-100">
            {t('orderSummary', 'Order Payout Summary')}
          </h2>

          {/* Delivery Address Card */}
          <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200 flex items-start gap-2.5 text-xs">
            <MapPin className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-gray-900">Delivery Address:</p>
              <p className="text-gray-600 mt-0.5">Flat 402, Green Meadows, Kothrud, Pune, Maharashtra</p>
              <p className="text-[11px] text-green-700 font-semibold mt-1 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                <span>Standard Delivery (4 - 8 Hours)</span>
              </p>
            </div>
          </div>

          <div className="space-y-2.5 text-xs text-gray-600">
            {farmerGroups.map((g) => (
              <div key={g.farmerId} className="flex justify-between">
                <span>{g.farmerName} ({g.items.length} items)</span>
                <span className="font-semibold text-gray-900">{formatPrice(g.groupTotal)}</span>
              </div>
            ))}

            <div className="pt-3 border-t border-gray-100 space-y-2">
              <div className="flex justify-between text-gray-500">
                <span>Total Items Volume:</span>
                <span className="font-semibold text-gray-700">{totalItemsCount} units</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>Items Total Price:</span>
                <span className="font-bold text-gray-900">{formatPrice(totalProduceCost)}</span>
              </div>
              <div className="flex justify-between items-center bg-green-50/80 p-2.5 rounded-xl border border-green-200">
                <span className="font-bold text-green-900 flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-green-700" />
                  <span>Delivery & Transport Cost:</span>
                </span>
                <span className="font-extrabold text-green-800 text-xs">+{formatPrice(totalLogisticsCost)}</span>
              </div>
              <div className="flex justify-between text-green-700 font-semibold px-1">
                <span>Kisan Setu Platform Fee (0%):</span>
                <span className="font-bold">₹0 (Free)</span>
              </div>
            </div>

            <div className="pt-3 border-t-2 border-dashed border-gray-200 flex items-baseline justify-between text-base font-extrabold text-gray-900">
              <div>
                <span className="block text-sm font-bold text-gray-900">Total Price to Pay</span>
                <span className="text-[10px] text-gray-500 font-normal">Includes Items + Delivery Cost</span>
              </div>
              <span className="text-2xl font-black text-green-700">
                {formatPrice(grandTotal)}
              </span>
            </div>
          </div>

          <div className="p-3 bg-green-50/70 border border-green-200/80 rounded-xl text-[11px] text-green-800 space-y-1">
            <p className="font-semibold flex items-center gap-1">
              <Truck className="w-3.5 h-3.5" />
              <span>Hyperlocal Direct Transit Guaranteed</span>
            </p>
            <p className="text-green-700">
              Zero middlemen commission. Estimated delivery within 4 to 8 hours.
            </p>
          </div>

          {/* Place Order Button (Instant Confirm, No Payment Screen) */}
          <button
            onClick={handlePlaceOrder}
            disabled={placingOrder}
            className="w-full py-4 rounded-2xl bg-green-600 hover:bg-green-700 text-white font-extrabold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-green-600/20 active:scale-98"
          >
            {placingOrder ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>{t('orderPlacing', 'Confirming Order...')}</span>
              </>
            ) : (
              <>
                <span>{t('placeOrderDirectly', 'Place Order Directly')}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
