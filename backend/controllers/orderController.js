import { orders as initialOrders } from '../mock/orders.js';

let ordersData = [...initialOrders];

export const getAllOrders = (req, res) => {
  try {
    const { status, role } = req.query;
    let list = [...ordersData];

    if (status && status !== 'All') {
      list = list.filter(o => o.status.toLowerCase() === status.toLowerCase());
    }

    // ─────────────────────────────────────────────
    // INTEGRATION POINT: Orders & Logistics Engine
    // Replace mock order generation with real order pipeline
    // Project owner will provide: Order schema, warehouse routing,
    // driver dispatch API, and SMS/WhatsApp notification triggers
    // Do NOT invent credentials or endpoints
    // ─────────────────────────────────────────────

    return res.status(200).json({
      success: true,
      data: list,
      total: list.length
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message || "Failed to fetch orders"
    });
  }
};

export const getOrderById = (req, res) => {
  try {
    const { id } = req.params;
    const order = ordersData.find(o => o.id === id || o.id === `#${id}`);

    if (!order) {
      return res.status(404).json({
        success: false,
        error: `Order ${id} not found`
      });
    }

    // ─────────────────────────────────────────────
    // INTEGRATION POINT: Live Order & Maps Tracking
    // Replace placeholder with real map component and GPS telemetry
    // Project owner will provide: maps provider, API key,
    // required location behavior (display only / routing / distance)
    // Do NOT hardcode any map API key
    // ─────────────────────────────────────────────

    return res.status(200).json({
      success: true,
      data: order
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message || "Failed to retrieve order"
    });
  }
};

export const createOrder = (req, res) => {
  try {
    const {
      buyerName,
      buyerPhone,
      deliveryAddress,
      items,
      farmerSubtotal,
      logisticsTotal,
      totalAmount
    } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({
        success: false,
        error: "Cart items cannot be empty"
      });
    }

    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const newOrderId = `#KS-2026-${randomSuffix}`;
    const today = new Date();
    const deliveryDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000); // 3 days from today

    const cropNames = items.map(i => i.name).join(', ');

    const newOrder = {
      id: newOrderId,
      farmerId: items[0]?.farmerId || "f-101",
      farmerName: items[0]?.farmerName || "Rameshwar Patil",
      village: items[0]?.village || "Pimpalgaon Baswant, Nashik",
      buyerId: "c-201",
      buyerName: buyerName || "Aditi Sharma",
      buyerPhone: buyerPhone || "+91 98112 33445",
      deliveryAddress: deliveryAddress || "Flat 402, Green Meadows, Kothrud, Pune, Maharashtra",
      items: items,
      cropNames: cropNames,
      totalAmount: totalAmount || (farmerSubtotal + logisticsTotal),
      farmerSubtotal: farmerSubtotal || totalAmount * 0.9,
      logisticsTotal: logisticsTotal || totalAmount * 0.1,
      status: "Pending",
      orderDate: today.toISOString().split('T')[0],
      estimatedDelivery: deliveryDate.toISOString().split('T')[0],
      trackingStage: 1,
      trackingTimeline: [
        { stage: "Order Confirmed", completed: true, timestamp: `${today.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}, ${today.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` },
        { stage: "Farmer Preparing", completed: false, timestamp: "Pending" },
        { stage: "Out for Delivery", completed: false, timestamp: "Pending" },
        { stage: "Delivered", completed: false, timestamp: "Pending" }
      ]
    };

    ordersData.unshift(newOrder);

    // ─────────────────────────────────────────────
    // INTEGRATION POINT: Order Checkout Pipeline
    // Replace mock return with atomic database transaction
    // Project owner will provide: Inventory decrement hook,
    // logistics dispatcher webhook, and invoice generation service
    // Do NOT invent credentials, endpoints, model formats, or datasets
    // ─────────────────────────────────────────────

    return res.status(201).json({
      success: true,
      data: newOrder,
      message: "Order placed successfully"
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message || "Failed to create order"
    });
  }
};
