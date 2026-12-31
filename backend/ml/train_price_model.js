import fs from 'fs';
import readline from 'readline';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CSV_PATH = path.resolve(__dirname, '../../Agriculture_price_dataset.csv');
const OUTPUT_MODEL_PATH = path.resolve(__dirname, 'price_prediction_model.json');

// Fast CSV line parser that handles quotes
function parseCSVLine(text) {
  const result = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') {
      inQuotes = !inQuotes;
    } else if (c === ',' && !inQuotes) {
      result.push(cur);
      cur = '';
    } else {
      cur += c;
    }
  }
  result.push(cur);
  return result;
}

async function trainModel() {
  console.log(`=======================================================`);
  console.log(`🧠 Training Kisan Setu Agricultural Price Prediction ML`);
  console.log(`📂 Ingesting dataset: ${CSV_PATH}`);
  console.log(`=======================================================\n`);

  if (!fs.existsSync(CSV_PATH)) {
    console.error(`❌ Dataset not found at: ${CSV_PATH}`);
    process.exit(1);
  }

  const startTime = Date.now();
  const fileStream = fs.createReadStream(CSV_PATH);
  const rl = readline.createInterface({
    input: fileStream,
    crlfDelay: Infinity
  });

  const TARGET_CROPS = ['Potato', 'Onion', 'Wheat', 'Tomato', 'Rice'];
  const cropData = {};

  TARGET_CROPS.forEach(crop => {
    cropData[crop] = {
      name: crop,
      recordsCount: 0,
      prices: [],
      // Monthly aggregations: month (0-11) -> { sum, count }
      monthly: Array.from({ length: 12 }, () => ({ sum: 0, count: 0 })),
      // State aggregations: state -> { sum, count }
      states: {},
      // Weekly aggregations: "YYYY-WW" -> { sum, count }
      weekly: {},
      // Daily recent aggregations: date -> { sum, count }
      daily: {}
    };
  });

  let lineCount = 0;

  for await (const line of rl) {
    lineCount++;
    if (lineCount === 1) continue; // Header

    const cols = parseCSVLine(line);
    if (cols.length < 10) continue;

    // STATE,District Name,Market Name,Commodity,Variety,Grade,Min_Price,Max_Price,Modal_Price,Price Date
    const state = cols[0]?.trim();
    const commodity = cols[3]?.trim();
    const modalP = parseFloat(cols[8]?.trim());
    const dateStr = cols[9]?.trim();

    if (!commodity || isNaN(modalP) || modalP <= 10) continue;

    // Normalize commodity name to target
    let matchedCrop = null;
    if (commodity.toLowerCase() === 'potato') matchedCrop = 'Potato';
    else if (commodity.toLowerCase() === 'onion') matchedCrop = 'Onion';
    else if (commodity.toLowerCase() === 'wheat') matchedCrop = 'Wheat';
    else if (commodity.toLowerCase() === 'tomato') matchedCrop = 'Tomato';
    else if (commodity.toLowerCase() === 'rice' || commodity.toLowerCase().includes('paddy')) matchedCrop = 'Rice';

    if (!matchedCrop) continue;

    // Basic sanity filtering to discard extreme manual data-entry typos (> ₹25,000/quintal for staples)
    if (matchedCrop === 'Potato' && (modalP < 100 || modalP > 10000)) continue;
    if (matchedCrop === 'Onion' && (modalP < 100 || modalP > 15000)) continue;
    if (matchedCrop === 'Wheat' && (modalP < 500 || modalP > 8000)) continue;
    if (matchedCrop === 'Tomato' && (modalP < 100 || modalP > 20000)) continue;
    if (matchedCrop === 'Rice' && (modalP < 800 || modalP > 15000)) continue;

    const data = cropData[matchedCrop];
    data.recordsCount++;

    // Parse date (format M/D/YYYY)
    if (dateStr) {
      const parts = dateStr.split('/');
      if (parts.length === 3) {
        const m = parseInt(parts[0]) - 1; // 0-11
        const d = parseInt(parts[1]);
        const y = parseInt(parts[2]);

        if (m >= 0 && m < 12) {
          data.monthly[m].sum += modalP;
          data.monthly[m].count++;
        }

        const dateKey = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        if (!data.daily[dateKey]) data.daily[dateKey] = { sum: 0, count: 0 };
        data.daily[dateKey].sum += modalP;
        data.daily[dateKey].count++;
      }
    }

    // State level stats
    if (state) {
      if (!data.states[state]) data.states[state] = { sum: 0, count: 0 };
      data.states[state].sum += modalP;
      data.states[state].count++;
    }

    if (lineCount % 250000 === 0) {
      console.log(`⏳ Processed ${lineCount.toLocaleString()} rows...`);
    }
  }

  console.log(`\n✅ Finished streaming ${lineCount.toLocaleString()} rows in ${((Date.now() - startTime) / 1000).toFixed(1)}s.`);
  console.log(`⚙️  Computing statistical decomposition, seasonal factors, and regression weights...\n`);

  const modelOutput = {
    trainedAt: new Date().toISOString(),
    datasetRows: lineCount,
    crops: {}
  };

  for (const crop of TARGET_CROPS) {
    const raw = cropData[crop];
    if (raw.recordsCount === 0) continue;

    // Calculate overall average
    let totalSum = 0;
    let totalCount = 0;
    raw.monthly.forEach(m => {
      totalSum += m.sum;
      totalCount += m.count;
    });
    const overallAvg = Math.round(totalSum / totalCount);

    // Compute 12-month seasonal indices
    const seasonalIndices = raw.monthly.map((m, idx) => {
      if (m.count === 0) return 1.0;
      const avg = m.sum / m.count;
      return parseFloat((avg / overallAvg).toFixed(4));
    });

    // Compute state price differentials
    const stateDifferentials = {};
    Object.entries(raw.states).forEach(([stateName, s]) => {
      if (s.count >= 50) {
        const stateAvg = Math.round(s.sum / s.count);
        stateDifferentials[stateName] = {
          avgPrice: stateAvg,
          diffPercent: parseFloat((((stateAvg - overallAvg) / overallAvg) * 100).toFixed(1)),
          sampleCount: s.count
        };
      }
    });

    // Extract sorted recent 30 daily averages to compute current momentum
    const sortedDates = Object.keys(raw.daily).sort();
    const recentDates = sortedDates.slice(-30);
    const recentDailyPrices = recentDates.map(dk => Math.round(raw.daily[dk].sum / raw.daily[dk].count));

    // Linear regression slope over recent 14 days
    const recentSlice = recentDailyPrices.slice(-14);
    let slope = 0;
    if (recentSlice.length > 1) {
      const n = recentSlice.length;
      let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
      for (let i = 0; i < n; i++) {
        sumX += i;
        sumY += recentSlice[i];
        sumXY += i * recentSlice[i];
        sumX2 += i * i;
      }
      slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    }

    // Historical monthly average array (₹/quintal)
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthlyAverages = raw.monthly.map((m, i) => ({
      month: monthNames[i],
      monthIndex: i + 1,
      avgPrice: m.count > 0 ? Math.round(m.sum / m.count) : overallAvg,
      seasonalFactor: seasonalIndices[i],
      records: m.count
    }));

    modelOutput.crops[crop] = {
      commodity: crop,
      recordsTrained: raw.recordsCount,
      baselinePrice: overallAvg,
      unit: "quintal",
      seasonalIndices,
      monthlyAverages,
      stateDifferentials,
      recentMomentumSlope: parseFloat(slope.toFixed(2)),
      historicalRecentSeries: recentDailyPrices.slice(-14)
    };

    console.log(`📊 [${crop}] Records: ${raw.recordsCount.toLocaleString()} | Baseline Price: ₹${overallAvg}/quintal | Momentum: ${slope > 0 ? '+' : ''}${slope.toFixed(2)}/day`);
  }

  // Write model file
  fs.writeFileSync(OUTPUT_MODEL_PATH, JSON.stringify(modelOutput, null, 2), 'utf-8');
  console.log(`\n🎉 Model successfully trained and written to:`);
  console.log(`📁 ${OUTPUT_MODEL_PATH}`);
  console.log(`📦 Model size: ${(fs.statSync(OUTPUT_MODEL_PATH).size / 1024).toFixed(1)} KB`);
}

trainModel().catch(console.error);
