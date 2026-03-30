import { expect } from 'chai';
import hre from 'hardhat';
const { ethers } = hre;

describe('NFT Marketplace', function () {
  let nft, market, owner, buyer;

  beforeEach(async () => {
    [owner, buyer] = await ethers.getSigners();

    // Deploy NFTContract and wait for it before deploying Marketplace
    nft = await ethers.deployContract('NFTContract');
    await nft.waitForDeployment();

    market = await ethers.deployContract('NFTMarketplace', [
      await nft.getAddress(),
    ]);
    await market.waitForDeployment();
  });

  it('TEST 1: mints an NFT and assigns it to the caller', async () => {
    const hash = ethers.keccak256(ethers.toUtf8Bytes('unique-file'));
    await nft.mintNFT(owner.address, 'ipfs://test-uri', hash);
    expect(await nft.ownerOf(1)).to.equal(owner.address);
  });

  it('TEST 2: rejects a duplicate file hash', async () => {
    const hash = ethers.keccak256(ethers.toUtf8Bytes('same-file'));
    await nft.mintNFT(owner.address, 'ipfs://uri-1', hash);
    await expect(
      nft.mintNFT(owner.address, 'ipfs://uri-2', hash)
    ).to.be.revertedWith('Already minted');
  });

  it('TEST 3: buyer owns the NFT after a successful purchase', async () => {
    const hash = ethers.keccak256(ethers.toUtf8Bytes('sale-file'));
    await nft.mintNFT(owner.address, 'ipfs://sale-uri', hash);

    // Owner approves marketplace to transfer token 1
    await nft.approve(await market.getAddress(), 1);

    const price = ethers.parseEther('0.01');
    await market.createListing(1, price);

    // Buyer purchases the NFT
    await market.connect(buyer).buyNFT(1, { value: price });

    expect(await nft.ownerOf(1)).to.equal(buyer.address);
  });
});
