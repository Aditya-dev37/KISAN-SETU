import { demands as initialDemands } from '../mock/demands.js';

let demandsData = [...initialDemands];

export const getAllDemands = (req, res) => {
  try {
    const { type, status, role, farmerId } = req.query;
    let list = [...demandsData];

    if (type && type !== 'all') {
      list = list.filter(d => d.type === type);
    }

    if (status && status !== 'all') {
      list = list.filter(d => d.status.toLowerCase() === status.toLowerCase());
    }

    // PRIVACY ENFORCEMENT: When viewed by farmers, do NOT expose other farmers' responses!
    // Farmers must only see response count and their own private response.
    if (role !== 'exporter') {
      list = list.map(d => {
        const { responses, ...rest } = d;
        const myResponse = (farmerId && responses) 
          ? responses.find(r => r.farmerId === farmerId) 
          : null;
        return {
          ...rest,
          responsesCount: responses ? responses.length : (d.responsesCount || 0),
          myResponse: myResponse || null
        };
      });
    }

    return res.status(200).json({
      success: true,
      data: list,
      total: list.length
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message || "Failed to fetch demands"
    });
  }
};

export const createDemand = (req, res) => {
  try {
    const {
      buyerName,
      crop,
      requiredQuantity,
      unit,
      minQuantity,
      qualityGrade,
      preferredState,
      preferredDistrict,
      targetPrice,
      deadline,
      description
    } = req.body;

    if (!crop || !requiredQuantity || !targetPrice) {
      return res.status(400).json({
        success: false,
        error: "Crop, required quantity, and expected price are mandatory"
      });
    }

    const newDemand = {
      id: `dem-${Date.now().toString().slice(-6)}`,
      type: "exporter",
      buyerName: buyerName || "Bharat Agro Exports Ltd",
      buyerType: "Verified Buyer",
      badgeColor: "blue",
      crop,
      requiredQuantity: Number(requiredQuantity),
      unit: unit || "tonne",
      minQuantity: Number(minQuantity) || 1,
      qualityGrade: qualityGrade || "A",
      preferredState: preferredState || "Maharashtra",
      preferredDistrict: preferredDistrict || "Nashik",
      targetPrice: Number(targetPrice),
      priceUnit: "quintal",
      deadline: deadline || new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      datePosted: new Date().toISOString().split('T')[0],
      status: "Open",
      description: description || "Institutional procurement requirement with farm-gate quality inspection.",
      responsesCount: 0,
      responses: []
    };

    demandsData.unshift(newDemand);

    // ─────────────────────────────────────────────
    // INTEGRATION POINT: Exporter Demand Broadcast
    // Replace mock return with push notification and SMS dispatcher
    // Project owner will provide: Farmer geospatial clustering API
    // and vernacular SMS gateway
    // Do NOT invent credentials, endpoints, model formats, or datasets
    // ─────────────────────────────────────────────

    return res.status(201).json({
      success: true,
      data: newDemand,
      message: "Demand posted — farmers in your preferred region will be notified"
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message || "Failed to create demand"
    });
  }
};

export const getDemandResponses = (req, res) => {
  try {
    const { demandId } = req.params;
    const demand = demandsData.find(d => d.id === demandId);

    if (!demand) {
      return res.status(404).json({
        success: false,
        error: `Demand ${demandId} not found`
      });
    }

    // ─────────────────────────────────────────────
    // INTEGRATION POINT: Farmer Bid & Matchmaking Service
    // Replace mock response list with smart contract bid evaluations
    // Project owner will provide: Match score ML service,
    // KYC verification check, and transport cost estimator
    // Do NOT invent credentials, endpoints, model formats, or datasets
    // ─────────────────────────────────────────────

    return res.status(200).json({
      success: true,
      data: demand.responses || [],
      demandDetails: {
        id: demand.id,
        crop: demand.crop,
        requiredQuantity: demand.requiredQuantity,
        unit: demand.unit,
        targetPrice: demand.targetPrice,
        status: demand.status
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message || "Failed to fetch demand responses"
    });
  }
};

export const respondToDemand = (req, res) => {
  try {
    const { demandId } = req.params;
    const { farmerId, farmerName, village, offeredQuantity, offeredPrice, notes } = req.body;

    const demand = demandsData.find(d => d.id === demandId);
    if (!demand) {
      return res.status(404).json({
        success: false,
        error: `Demand ${demandId} not found`
      });
    }

    const newResponse = {
      id: `resp-${Date.now().toString().slice(-6)}`,
      farmerId: farmerId || "f-101",
      farmerName: farmerName || "Rameshwar Patil",
      village: village || "Pimpalgaon Baswant, Nashik",
      verified: true,
      offeredQuantity: Number(offeredQuantity) || 5,
      unit: demand.unit,
      offeredPrice: Number(offeredPrice) || demand.targetPrice,
      matchScore: Math.floor(82 + Math.random() * 15),
      notes: notes || "Produce sorted to specification, ready for inspection.",
      status: "pending"
    };

    if (!demand.responses) demand.responses = [];
    demand.responses.unshift(newResponse);
    demand.responsesCount = demand.responses.length;

    return res.status(200).json({
      success: true,
      data: newResponse,
      responsesCount: demand.responsesCount,
      message: "Response sent ✓ — buyer will be notified"
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message || "Failed to submit response"
    });
  }
};

export const acceptDemandOffer = (req, res) => {
  try {
    const { demandId, responseId } = req.body;
    const demand = demandsData.find(d => d.id === demandId);

    if (!demand) {
      return res.status(404).json({
        success: false,
        error: "Demand not found"
      });
    }

    const response = demand.responses?.find(r => r.id === responseId);
    if (response) {
      response.status = "accepted";
    }

    demand.status = "In Progress";

    return res.status(200).json({
      success: true,
      message: "Offer accepted — farmer has been notified.",
      demand
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message || "Failed to accept offer"
    });
  }
};

export const deleteDemand = (req, res) => {
  try {
    const { id } = req.params;
    const index = demandsData.findIndex(d => d.id === id);

    if (index === -1) {
      return res.status(404).json({
        success: false,
        error: `Demand ${id} not found`
      });
    }

    const removed = demandsData.splice(index, 1)[0];

    return res.status(200).json({
      success: true,
      message: "Demand order removed successfully",
      data: removed
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message || "Failed to remove demand"
    });
  }
};

