export const predictions = [
  {
    crop: "Onion",
    variety: "Red Medium",
    currentPrice: 2850,
    unit: "quintal",
    trend: "down",
    trendSymbol: "↓",
    probability: 78,
    confidence: 82,
    recommendation: "SELL NOW",
    recommendationType: "sell", // green
    sparklineData: [3400, 3350, 3200, 3050, 2980, 2900, 2850],
    sparklineLabels: ["Day -6", "Day -5", "Day -4", "Day -3", "Day -2", "Yesterday", "Today"],
    signals: [
      "Seasonal arrival volumes increasing by 24% in Pimpalgaon and Lasalgaon mandis over the last 5 days.",
      "Price declined 8.5% over the last 14 days due to influx of early kharif arrivals.",
      "Historical meteorological and dispatch pattern suggests further 4-6% price dip before stabilizing in late September."
    ]
  },
  {
    crop: "Tomato",
    variety: "Hybrid Red",
    currentPrice: 2400,
    unit: "quintal",
    trend: "up",
    trendSymbol: "↑",
    probability: 74,
    confidence: 76,
    recommendation: "WAIT",
    recommendationType: "wait", // amber
    sparklineData: [1950, 2050, 2120, 2200, 2280, 2350, 2400],
    sparklineLabels: ["Day -6", "Day -5", "Day -4", "Day -3", "Day -2", "Yesterday", "Today"],
    signals: [
      "Heavy unseasonal rainfall in southern catchment regions temporarily curbing harvesting velocity.",
      "Retail demand surging across tier-1 urban hubs, creating short-term procurement backlog.",
      "Model forecasts an upward trajectory of 12-15% over the coming 7 days; holding stock recommended."
    ]
  },
  {
    crop: "Potato",
    variety: "Kufri Jyoti",
    currentPrice: 2150,
    unit: "quintal",
    trend: "stable",
    trendSymbol: "→",
    probability: 68,
    confidence: 70,
    recommendation: "STABLE",
    recommendationType: "stable", // grey
    sparklineData: [2140, 2160, 2150, 2170, 2160, 2140, 2150],
    sparklineLabels: ["Day -6", "Day -5", "Day -4", "Day -3", "Day -2", "Yesterday", "Today"],
    signals: [
      "Cold storage releases remain tightly pegged to daily demand, keeping volatility under 1.5%.",
      "No anomalous weather events reported across northern and central cultivation belts.",
      "Recommended to fulfill regular contract dispatches without speculative hoarding."
    ]
  },
  {
    crop: "Wheat",
    variety: "Lokwan / Sharbati",
    currentPrice: 2420,
    unit: "quintal",
    trend: "up",
    trendSymbol: "↑",
    probability: 81,
    confidence: 84,
    recommendation: "WAIT",
    recommendationType: "wait", // amber
    sparklineData: [2300, 2320, 2340, 2370, 2390, 2410, 2420],
    sparklineLabels: ["Day -6", "Day -5", "Day -4", "Day -3", "Day -2", "Yesterday", "Today"],
    signals: [
      "Government buffer procurement targets and robust flour mill demands pushing spot prices above baseline MSP.",
      "Arrival volumes tapering off slightly as peak harvest concludes.",
      "Algorithm projects additional 3-5% price appreciation before festive season stock replenishment closes."
    ]
  },
  {
    crop: "Soybean",
    variety: "Yellow JS-9560",
    currentPrice: 4800,
    unit: "quintal",
    trend: "down",
    trendSymbol: "↓",
    probability: 72,
    confidence: 79,
    recommendation: "SELL NOW",
    recommendationType: "sell", // green
    sparklineData: [5150, 5080, 5000, 4940, 4890, 4840, 4800],
    sparklineLabels: ["Day -6", "Day -5", "Day -4", "Day -3", "Day -2", "Yesterday", "Today"],
    signals: [
      "Global edible oil import tariff adjustments exerting downward pressure on domestic crushing parity.",
      "New kharif crop pod development reported above average across Malwa and Vidarbha tracks.",
      "Prompt liquidation of stored inventory advised before arrival peaks in late September."
    ]
  }
];
