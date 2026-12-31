export const mandiPrices = [
  {
    id: "mandi-01",
    name: "Nashik APMC Mandi",
    district: "Nashik",
    state: "Maharashtra",
    distanceKm: 14,
    lastUpdated: new Date(Date.now() - 45 * 60 * 1000).toISOString(), // 45 mins ago -> Stale (>30 mins)
    crops: [
      { crop: "Onion (Red)", modalPrice: 2850, minPrice: 2400, maxPrice: 3200, unit: "quintal", arrivalsTonnes: 1250 },
      { crop: "Tomato (Hybrid)", modalPrice: 2400, minPrice: 2000, maxPrice: 2750, unit: "quintal", arrivalsTonnes: 620 },
      { crop: "Grapes (Seedless)", modalPrice: 7800, minPrice: 6500, maxPrice: 9200, unit: "quintal", arrivalsTonnes: 340 },
      { crop: "Pomegranate (Bhagwa)", modalPrice: 11500, minPrice: 9800, maxPrice: 13500, unit: "quintal", arrivalsTonnes: 180 },
      { crop: "Wheat", modalPrice: 2350, minPrice: 2200, maxPrice: 2500, unit: "quintal", arrivalsTonnes: 450 },
      { crop: "Soybean", modalPrice: 4750, minPrice: 4400, maxPrice: 5050, unit: "quintal", arrivalsTonnes: 390 }
    ]
  },
  {
    id: "mandi-02",
    name: "Pune Gultekdi Market Yard",
    district: "Pune",
    state: "Maharashtra",
    distanceKm: 26,
    lastUpdated: new Date(Date.now() - 15 * 60 * 1000).toISOString(), // 15 mins ago -> Fresh (<30 mins)
    crops: [
      { crop: "Tomato (Hybrid)", modalPrice: 2600, minPrice: 2100, maxPrice: 3100, unit: "quintal", arrivalsTonnes: 850 },
      { crop: "Potato (Jyoti)", modalPrice: 2150, minPrice: 1800, maxPrice: 2400, unit: "quintal", arrivalsTonnes: 980 },
      { crop: "Green Peas (Matar)", modalPrice: 7200, minPrice: 6200, maxPrice: 8400, unit: "quintal", arrivalsTonnes: 210 },
      { crop: "Capsicum", modalPrice: 4600, minPrice: 3800, maxPrice: 5200, unit: "quintal", arrivalsTonnes: 160 },
      { crop: "Spinach (Palak)", modalPrice: 1800, minPrice: 1400, maxPrice: 2200, unit: "quintal", arrivalsTonnes: 95 },
      { crop: "Onion (Red)", modalPrice: 2950, minPrice: 2500, maxPrice: 3350, unit: "quintal", arrivalsTonnes: 1100 }
    ]
  },
  {
    id: "mandi-03",
    name: "Nagpur Cotton & Grain APMC",
    district: "Nagpur",
    state: "Maharashtra",
    distanceKm: 42,
    lastUpdated: new Date(Date.now() - 55 * 60 * 1000).toISOString(), // 55 mins ago -> Stale (>30 mins)
    crops: [
      { crop: "Cotton (Medium Staple)", modalPrice: 7450, minPrice: 6900, maxPrice: 7900, unit: "quintal", arrivalsTonnes: 1450 },
      { crop: "Soybean (Yellow)", modalPrice: 4820, minPrice: 4500, maxPrice: 5120, unit: "quintal", arrivalsTonnes: 890 },
      { crop: "Orange (Santra)", modalPrice: 5800, minPrice: 4800, maxPrice: 6800, unit: "quintal", arrivalsTonnes: 540 },
      { crop: "Gram (Desi Chana)", modalPrice: 5350, minPrice: 4950, maxPrice: 5700, unit: "quintal", arrivalsTonnes: 320 },
      { crop: "Wheat (Lokwan)", modalPrice: 2420, minPrice: 2280, maxPrice: 2600, unit: "quintal", arrivalsTonnes: 410 },
      { crop: "Pigeon Pea (Tur)", modalPrice: 9400, minPrice: 8800, maxPrice: 10200, unit: "quintal", arrivalsTonnes: 280 }
    ]
  },
  {
    id: "mandi-04",
    name: "Sangli Turmeric & Spices Market",
    district: "Sangli",
    state: "Maharashtra",
    distanceKm: 34,
    lastUpdated: new Date(Date.now() - 20 * 60 * 1000).toISOString(), // 20 mins ago -> Fresh (<30 mins)
    crops: [
      { crop: "Turmeric (Rajapore)", modalPrice: 14200, minPrice: 12500, maxPrice: 16800, unit: "quintal", arrivalsTonnes: 430 },
      { crop: "Grapes (Thomson)", modalPrice: 8200, minPrice: 7100, maxPrice: 9500, unit: "quintal", arrivalsTonnes: 510 },
      { crop: "Raisins (Kismis)", modalPrice: 21000, minPrice: 18500, maxPrice: 24500, unit: "quintal", arrivalsTonnes: 120 },
      { crop: "Maize (Yellow)", modalPrice: 2080, minPrice: 1950, maxPrice: 2250, unit: "quintal", arrivalsTonnes: 360 },
      { crop: "Groundnut Pods", modalPrice: 6600, minPrice: 6100, maxPrice: 7100, unit: "quintal", arrivalsTonnes: 290 },
      { crop: "Jaggery (Gur)", modalPrice: 3800, minPrice: 3400, maxPrice: 4200, unit: "quintal", arrivalsTonnes: 480 }
    ]
  },
  {
    id: "mandi-05",
    name: "Kolhapur Shahu APMC",
    district: "Kolhapur",
    state: "Maharashtra",
    distanceKm: 18,
    lastUpdated: new Date(Date.now() - 10 * 60 * 1000).toISOString(), // 10 mins ago -> Fresh (<30 mins)
    crops: [
      { crop: "Jaggery (Kolhapuri)", modalPrice: 4100, minPrice: 3650, maxPrice: 4600, unit: "quintal", arrivalsTonnes: 670 },
      { crop: "Sugarcane Juice Grade", modalPrice: 3150, minPrice: 2900, maxPrice: 3400, unit: "tonne", arrivalsTonnes: 2100 },
      { crop: "Groundnut (Saurashtra)", modalPrice: 6720, minPrice: 6200, maxPrice: 7250, unit: "quintal", arrivalsTonnes: 310 },
      { crop: "Soybean", modalPrice: 4800, minPrice: 4450, maxPrice: 5100, unit: "quintal", arrivalsTonnes: 440 },
      { crop: "Tomato", modalPrice: 2500, minPrice: 2100, maxPrice: 2900, unit: "quintal", arrivalsTonnes: 390 },
      { crop: "Rice (Kolam)", modalPrice: 4200, minPrice: 3800, maxPrice: 4700, unit: "quintal", arrivalsTonnes: 260 }
    ]
  }
];
