const { ethers } = require("ethers");
require("dotenv").config();

async function main() {
  const privateKey = process.env.PRIVATE_KEY;

  if (!privateKey) {
    console.log("❌ PRIVATE_KEY not found in .env");
    return;
  }

  // Create wallet from private key
  const wallet = new ethers.Wallet(privateKey);

  console.log("=== Wallet Info ===");
  console.log("Private Key:", privateKey.substring(0, 10) + "...");
  console.log("Public Address:", wallet.address);
  console.log("\nExpected Address: 0x363D26282a42A2D320668E6ba341189C0Dc381A7");
  console.log("Match:", wallet.address.toLowerCase() === "0x363D26282a42A2D320668E6ba341189C0Dc381A7".toLowerCase() ? "✅ YES" : "❌ NO");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
