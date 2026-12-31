import '../loadEnv.js';

const apiKey = process.env.DATA_GOV_IN_API_KEY || "";
const resourceId = process.env.AGMARKNET_RESOURCE_ID || "9ef84268-d588-465a-a308-a864a43d0070";

if (!apiKey) {
  console.error("Missing DATA_GOV_IN_API_KEY in backend/.env");
  process.exit(1);
}

async function testBatch() {
  const t0 = Date.now();
  const url = `https://api.data.gov.in/resource/${resourceId}?api-key=${apiKey}&format=json&limit=1500`;
  const res = await fetch(url);
  const d = await res.json();
  console.log(`Fetched ${d.count} records in ${Date.now() - t0}ms. Total available: ${d.total}`);
  const markets = new Set(d.records.map(r => r.market));
  const states = new Set(d.records.map(r => r.state));
  console.log(`Unique Markets: ${markets.size} across ${states.size} states!`);
  console.log(`States:`, Array.from(states));
}

testBatch();
