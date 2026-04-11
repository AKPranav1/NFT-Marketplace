import { useEffect, useState } from 'react';
import { ethers } from 'ethers';
import { useWeb3 } from '../context/Web3Context';
import { toHTTPS } from '../utils/ipfs';
import NFTCard from '../components/NFTCard';

export default function MyNFTs() {
  const { account, nftContract, marketplace, connect } = useWeb3();
  const [nfts, setNfts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [listing, setListing] = useState(null);   // tokenId being listed
  const [prices, setPrices] = useState({});        // tokenId => price string
  const [error, setError] = useState('');

  // Load all NFTs owned by connected wallet
  const loadMyNFTs = async () => {
    if (!account || !nftContract) return;
    try {
      setLoading(true);
      setError('');
      const total = await nftContract.totalSupply();
      const mine = [];

      for (let i = 1; i <= Number(total); i++) {
        try {
          const owner = await nftContract.ownerOf(i);
          if (owner.toLowerCase() === account.toLowerCase()) {
            const uri = await nftContract.tokenURI(i);
            let meta = {};
            try {
              const res = await fetch(toHTTPS(uri));
              meta = await res.json();
            } catch { /* metadata fetch failed, show empty */ }
            mine.push({ id: i, uri, ...meta });
          }
        } catch { /* token may have been burned */ }
      }
      setNfts(mine);
    } catch (e) {
      setError('Failed to load NFTs: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadMyNFTs(); }, [account, nftContract]);

  // List an NFT for sale
  const listForSale = async (tokenId) => {
    const priceEth = prices[tokenId];
    if (!priceEth || isNaN(priceEth) || Number(priceEth) <= 0) {
      setError('Enter a valid price in ETH.');
      return;
    }
    try {
      setError('');
      setListing(tokenId);
      const marketAddr = await marketplace.getAddress();
      const priceWei = ethers.parseEther(priceEth);

      // Step 1: approve marketplace to transfer this token
      const approveTx = await nftContract.approve(marketAddr, tokenId);
      await approveTx.wait();

      // Step 2: create listing
      const listTx = await marketplace.createListing(tokenId, priceWei);
      await listTx.wait();

      // Reload — NFT now belongs to marketplace (escrow), won't show here
      await loadMyNFTs();
    } catch (e) {
      setError('Listing failed: ' + e.message);
    } finally {
      setListing(null);
    }
  };

  if (!account) {
    return (
      <div className="text-center py-24">
        <p className="text-gray-400 mb-4">Connect your wallet to see your NFTs.</p>
        <button onClick={connect} className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2 rounded-lg">
          Connect Wallet
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">My NFTs</h1>
        <span className="text-sm text-gray-500">{nfts.length} owned</span>
      </div>

      {error && (
        <div className="bg-red-900/30 border border-red-700 rounded-lg p-3 mb-4">
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}

      {loading && (
        <div className="text-center py-20 text-gray-500">Loading your NFTs...</div>
      )}

      {!loading && nfts.length === 0 && (
        <div className="text-center py-20">
          <p className="text-gray-500">You don't own any NFTs yet.</p>
          <p className="text-gray-600 text-sm mt-1">Go to Mint NFT to create one!</p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {nfts.map((nft) => {
          const isListing = listing === nft.id;
          return (
            <NFTCard
              key={nft.id}
              name={nft.name}
              image={nft.image}
              tokenId={nft.id}
            >
              <div className="space-y-2">
                <input
                  type="number"
                  min="0"
                  step="0.001"
                  placeholder="Price in ETH"
                  value={prices[nft.id] || ''}
                  onChange={e => setPrices(prev => ({ ...prev, [nft.id]: e.target.value }))}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-indigo-500"
                />
                <button
                  onClick={() => listForSale(nft.id)}
                  disabled={isListing}
                  className="w-full bg-green-700 hover:bg-green-600 disabled:opacity-50 text-white text-sm font-medium py-2 rounded-lg transition-colors"
                >
                  {isListing ? 'Listing...' : 'List for Sale'}
                </button>
              </div>
            </NFTCard>
          );
        })}
      </div>
    </div>
  );
}
