<<<<<<< HEAD
import { network } from 'hardhat';

const { ethers } = await network.connect({ network: 'localhost' });

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log('Deploying from:', deployer.address);

  const NFT = await ethers.deployContract('NFTContract');
  await NFT.waitForDeployment();
  console.log('NFTContract:', await NFT.getAddress());

  const Market = await ethers.deployContract('NFTMarketplace', [
    await NFT.getAddress(),
  ]);
  await Market.waitForDeployment();
  console.log('NFTMarketplace:', await Market.getAddress());

  console.log('\n--- Copy these into frontend/.env.local ---');
  console.log('VITE_NFT_ADDRESS=' + (await NFT.getAddress()));
  console.log('VITE_MARKET_ADDRESS=' + (await Market.getAddress()));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
=======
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
>>>>>>> backend-fix
