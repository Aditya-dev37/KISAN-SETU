export const predictions = [
  {
    crop: "Onion",
    variety: "Red Medium / Nashik",
    currentPrice: 2850,
    unit: "quintal",
    trend: "down",
    trendSymbol: "↓",
    probability: 82,
    confidence: 84,
    recommendation: "SELL NOW",
    recommendationType: "sell",
    sparklineData: [2850, 2810, 2760, 2720, 2670, 2630],
    sparklineLabels: ["Today", "Tomorrow", "Day +2", "Day +3", "Day +4", "Day +5"],
    forecastNext5Days: [
      { dayOffset: 1, label: "Tomorrow", predictedPrice: 2810, diffFromToday: -40, diffPercent: -1.4 },
      { dayOffset: 2, label: "Day +2", predictedPrice: 2760, diffFromToday: -90, diffPercent: -3.2 },
      { dayOffset: 3, label: "Day +3", predictedPrice: 2720, diffFromToday: -130, diffPercent: -4.6 },
      { dayOffset: 4, label: "Day +4", predictedPrice: 2670, diffFromToday: -180, diffPercent: -6.3 },
      { dayOffset: 5, label: "Day +5", predictedPrice: 2630, diffFromToday: -220, diffPercent: -7.7 }
    ],
    signals: [
      "Seasonal arrival volumes increasing by 24% across Pimpalgaon and Lasalgaon mandis over the next 5 days.",
      "Integrated Live Mandi Spot: ₹2,850/q anchored to today's wholesale arrival feeds.",
      "ML model predicts downward pressure of -7.7% over the coming 5 days; immediate liquidation recommended."
    ]
  },
  {
    crop: "Tomato",
    variety: "Hybrid Red / Abhinav",
    currentPrice: 2550,
    unit: "quintal",
    trend: "up",
    trendSymbol: "↑",
    probability: 79,
    confidence: 81,
    recommendation: "WAIT TO SELL",
    recommendationType: "wait",
    sparklineData: [2550, 2620, 2690, 2760, 2820, 2890],
    sparklineLabels: ["Today", "Tomorrow", "Day +2", "Day +3", "Day +4", "Day +5"],
    forecastNext5Days: [
      { dayOffset: 1, label: "Tomorrow", predictedPrice: 2620, diffFromToday: 70, diffPercent: 2.7 },
      { dayOffset: 2, label: "Day +2", predictedPrice: 2690, diffFromToday: 140, diffPercent: 5.5 },
      { dayOffset: 3, label: "Day +3", predictedPrice: 2760, diffFromToday: 210, diffPercent: 8.2 },
      { dayOffset: 4, label: "Day +4", predictedPrice: 2820, diffFromToday: 270, diffPercent: 10.6 },
      { dayOffset: 5, label: "Day +5", predictedPrice: 2890, diffFromToday: 340, diffPercent: 13.3 }
    ],
    signals: [
      "Heavy unseasonal rainfall in southern catchment zones curbing harvesting velocity over the next 5 days.",
      "Integrated Live Mandi Spot: ₹2,550/q anchored to today's wholesale arrival feeds.",
      "Model forecasts an upward trajectory of +13.3% over the next 5 days; holding produce advised."
    ]
  },
  {
    crop: "Potato",
    variety: "Kufri Jyoti / Table Grade",
    currentPrice: 2150,
    unit: "quintal",
    trend: "stable",
    trendSymbol: "→",
    probability: 75,
    confidence: 78,
    recommendation: "STABLE",
    recommendationType: "stable",
    sparklineData: [2150, 2160, 2150, 2170, 2160, 2180],
    sparklineLabels: ["Today", "Tomorrow", "Day +2", "Day +3", "Day +4", "Day +5"],
    forecastNext5Days: [
      { dayOffset: 1, label: "Tomorrow", predictedPrice: 2160, diffFromToday: 10, diffPercent: 0.5 },
      { dayOffset: 2, label: "Day +2", predictedPrice: 2150, diffFromToday: 0, diffPercent: 0.0 },
      { dayOffset: 3, label: "Day +3", predictedPrice: 2170, diffFromToday: 20, diffPercent: 0.9 },
      { dayOffset: 4, label: "Day +4", predictedPrice: 2160, diffFromToday: 10, diffPercent: 0.5 },
      { dayOffset: 5, label: "Day +5", predictedPrice: 2180, diffFromToday: 30, diffPercent: 1.4 }
    ],
    signals: [
      "Cold storage releases remain tightly pegged to daily demand, keeping volatility under 1.5%.",
      "Integrated Live Mandi Spot: ₹2,150/q anchored to today's wholesale arrival feeds.",
      "Prices projected to remain balanced over the next 5 days; routine dispatches recommended."
    ]
  },
  {
    crop: "Wheat",
    variety: "Lokwan / Sharbati",
    currentPrice: 2650,
    unit: "quintal",
    trend: "up",
    trendSymbol: "↑",
    probability: 84,
    confidence: 88,
    recommendation: "WAIT TO SELL",
    recommendationType: "wait",
    sparklineData: [2650, 2680, 2710, 2730, 2760, 2790],
    sparklineLabels: ["Today", "Tomorrow", "Day +2", "Day +3", "Day +4", "Day +5"],
    forecastNext5Days: [
      { dayOffset: 1, label: "Tomorrow", predictedPrice: 2680, diffFromToday: 30, diffPercent: 1.1 },
      { dayOffset: 2, label: "Day +2", predictedPrice: 2710, diffFromToday: 60, diffPercent: 2.3 },
      { dayOffset: 3, label: "Day +3", predictedPrice: 2730, diffFromToday: 80, diffPercent: 3.0 },
      { dayOffset: 4, label: "Day +4", predictedPrice: 2760, diffFromToday: 110, diffPercent: 4.2 },
      { dayOffset: 5, label: "Day +5", predictedPrice: 2790, diffFromToday: 140, diffPercent: 5.3 }
    ],
    signals: [
      "Statutory MSP floor is ₹2,425/q. Current spot is ▲ +₹225 above government MSP benchmark.",
      "Flour mill demand active across central mandis as open market sales program (OMSS) demand tightens.",
      "Algorithm projects +5.3% price appreciation over the next 5 days; holding stock recommended."
    ]
  },
  {
    crop: "Soybean",
    variety: "Yellow JS-335",
    currentPrice: 4950,
    unit: "quintal",
    trend: "down",
    trendSymbol: "↓",
    probability: 76,
    confidence: 81,
    recommendation: "SELL NOW",
    recommendationType: "sell",
    sparklineData: [4950, 4910, 4870, 4830, 4790, 4750],
    sparklineLabels: ["Today", "Tomorrow", "Day +2", "Day +3", "Day +4", "Day +5"],
    forecastNext5Days: [
      { dayOffset: 1, label: "Tomorrow", predictedPrice: 4910, diffFromToday: -40, diffPercent: -0.8 },
      { dayOffset: 2, label: "Day +2", predictedPrice: 4870, diffFromToday: -80, diffPercent: -1.6 },
      { dayOffset: 3, label: "Day +3", predictedPrice: 4830, diffFromToday: -120, diffPercent: -2.4 },
      { dayOffset: 4, label: "Day +4", predictedPrice: 4790, diffFromToday: -160, diffPercent: -3.2 },
      { dayOffset: 5, label: "Day +5", predictedPrice: 4750, diffFromToday: -200, diffPercent: -4.0 }
    ],
    signals: [
      "Statutory MSP floor is ₹4,892/q. Current spot is near parity with government benchmark.",
      "New kharif crop arrivals expected to accelerate across MP & Maharashtra over the next 5 days.",
      "Prompt selling of stored lots advised before volume peaks push rates toward MSP support level."
    ]
  }
];
