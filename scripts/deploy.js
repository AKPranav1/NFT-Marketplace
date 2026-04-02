import hre from "hardhat";

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log('Deploying from:', deployer.address);

  const NFT = await hre.ethers.deployContract('NFTContract');
  await NFT.waitForDeployment();
  console.log('NFTContract:', await NFT.getAddress());

  const Market = await hre.ethers.deployContract(
    'NFTMarketplace', [await NFT.getAddress()]
  );
  await Market.waitForDeployment();
  console.log('NFTMarketplace:', await Market.getAddress());
}

main().catch(e => { console.error(e); process.exit(1); });