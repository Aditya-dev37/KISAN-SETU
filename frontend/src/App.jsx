import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { LocationProvider } from './context/LocationContext';
import { DashboardLayout } from './layouts/DashboardLayout';

// Landing Page
import { LandingPage } from './pages/LandingPage';

// Farmer Screens (9)
import { FarmerDashboard } from './pages/farmer/FarmerDashboard';
import { SmartSell } from './pages/farmer/SmartSell';
import { MspPrices } from './pages/farmer/MspPrices';
import { MandiPrices } from './pages/farmer/MandiPrices';
import { PriceIntelligence } from './pages/farmer/PriceIntelligence';
import { MyStore } from './pages/farmer/MyStore';
import { VoiceListing } from './pages/farmer/VoiceListing';
import { BulkDemand } from './pages/farmer/BulkDemand';
import { FarmerNotifications } from './pages/farmer/FarmerNotifications';

// Consumer Screens (5)
import { Marketplace } from './pages/consumer/Marketplace';
import { ProductDetail } from './pages/consumer/ProductDetail';
import { CartPage } from './pages/consumer/CartPage';
import { OrderConfirmed } from './pages/consumer/OrderConfirmed';
import { MyOrders } from './pages/consumer/MyOrders';
import { OrderTracking } from './pages/consumer/OrderTracking';
import { ConsumerNotifications } from './pages/consumer/ConsumerNotifications';

// Exporter Screens (2)
import { PostDemand } from './pages/exporter/PostDemand';
import { ExporterOrders } from './pages/exporter/ExporterOrders';

// AI Chatbot Widget
import { ChatbotWidget } from './components/ChatbotWidget';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <LocationProvider>
          <ToastProvider>
            <CartProvider>
              <Routes>
              {/* Landing & Role Selection */}
              <Route path="/" element={<LandingPage />} />

              {/* Farmer Portal (9 Screens) */}
              <Route path="/farmer" element={<DashboardLayout role="farmer" />}>
                <Route index element={<Navigate to="/farmer/dashboard" replace />} />
                <Route path="dashboard" element={<FarmerDashboard />} />
                <Route path="smart-sell" element={<SmartSell />} />
                <Route path="msp-prices" element={<MspPrices />} />
                <Route path="mandi-prices" element={<MandiPrices />} />
                <Route path="price-intelligence" element={<PriceIntelligence />} />
                <Route path="store" element={<MyStore />} />
                <Route path="voice-listing" element={<VoiceListing />} />
                <Route path="bulk-demand" element={<BulkDemand />} />
                <Route path="notifications" element={<FarmerNotifications />} />
              </Route>

              {/* Consumer Portal (Marketplace -> Detail -> Cart -> Confirmed -> Orders -> Track) */}
              <Route path="/consumer" element={<DashboardLayout role="consumer" />}>
                <Route index element={<Navigate to="/consumer/marketplace" replace />} />
                <Route path="marketplace" element={<Marketplace />} />
                <Route path="product/:id" element={<ProductDetail />} />
                <Route path="cart" element={<CartPage />} />
                <Route path="order-confirmed" element={<OrderConfirmed />} />
                <Route path="orders" element={<MyOrders />} />
                <Route path="track/:orderId" element={<OrderTracking />} />
                <Route path="notifications" element={<ConsumerNotifications />} />
              </Route>

              {/* Exporter Portal (2 Screens) */}
              <Route path="/exporter" element={<DashboardLayout role="exporter" />}>
                <Route index element={<Navigate to="/exporter/orders" replace />} />
                <Route path="post-demand" element={<PostDemand />} />
                <Route path="orders" element={<ExporterOrders />} />
              </Route>

              {/* Catch-all fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>

            {/* Global Kisan Setu AI Assistant Floating in Bottom-Left */}
            <ChatbotWidget />
          </CartProvider>
        </ToastProvider>
      </LocationProvider>
    </AuthProvider>
  </BrowserRouter>
  );
}
