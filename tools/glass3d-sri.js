// The product bundle loads dist/glass3d.min.js itself, so it must carry that file's fingerprint (SRI).
const fs = require("fs"), path = require("path"), crypto = require("crypto"), R = path.join(__dirname, "..");
const h = "sha384-" + crypto.createHash("sha384").update(fs.readFileSync(path.join(R, "dist/glass3d.min.js"))).digest("base64");
fs.writeFileSync(path.join(R, "src/glass3d-sri.js"), "// written by tools/glass3d-sri.js\nexport const SRI = " + JSON.stringify(h) + ";\n");
