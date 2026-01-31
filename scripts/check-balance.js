const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();
  const address = await deployer.getAddress();
  const balance = await ethers.provider.getBalance(address);

  console.log("Deployer address:", address);
  console.log("Balance:", ethers.formatEther(balance), "MON");

  if (balance === 0n) {
    console.log("\n❌ No MON tokens found!");
    console.log("\n📝 To get testnet MON:");
    console.log("1. Visit Monad testnet faucet");
    console.log("2. Enter your address:", address);
    console.log("3. Wait for tokens to arrive");
    console.log("4. Run 'npm run deploy' again");
  } else {
    console.log("\n✅ Balance sufficient for deployment!");
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
