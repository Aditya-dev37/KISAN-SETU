async function verify() {
  try {
    console.log("Testing Mandi Rates Endpoint...");
    const resMandi = await fetch("http://localhost:5000/api/mandi/rates?limit=5");
    const jsonMandi = await resMandi.json();
    console.log("Mandi Status:", resMandi.status, "| isLive:", jsonMandi.isLive);
    console.log("Source:", jsonMandi.dataSource, "| Total Mandis:", jsonMandi.totalMandis);
    if (jsonMandi.data && jsonMandi.data.length > 0) {
      console.log("Sample Mandi:", jsonMandi.data[0].name, `(${jsonMandi.data[0].district}, ${jsonMandi.data[0].state})`);
      console.log("Sample Crops in this Mandi:", jsonMandi.data[0].crops.slice(0, 3));
    }
    console.log("Available States in API:", jsonMandi.states?.slice(0, 10));

    console.log("\nTesting ML Predictions Endpoint...");
    const resML = await fetch("http://localhost:5000/api/ml/prediction");
    const jsonML = await resML.json();
    console.log("ML Status:", resML.status, "| Trained Rows:", jsonML.totalHistoricalRowsTrained);
    console.log("Crops:", jsonML.data?.map(c => `${c.crop}: ₹${c.currentPrice}/q [${c.recommendation}]`));

    console.log("\nTesting Custom Price Prediction (Wheat in Maharashtra)...");
    const resCustom = await fetch("http://localhost:5000/api/ml/predict-price?crop=Wheat&state=Maharashtra&days=7");
    const jsonCustom = await resCustom.json();
    console.log("Custom Forecast:", jsonCustom.crop, "in", jsonCustom.state);
    console.log("Current:", jsonCustom.currentPrice, "-> Projected (7d):", jsonCustom.projectedPrice, `[${jsonCustom.recommendation}]`);
  } catch (e) {
    console.error("Verification failed:", e.message);
  }
}

verify();
