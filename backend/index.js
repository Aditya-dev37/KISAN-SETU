import './loadEnv.js';
import express from 'express';
import cors from 'cors';

import productRoutes from './routes/productRoutes.js';
import farmerRoutes from './routes/farmerRoutes.js';
import mandiRoutes from './routes/mandiRoutes.js';
import mspRoutes from './routes/mspRoutes.js';
import mlRoutes from './routes/mlRoutes.js';
import nlpRoutes from './routes/nlpRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import demandRoutes from './routes/demandRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import smartSellRoutes from './routes/smartSellRoutes.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ limit: '25mb', extended: true }));

// API Route Mounts
app.use('/api/products', productRoutes);
app.use('/api/farmer', farmerRoutes);
app.use('/api/mandi', mandiRoutes);
app.use('/api/msp', mspRoutes);
app.use('/api/ml', mlRoutes);
app.use('/api/nlp', nlpRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/bulk-demands', demandRoutes);
app.use('/api/demands', demandRoutes); // For /api/demands/responses/:demandId
app.use('/api/notifications', notificationRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/smart-sell', smartSellRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: "Kisan Setu Backend Mock API Server is running",
    timestamp: new Date().toISOString()
  });
});

// Fallback 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: `Endpoint not found: ${req.method} ${req.originalUrl}`
  });
});

app.listen(PORT, () => {
  console.log(`\n======================================================`);
  console.log(`🌾 Kisan Setu Backend Server listening on port ${PORT}`);
  console.log(`📡 Mock APIs active with in-memory persistence`);
  console.log(`======================================================\n`);
});
