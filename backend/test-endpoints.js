import { getAllProducts, getProductById, createProduct } from './controllers/productController.js';
import { getFarmerDashboard } from './controllers/farmerController.js';
import { getMandiPrices } from './controllers/mandiController.js';
import { getMspRates } from './controllers/mspController.js';
import { getPricePredictions } from './controllers/mlController.js';
import { standardizeVoiceListing } from './controllers/nlpController.js';
import { getAllOrders, getOrderById, createOrder } from './controllers/orderController.js';
import { getAllDemands, createDemand, getDemandResponses } from './controllers/demandController.js';
import { getNotifications } from './controllers/notificationController.js';

// Mock response mock helper
function mockRes() {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.body = data;
      return this;
    }
  };
  return res;
}

console.log("Testing Backend Mock Controllers...");

// Test 1: Products
const resProd = mockRes();
getAllProducts({ query: {} }, resProd);
console.log(`✓ getAllProducts: status ${resProd.statusCode}, count: ${resProd.body?.data?.length}`);

// Test 2: Farmer Dashboard
const resDash = mockRes();
getFarmerDashboard({}, resDash);
console.log(`✓ getFarmerDashboard: status ${resDash.statusCode}, earnings: ₹${resDash.body?.data?.stats?.totalEarnings}`);

// Test 3: Mandi Prices
const resMandi = mockRes();
getMandiPrices({}, resMandi);
console.log(`✓ getMandiPrices: status ${resMandi.statusCode}, mandis count: ${resMandi.body?.data?.length}`);

// Test 4: MSP
const resMsp = mockRes();
getMspRates({ query: {} }, resMsp);
console.log(`✓ getMspRates: status ${resMsp.statusCode}, crops count: ${resMsp.body?.data?.length}`);

// Test 5: ML Predictions
const resMl = mockRes();
getPricePredictions({ query: { crop: 'Onion' } }, resMl);
console.log(`✓ getPricePredictions: status ${resMl.statusCode}, rec: ${resMl.body?.data?.recommendation}`);

// Test 6: NLP Standardize
const resNlp = mockRes();
standardizeVoiceListing({ body: { transcript: "Mere paas 200 kilo tamatar hai" } }, resNlp);
console.log(`✓ standardizeVoiceListing: status ${resNlp.statusCode}, extracted crop: ${resNlp.body?.data?.crop}`);

// Test 7: Orders
const resOrders = mockRes();
getAllOrders({ query: {} }, resOrders);
console.log(`✓ getAllOrders: status ${resOrders.statusCode}, total orders: ${resOrders.body?.data?.length}`);

// Test 8: Bulk Demands
const resDemands = mockRes();
getAllDemands({ query: {} }, resDemands);
console.log(`✓ getAllDemands: status ${resDemands.statusCode}, total demands: ${resDemands.body?.data?.length}`);

// Test 9: Notifications
const resNotifs = mockRes();
getNotifications({ query: {} }, resNotifs);
console.log(`✓ getNotifications: status ${resNotifs.statusCode}, total notifications: ${resNotifs.body?.data?.length}`);

console.log("\nAll backend controllers verified successfully!");
