import { demands as allDemands } from '../mock/demands.js';
import { mandiPrices as fallbackMandiPrices } from '../mock/mandiPrices.js';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";
const GEMINI_MODEL = "gemini-3.5-flash-lite";

// Logistics cost benchmarks across Indian rural freight
function calculateLogisticsCost(distanceKm, quantityQuintals, isFarmgatePickup = false) {
  if (isFarmgatePickup || distanceKm <= 0 || quantityQuintals <= 0) {
    return {
      perQuintal: 0,
      total: 0,
      breakdown: { freight: 0, loadingUnloading: 0, toll: 0 },
      vehicleType: 'Free Farmgate Pickup'
    };
  }

  // Rate per quintal per km diminishes with volume and distance
  let ratePerKmQuintal = 3.5; // base rate
  let vehicleType = 'Mini Truck (Tata Ace / Bolero)';

  if (quantityQuintals > 60) {
    ratePerKmQuintal = 2.4;
    vehicleType = 'Medium Commercial Truck (Eicher 6-Wheeler)';
  } else if (quantityQuintals > 20) {
    ratePerKmQuintal = 2.9;
    vehicleType = 'Pickup Truck (Mahindra Bolero Maxi)';
  }

  const freightCost = Math.round(distanceKm * ratePerKmQuintal * quantityQuintals);
  const loadingUnloading = Math.round(quantityQuintals * 35); // ₹35 per quintal loading/unloading
  const toll = distanceKm > 80 ? Math.round(distanceKm * 2.5) : 0;
  const total = freightCost + loadingUnloading + toll;
  const perQuintal = Math.round(total / quantityQuintals);

  return {
    perQuintal,
    total,
    breakdown: { freight: freightCost, loadingUnloading, toll },
    vehicleType
  };
}

export const getSmartSellRecommendation = async (req, res) => {
  try {
    const {
      crop = 'Onion',
      quantity = 50,
      unit = 'quintal',
      qualityGrade = 'A',
      cultivationCost = 950, // Cost put in to grow per unit (₹)
      farmerState = 'Maharashtra',
      farmerDistrict = 'Nashik',
      language = 'English'
    } = req.body;

    const rawQty = Math.max(0.1, Number(quantity) || 50);
    const costPerUnit = Math.max(0, Number(cultivationCost) || 0);
    const selectedUnit = (unit || 'quintal').toLowerCase();

    // 1. Normalize Quantity
    // 1 quintal = 100 kg; 1 tonne = 10 quintals = 1000 kg
    let qtyInQuintals = rawQty;
    let costPerQuintal = costPerUnit;

    if (selectedUnit === 'kg' || selectedUnit === 'kilogram') {
      qtyInQuintals = rawQty / 100;
      costPerQuintal = costPerUnit * 100;
    } else if (selectedUnit === 'tonne' || selectedUnit === 'ton') {
      qtyInQuintals = rawQty * 10;
      costPerQuintal = costPerUnit / 10;
    }

    const qtyInKg = Math.round(qtyInQuintals * 100);
    const qtyInTonnes = +(qtyInQuintals / 10).toFixed(2);
    // Total Cultivation Cost = rawQty * costPerUnit
    const totalCultivationCost = Math.round(rawQty * costPerUnit);
    const searchCrop = (crop || 'Onion').trim().toLowerCase();

    // 2. Threshold Rules Requested by User:
    // - Rule 1: Remove direct consumer market for orders > 50 kg
    const showConsumerMarket = qtyInKg <= 50;
    // - Rule 2: Exporters do not appear for less than 1000 kg (1 Tonne)
    const showExporter = qtyInKg >= 1000;
    // Exporter free pickup threshold (10 Tonnes = 10,000 kg)
    const hasFreeExporterPickup = qtyInTonnes >= 10;

    // 3. Identify Mandi Prices for this crop
    let matchedMandis = [];
    fallbackMandiPrices.forEach(mandi => {
      if (Array.isArray(mandi.crops)) {
        mandi.crops.forEach(c => {
          if (c && c.crop && (c.crop.toLowerCase().includes(searchCrop) || searchCrop.includes(c.crop.toLowerCase().split(' ')[0]))) {
            matchedMandis.push({
              mandiName: mandi.name,
              district: mandi.district,
              state: mandi.state,
              distanceKm: mandi.distanceKm || 25,
              modalPrice: c.modalPrice || 2400,
              minPrice: c.minPrice,
              maxPrice: c.maxPrice
            });
          }
        });
      }
    });

    // Fallback baseline commodity price (in ₹ per quintal)
    const baseMandiRate = matchedMandis.length > 0 ? matchedMandis[0].modalPrice : 2600;

    // Helper to format price in user's selected unit
    const formatPriceInUnit = (pricePerQtl) => {
      if (selectedUnit === 'kg') return +(pricePerQtl / 100).toFixed(1);
      if (selectedUnit === 'tonne') return Math.round(pricePerQtl * 10);
      return Math.round(pricePerQtl);
    };

    // Option: Nearby Local Mandi (~15-30 km)
    const localMandiObj = matchedMandis.length > 0 ? matchedMandis[0] : { mandiName: 'Nashik APMC Mandi', distanceKm: 22 };
    const localDistance = localMandiObj.distanceKm || 22;
    const localRatePerQtl = Math.round(baseMandiRate * (qualityGrade === 'A' ? 1.05 : qualityGrade === 'B' ? 1.0 : 0.9));
    const localLogistics = calculateLogisticsCost(localDistance, qtyInQuintals, false);
    const localGross = Math.round(localRatePerQtl * qtyInQuintals);
    const localMandiCess = Math.round(localGross * 0.02); // 2% APMC cess
    const localNetRevenue = localGross - localLogistics.total - localMandiCess;
    const localNetProfit = localNetRevenue - totalCultivationCost;
    const localRoi = totalCultivationCost > 0 ? Math.round((localNetProfit / totalCultivationCost) * 100) : 0;

    // Option: Large Terminal Regional Mandi (~120-180 km)
    const distantMandiObj = matchedMandis.length > 1 ? matchedMandis[1] : { mandiName: 'Pune Gultekdi / Vashi APMC', distanceKm: 155 };
    const distantDistance = Math.max(120, distantMandiObj.distanceKm > 50 ? distantMandiObj.distanceKm : 160);
    const distantRatePerQtl = Math.round(baseMandiRate * (qualityGrade === 'A' ? 1.25 : qualityGrade === 'B' ? 1.15 : 1.05));
    const distantLogistics = calculateLogisticsCost(distantDistance, qtyInQuintals, false);
    const distantGross = Math.round(distantRatePerQtl * qtyInQuintals);
    const distantMandiCess = Math.round(distantGross * 0.02);
    const distantNetRevenue = distantGross - distantLogistics.total - distantMandiCess;
    const distantNetProfit = distantNetRevenue - totalCultivationCost;
    const distantRoi = totalCultivationCost > 0 ? Math.round((distantNetProfit / totalCultivationCost) * 100) : 0;

    // Option: Secondary Regional Mandi (~60-90 km) (used when exporter or consumer market is hidden)
    const regionalDistance = 75;
    const regionalRatePerQtl = Math.round(baseMandiRate * (qualityGrade === 'A' ? 1.15 : qualityGrade === 'B' ? 1.08 : 0.98));
    const regionalLogistics = calculateLogisticsCost(regionalDistance, qtyInQuintals, false);
    const regionalGross = Math.round(regionalRatePerQtl * qtyInQuintals);
    const regionalMandiCess = Math.round(regionalGross * 0.02);
    const regionalNetRevenue = regionalGross - regionalLogistics.total - regionalMandiCess;
    const regionalNetProfit = regionalNetRevenue - totalCultivationCost;
    const regionalRoi = totalCultivationCost > 0 ? Math.round((regionalNetProfit / totalCultivationCost) * 100) : 0;

    // Option: Exporter / Institutional Buyer (ONLY FOR >= 1000 kg)
    let exporterChannel = null;
    if (showExporter) {
      const matchingDemands = allDemands.filter(d => 
        d.crop && (d.crop.toLowerCase().includes(searchCrop) || searchCrop.includes(d.crop.toLowerCase().split(' ')[0]))
      );
      const buyerName = matchingDemands.length > 0 ? matchingDemands[0].buyerName : 'Bharat Global Agri Exports Ltd';
      const exporterPremiumMultiplier = qualityGrade === 'A' ? 1.35 : qualityGrade === 'B' ? 1.20 : 1.05;
      const exporterRatePerQtl = Math.round(baseMandiRate * exporterPremiumMultiplier);
      const exporterDistanceKm = hasFreeExporterPickup ? 0 : 40;
      const exporterLogistics = calculateLogisticsCost(exporterDistanceKm, qtyInQuintals, hasFreeExporterPickup);
      const exporterGross = Math.round(exporterRatePerQtl * qtyInQuintals);
      const exporterFee = 0; // Direct institutional contract, zero mandi cess
      const exporterNetRevenue = exporterGross - exporterLogistics.total - exporterFee;
      const exporterNetProfit = exporterNetRevenue - totalCultivationCost;
      const exporterRoi = totalCultivationCost > 0 ? Math.round((exporterNetProfit / totalCultivationCost) * 100) : 0;

      exporterChannel = {
        id: 'exporter',
        type: 'Bulk Exporter',
        name: buyerName,
        destination: hasFreeExporterPickup ? 'Free Farmgate Pickup (Your Farm)' : 'Regional Export Packhouse (40 km)',
        distanceKm: exporterDistanceKm,
        ratePerUnit: formatPriceInUnit(exporterRatePerQtl),
        ratePerQuintal: exporterRatePerQtl,
        grossRevenue: exporterGross,
        logisticsCost: exporterLogistics.total,
        logisticsPerQuintal: exporterLogistics.perQuintal,
        vehicleType: hasFreeExporterPickup 
          ? 'Free Farmgate Pickup (10+ Tonne Order)' 
          : `Farmer Vehicle to Packhouse (${exporterLogistics.vehicleType})`,
        mandiFee: exporterFee,
        netRevenue: exporterNetRevenue,
        netProfit: exporterNetProfit,
        profitPerUnit: +(exporterNetProfit / rawQty).toFixed(1),
        roiPercentage: exporterRoi,
        thresholdInfo: hasFreeExporterPickup 
          ? `Threshold Met (${qtyInTonnes} Tonnes) • Free Farmgate Pickup` 
          : `Below 10 Tonne Threshold (${qtyInTonnes} T) • Transport Cost Added`,
        badge: hasFreeExporterPickup ? 'Free Farmgate Pickup (10+ Tonnes)' : 'Export Packhouse Delivery',
        color: 'emerald',
        pros: hasFreeExporterPickup 
          ? ['Highest net profit', 'Free farmgate pickup (Zero transport cost)', 'No mandi tax', 'Direct bank payment']
          : ['Higher price for Grade A', 'Farmer arranges transport to packhouse', 'No mandi tax'],
        actionText: 'Connect & Sell to Exporter'
      };
    }

    // Option: Direct Consumer Market (ONLY FOR <= 50 kg)
    let consumerChannel = null;
    if (showConsumerMarket) {
      const directRetailRatePerQtl = Math.round(baseMandiRate * 1.30);
      const directLogistics = calculateLogisticsCost(15, qtyInQuintals, false);
      const directGross = Math.round(directRetailRatePerQtl * qtyInQuintals);
      const directPlatformFee = Math.round(directGross * 0.03); // 3% platform fee
      const directNetRevenue = directGross - directLogistics.total - directPlatformFee;
      const directNetProfit = directNetRevenue - totalCultivationCost;
      const directRoi = totalCultivationCost > 0 ? Math.round((directNetProfit / totalCultivationCost) * 100) : 0;

      consumerChannel = {
        id: 'marketplace',
        type: 'Direct Consumer Market',
        name: 'Direct Farm-to-Consumer Market',
        destination: 'Retail Consumers (Doorstep Delivery)',
        distanceKm: 15,
        ratePerUnit: formatPriceInUnit(directRetailRatePerQtl),
        ratePerQuintal: directRetailRatePerQtl,
        grossRevenue: directGross,
        logisticsCost: directLogistics.total,
        logisticsPerQuintal: directLogistics.perQuintal,
        vehicleType: directLogistics.vehicleType,
        mandiFee: directPlatformFee,
        netRevenue: directNetRevenue,
        netProfit: directNetProfit,
        profitPerUnit: +(directNetProfit / rawQty).toFixed(1),
        roiPercentage: directRoi,
        badge: 'Direct Retail Price',
        color: 'amber',
        pros: ['Sell directly to consumers', 'Higher consumer price per kg', 'Zero middlemen'],
        actionText: 'List in My Store'
      };
    }

    // Standard Mandi Channels
    const localChannel = {
      id: 'local_mandi',
      type: 'Nearby Local Mandi',
      name: localMandiObj.mandiName || 'Nashik District APMC',
      destination: 'Local APMC Yard',
      distanceKm: localDistance,
      ratePerUnit: formatPriceInUnit(localRatePerQtl),
      ratePerQuintal: localRatePerQtl,
      grossRevenue: localGross,
      logisticsCost: localLogistics.total,
      logisticsPerQuintal: localLogistics.perQuintal,
      vehicleType: localLogistics.vehicleType,
      mandiFee: localMandiCess,
      netRevenue: localNetRevenue,
      netProfit: localNetProfit,
      profitPerUnit: +(localNetProfit / rawQty).toFixed(1),
      roiPercentage: localRoi,
      badge: 'Short Distance',
      color: 'gray',
      pros: ['Nearby location', 'Low travel distance', 'Same-day return'],
      actionText: 'Generate APMC Gate Pass'
    };

    const distantChannel = {
      id: 'distant_mandi',
      type: 'Large Terminal Mandi',
      name: distantMandiObj.mandiName || 'Vashi Mumbai APMC',
      destination: 'Major Wholesale Terminal Yard',
      distanceKm: distantDistance,
      ratePerUnit: formatPriceInUnit(distantRatePerQtl),
      ratePerQuintal: distantRatePerQtl,
      grossRevenue: distantGross,
      logisticsCost: distantLogistics.total,
      logisticsPerQuintal: distantLogistics.perQuintal,
      vehicleType: distantLogistics.vehicleType,
      mandiFee: distantMandiCess,
      netRevenue: distantNetRevenue,
      netProfit: distantNetProfit,
      profitPerUnit: +(distantNetProfit / rawQty).toFixed(1),
      roiPercentage: distantRoi,
      badge: 'High Wholesale Rate',
      color: 'blue',
      pros: ['Higher wholesale prices', 'High trading volume', 'Daily open bidding'],
      actionText: 'Book Mandi Transport Slot'
    };

    const regionalChannel = {
      id: 'regional_mandi',
      type: 'Regional APMC Mandi',
      name: 'Ahmednagar / Jalgaon APMC Yard',
      destination: 'Regional Wholesale Market',
      distanceKm: regionalDistance,
      ratePerUnit: formatPriceInUnit(regionalRatePerQtl),
      ratePerQuintal: regionalRatePerQtl,
      grossRevenue: regionalGross,
      logisticsCost: regionalLogistics.total,
      logisticsPerQuintal: regionalLogistics.perQuintal,
      vehicleType: regionalLogistics.vehicleType,
      mandiFee: regionalMandiCess,
      netRevenue: regionalNetRevenue,
      netProfit: regionalNetProfit,
      profitPerUnit: +(regionalNetProfit / rawQty).toFixed(1),
      roiPercentage: regionalRoi,
      badge: 'Medium Distance Trade',
      color: 'indigo',
      pros: ['Good trading volume', 'Moderate transport cost', 'Direct APMC auction'],
      actionText: 'Book Mandi Transport Slot'
    };

    // USER REQUIREMENT: EXACTLY 3 CHANNELS ONLY
    let channels = [];
    if (showExporter) {
      // Large orders >= 1000 kg: Exporter + Distant Terminal Mandi + Local Mandi (3 options)
      channels = [exporterChannel, distantChannel, localChannel];
    } else if (showConsumerMarket) {
      // Small retail orders <= 50 kg: Direct Consumer + Local Mandi + Distant Mandi (3 options)
      channels = [consumerChannel, localChannel, distantChannel];
    } else {
      // Medium wholesale orders (50 kg to 1000 kg): Distant Mandi + Regional Mandi + Local Mandi (3 options)
      channels = [distantChannel, regionalChannel, localChannel];
    }

    // Sort by net profit to determine winner
    channels.sort((a, b) => b.netProfit - a.netProfit);
    const winner = channels[0];
    const localBaseline = channels.find(c => c.id === 'local_mandi') || channels[channels.length - 1];
    const extraProfit = Math.max(0, winner.netProfit - localBaseline.netProfit);

    // AI Smart Advice Generation
    const isLoss = winner.netProfit < 0;
    let aiAdvice = isLoss
      ? `• ⚠️ **Market Alert: Production Cost is higher than Current Rates**.\n• **Best Option: ${winner.name}** minimizes your loss best for your ${crop}.\n• **Outcome**: Selling via ${winner.type} results in a **net loss of -₹${Math.abs(winner.netProfit).toLocaleString('en-IN')}** (${Math.abs(winner.roiPercentage)}% below production cost).\n• ${extraProfit > 0 ? `It saves you **₹${extraProfit.toLocaleString('en-IN')}** compared to selling at your local mandi.` : 'Consider temporary storage or waiting if market rates are expected to rise.'}`
      : `• **Top Choice: ${winner.name}** gives you the highest in-hand profit for your ${crop}.\n• **Selling Value**: Selling via ${winner.type} brings you **₹${winner.netProfit.toLocaleString('en-IN')} net profit** (${winner.roiPercentage}% profit over cost).\n• **Extra Money**: You earn **₹${extraProfit.toLocaleString('en-IN')} MORE** than selling at your local APMC Mandi.`;

    if (showExporter && !hasFreeExporterPickup) {
      aiAdvice += `\n• **Exporter Note**: Bulk exporters offer free pickup for 10+ Tonnes. For your ${qtyInTonnes} Tonnes, ₹${exporterChannel.logisticsCost.toLocaleString('en-IN')} transport cost to their regional packhouse has been deducted.`;
    }

    // Fast non-blocking Gemini call with 2.2s AbortController timeout
    if (GEMINI_API_KEY) try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2200);

      const promptText = `You are the Kisan Setu Smart Sell Advisor.
Farmer has ${rawQty} ${selectedUnit} (${qtyInKg} kg / ${qtyInTonnes} Tonnes) of ${crop} (Grade ${qualityGrade}).
Farmer's cost to grow: ₹${costPerUnit} per ${selectedUnit} (Total production cost: ₹${totalCultivationCost}).
Farmer Location: ${farmerDistrict}, ${farmerState}.
Current Status: ${isLoss ? 'LOSS (selling rates are below cultivation cost)' : 'PROFITABLE'}.

Channels analyzed (Top 3):
1. ${winner.name} (${winner.type}): ${winner.netProfit < 0 ? 'Net Loss -₹' + Math.abs(winner.netProfit) : 'Net Profit ₹' + winner.netProfit}, Selling Price ₹${winner.ratePerUnit}/${selectedUnit}, Transport ₹${winner.logisticsCost}
2. Local Mandi: ${localBaseline.netProfit < 0 ? 'Net Loss -₹' + Math.abs(localBaseline.netProfit) : 'Net Profit ₹' + localBaseline.netProfit}, Selling Price ₹${localBaseline.ratePerUnit}/${selectedUnit}, Transport ₹${localBaseline.logisticsCost}

Provide a concise recommendation in 3 short bullet points using simple words. ${isLoss ? 'Explain clearly which channel minimizes their loss and advise caution.' : 'Explain why ' + winner.name + ' gives the best in-hand profit.'} Language: ${language}.`;

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            contents: [{ parts: [{ text: promptText }] }],
            generationConfig: {
              temperature: 0.5,
              maxOutputTokens: 350,
              topP: 0.9
            }
          })
        }
      );

      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();
        const candidate = data.candidates?.[0];
        const partText = candidate?.content?.parts?.[0]?.text;
        if (partText && partText.trim().length > 20) {
          aiAdvice = partText.trim();
        }
      }
    } catch (geminiErr) {}

    return res.status(200).json({
      success: true,
      data: {
        crop,
        quantity: rawQty,
        unit: selectedUnit,
        qtyInKg,
        qtyInTonnes,
        hasFreeExporterPickup,
        qualityGrade,
        cultivationCostPerUnit: costPerUnit,
        totalCultivationCost,
        isLoss,
        winner: {
          id: winner.id,
          name: winner.name,
          type: winner.type,
          isLoss: winner.netProfit < 0,
          netProfit: winner.netProfit,
          extraProfitVsLocal: extraProfit,
          ratePerUnit: winner.ratePerUnit,
          ratePerQuintal: winner.ratePerQuintal,
          roiPercentage: winner.roiPercentage,
          reason: winner.netProfit < 0 
            ? `Minimizes loss by ₹${extraProfit.toLocaleString('en-IN')} compared to local mandi.`
            : `Earn ₹${extraProfit.toLocaleString('en-IN')} more profit than selling to your local mandi.`
        },
        aiAdvice,
        channels
      }
    });

  } catch (error) {
    console.error('Smart Sell recommendation error:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to generate Smart Sell recommendation'
    });
  }
};
