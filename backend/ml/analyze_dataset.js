import fs from 'fs';
import readline from 'readline';

const filePath = 'd:/KISAN SETU/Agriculture_price_dataset.csv';

// Robust CSV row splitter that respects quotes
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

async function analyze() {
  const fileStream = fs.createReadStream(filePath);
  const rl = readline.createInterface({
    input: fileStream,
    crlfDelay: Infinity
  });

  let lineCount = 0;
  const commodityStats = {};
  let minDate = null;
  let maxDate = null;

  for await (const line of rl) {
    lineCount++;
    if (lineCount === 1) continue;

    const cols = parseCSVLine(line);
    if (cols.length >= 10) {
      // STATE,District Name,Market Name,Commodity,Variety,Grade,Min_Price,Max_Price,Modal_Price,Price Date
      const [state, district, market, commodity, variety, grade, minP, maxP, modalP, dateStr] = cols.map(s => s.trim());
      
      const modal = parseFloat(modalP);
      if (!commodity || isNaN(modal) || modal <= 0) continue;

      if (!commodityStats[commodity]) {
        commodityStats[commodity] = {
          count: 0,
          sumPrice: 0,
          minPrice: Infinity,
          maxPrice: -Infinity,
          sampleDates: new Set(),
          states: new Set()
        };
      }

      const st = commodityStats[commodity];
      st.count++;
      st.sumPrice += modal;
      if (modal < st.minPrice) st.minPrice = modal;
      if (modal > st.maxPrice) st.maxPrice = modal;
      if (st.sampleDates.size < 5) st.sampleDates.add(dateStr);
      st.states.add(state);

      // Parse date to check range
      if (dateStr) {
        const parts = dateStr.split('/');
        if (parts.length === 3) {
          const d = new Date(parseInt(parts[2]), parseInt(parts[0]) - 1, parseInt(parts[1]));
          if (!isNaN(d.getTime())) {
            if (!minDate || d < minDate) minDate = d;
            if (!maxDate || d > maxDate) maxDate = d;
          }
        }
      }
    }
  }

  console.log(`Clean CSV Rows: ${lineCount}`);
  console.log(`Date Range: ${minDate?.toISOString().slice(0,10)} to ${maxDate?.toISOString().slice(0,10)}`);
  console.log('\nClean Commodity Summary:');
  Object.entries(commodityStats)
    .sort((a, b) => b[1].count - a[1].count)
    .forEach(([comm, s]) => {
      console.log(`- ${comm}: ${s.count} records | Price range: ₹${s.minPrice} - ₹${s.maxPrice} | Avg: ₹${Math.round(s.sumPrice/s.count)} | States: ${s.states.size}`);
    });
}

analyze().catch(console.error);
