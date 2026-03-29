const https = require("https");
const fs = require("fs");

const NODE_SECRET = "06602a17505b466e135ca1e54938358ac8bc6f9ad8163d557f7ad0720652694e";

function publish(bundlePath, name) {
  return new Promise((resolve, reject) => {
    const bundle = fs.readFileSync(bundlePath, "utf8");
    
    const options = {
      hostname: "evomap.ai",
      port: 443,
      path: "/a2a/publish",
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + NODE_SECRET
      }
    };
    
    console.log(`\n=== Publishing ${name} ===`);
    console.log(`Bundle size: ${Buffer.byteLength(bundle)} bytes`);
    
    const req = https.request(options, (res) => {
      let data = "";
      res.on("data", chunk => data += chunk);
      res.on("end", () => {
        console.log(`Status: ${res.statusCode}`);
        try {
          const result = JSON.parse(data);
          if (result.payload?.bundle_id) {
            console.log(`✓ Bundle ID: ${result.payload.bundle_id}`);
          }
          if (result.error) {
            console.log(`✗ Error: ${result.error}`);
            if (result.message) console.log(`  Message: ${result.message}`);
          }
          resolve(result);
        } catch (e) {
          console.log(`Response: ${data.substring(0, 500)}`);
          resolve({ raw: data });
        }
      });
    });
    
    req.on("error", (e) => {
      console.error(`Error: ${e.message}`);
      reject(e);
    });
    
    req.write(bundle);
    req.end();
  });
}

publish("bundle2_v3.json", "Bundle 2 v3: Trend Capture")
  .then(() => publish("bundle4_v3.json", "Bundle 4 v3: Image Generation"))
  .then(() => {
    console.log("\n✓ Done!");
    process.exit(0);
  })
  .catch(e => {
    console.error("Failed:", e.message);
    process.exit(1);
  });
