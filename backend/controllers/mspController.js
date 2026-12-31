import { mspRates } from '../mock/msp.js';

export const getMspRates = (req, res) => {
  try {
    const { crop, season } = req.query;
    let results = [...mspRates];

    if (crop) {
      results = results.filter(m => m.crop.toLowerCase().includes(crop.toLowerCase()));
    }

    if (season && season !== 'All') {
      results = results.filter(m => m.season.toLowerCase() === season.toLowerCase());
    }

    // ─────────────────────────────────────────────
    // INTEGRATION POINT: MSP Data API
    // Replace mock MSP data with real API response
    // Project owner will provide: API key, endpoint URL,
    // query parameters, response format
    // Do NOT invent credentials or endpoints
    // ─────────────────────────────────────────────

    return res.status(200).json({
      success: true,
      data: results,
      effectiveSeason: "2025-2026 Kharif & Rabi Season"
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message || "Failed to fetch MSP rates"
    });
  }
};
