import fs from 'fs';
import readline from 'readline';

const filePath = 'd:/KISAN SETU/Agriculture_price_dataset.csv';

async function inspect() {
  const fileStream = fs.createReadStream(filePath);
  const rl = readline.createInterface({
    input: fileStream,
    crlfDelay: Infinity
  });

  let lineCount = 0;
  const commodityCounts = {};
  const states = new Set();
  const dates = [];
  let headers = [];

  for await (const line of rl) {
    lineCount++;
    if (lineCount === 1) {
      headers = line.split(',');
      continue;
    }

    // Line might have commas inside quotes or simple commas
    // STATE,District Name,Market Name,Commodity,Variety,Grade,Min_Price,Max_Price,Modal_Price,Price Date
    const parts = line.split(',');
    if (parts.length >= 10) {
      const state = parts[0]?.trim();
      const commodity = parts[3]?.trim();
      const date = parts[parts.length - 1]?.trim();
      
      if (state) states.add(state);
      if (commodity) commodityCounts[commodity] = (commodityCounts[commodity] || 0) + 1;
      if (dates.length < 20 && date) dates.push(date);
    }

    if (lineCount % 200000 === 0) {
      console.log(`Processed ${lineCount} rows...`);
    }
  }

  console.log(`Total rows processed: ${lineCount}`);
  console.log(`Unique States: ${states.size}`, Array.from(states).slice(0, 10));
  console.log('Sample dates:', dates.slice(0, 10));
  
  const sortedCommodities = Object.entries(commodityCounts)
    .sort((a, b) => b[1] - a[1]);

  console.log(`Total commodities: ${sortedCommodities.length}`);
  console.log('Top 25 commodities:');
  sortedCommodities.slice(0, 25).forEach(([comm, count]) => {
    console.log(`  - ${comm}: ${count} records`);
  });
}

inspect().catch(console.error);
