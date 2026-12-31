import { orders } from '../mock/orders.js';

export const getFarmerDashboard = (req, res) => {
  try {
    // ─────────────────────────────────────────────
    // INTEGRATION POINT: Farmer Analytics Service
    // Replace this mock return with a real implementation
    // Project owner will provide: Analytics DB views, payment ledger
    // reconciliation endpoint, and dispatch queue worker
    // Do NOT invent credentials, endpoints, model formats, or datasets
    // ─────────────────────────────────────────────

    const stats = {
      totalOrders: 47,
      completedOrders: 38,
      ordersToDispatch: 6,
      totalEarnings: 124500,
      currency: "₹"
    };

    const quickActions = [
      { id: "action-store", title: "My Store", path: "/farmer/store", icon: "Store", description: "Manage farm inventory & list crops" },
      { id: "action-voice", title: "Voice Listing", path: "/farmer/voice-listing", icon: "Mic", description: "Speak in local language to list produce" },
      { id: "action-demand", title: "Bulk Demand", path: "/farmer/bulk-demand", icon: "Truck", description: "View exporter & govt contracts" },
      { id: "action-mandi", title: "Mandi Prices", path: "/farmer/mandi-prices", icon: "TrendingUp", description: "Check nearby APMC market rates" }
    ];

    // 5 Recent Orders for the dashboard table
    const recentOrders = orders.slice(0, 5).map(o => ({
      id: o.id,
      crop: o.cropNames,
      buyer: o.buyerName,
      quantity: `${o.items[0]?.quantity || 10} ${o.items[0]?.unit || 'kg'}`,
      amount: `₹${o.totalAmount.toLocaleString('en-IN')}`,
      status: o.status, // Delivered (green), Pending (yellow), Dispatched (blue)
      date: o.orderDate
    }));

    return res.status(200).json({
      success: true,
      data: {
        stats,
        quickActions,
        recentOrders
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message || "Failed to load dashboard data"
    });
  }
};
