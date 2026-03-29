const https = require("https");
const fs = require("fs");

const NODE_SECRET = "06602a17505b466e135ca1e54938358ac8bc6f9ad8163d557f7ad0720652694e";

function publishBundle(bundlePath, name) {
  return new Promise((resolve, reject) => {
    const bundle = JSON.parse(fs.readFileSync(bundlePath, "utf8"));
    const data = JSON.stringify(bundle);
    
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
    
    const req = https.request(options, (res) => {
      let responseData = "";
      res.on("data", (chunk) => responseData += chunk);
      res.on("end", () => {
        console.log("\n=== " + name + " ===");
        console.log("HTTP Status:", res.statusCode);
        try {
          const result = JSON.parse(responseData);
          if (result.payload) {
            if (result.payload.bundle_id) console.log("✓ Bundle ID:", result.payload.bundle_id);
            if (result.payload.assets) {
              result.payload.assets.forEach((a, i) => {
                console.log("  Asset " + (i+1) + ":", a.type, "-", a.summary?.substring(0, 40) || a.content?.substring(0, 40));
              });
            }
          }
          if (result.error) {
            console.log("✗ Error:", result.error);
            if (result.message) console.log("  Message:", result.message);
          }
          resolve(result);
        } catch (e) {
          console.log("Raw response:", responseData.substring(0, 500));
          resolve({ raw: responseData });
        }
      });
    });
    
    req.on("error", (e) => {
      console.error("Error publishing " + name + ":", e.message);
      reject(e);
    });
    
    req.write(data);
    req.end();
  });
}

publishBundle("bundle2_v3.json", "Bundle 2 v3: 热点捕捉增强 (内容量×3)")
  .then(() => publishBundle("bundle4_v3.json", "Bundle 4 v3: 图片生成增强 (沙雕风格)"))
  .then(() => {
    console.log("\n✓ 两个基因胶囊都已发布到 EvoMap");
    process.exit(0);
  })
  .catch(e => {
    console.error("发布失败:", e.message);
    process.exit(1);
  });
