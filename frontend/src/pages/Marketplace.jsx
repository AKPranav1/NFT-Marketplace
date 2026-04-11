import { useEffect, useState } from 'react';
import { ethers } from 'ethers';
import { useWeb3 } from '../context/Web3Context';
import { toHTTPS } from '../utils/ipfs';
import NFTCard from '../components/NFTCard';

export default function Marketplace() {
  const { account, marketplace, connect } = useWeb3();
  const [listings, setListings] = useState([]);
  const [metadata, setMetadata] = useState({});   // tokenId => {name, image}
  const [loading, setLoading] = useState(false);
  const [buying, setBuying] = useState(null);      // listingId being bought
  const [error, setError] = useState('');

  // Load all active listings from contract
  const loadListings = async () => {
    if (!marketplace) return;
    try {
      setLoading(true);
      const raw = await marketplace.getActiveListings();
      setListings(raw);
    } catch (e) {
      setError('Failed to load listings: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadListings(); }, [marketplace]);

  // Fetch IPFS metadata for each listing's token
  useEffect(() => {
    if (!listings.length) return;
    listings.forEach(async (l) => {
      const id = l.tokenId.toString();
      if (metadata[id]) return;
      try {
        // We need nftContract to get tokenURI — import from context
        // For simplicity, fetch from marketplace's nft address
        const provider = new ethers.BrowserProvider(window.ethereum);
        const nftABI = ['function tokenURI(uint256) view returns (string)'];
        const nftAddr = await marketplace.nft();
        const nft = new ethers.Contract(nftAddr, nftABI, provider);
        const uri = await nft.tokenURI(id);
        const res = await fetch(toHTTPS(uri));
        const meta = await res.json();
        setMetadata(prev => ({ ...prev, [id]: meta }));
      } catch {
        setMetadata(prev => ({ ...prev, [id]: {} }));
      }
    });
  }, [listings]);

  const buy = async (listing) => {
    if (!account) { connect(); return; }
    try {
      setError('');
      setBuying(listing.listingId.toString());
      const tx = await marketplace.buyNFT(listing.listingId, { value: listing.price });
      await tx.wait();
      await loadListings();
    } catch (e) {
      setError('Purchase failed: ' + e.message);
    } finally {
      setBuying(null);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Marketplace</h1>
        <span className="text-sm text-gray-500">{listings.length} listing{listings.length !== 1 ? 's' : ''}</span>
      </div>

      {error && (
        <div className="bg-red-900/30 border border-red-700 rounded-lg p-3 mb-4">
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}

      {loading && (
        <div className="text-center py-20 text-gray-500">Loading listings...</div>
      )}

      {!loading && listings.length === 0 && (
        <div className="text-center py-20">
          <p className="text-gray-500">No NFTs listed for sale yet.</p>
          <p className="text-gray-600 text-sm mt-1">Mint one and list it!</p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {listings.map((l) => {
          const id = l.tokenId.toString();
          const meta = metadata[id] || {};
          const listingId = l.listingId.toString();
          const isBuying = buying === listingId;
          const isOwn = account?.toLowerCase() === l.seller.toLowerCase();

          return (
            <NFTCard
              key={listingId}
              name={meta.name}
              image={meta.image}
              tokenId={id}
              price={ethers.formatEther(l.price)}
            >
              {isOwn ? (
                <p className="text-xs text-gray-500 text-center py-1">Your listing</p>
              ) : (
                <button
                  onClick={() => buy(l)}
                  disabled={isBuying}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-medium py-2 rounded-lg transition-colors"
                >
                  {isBuying ? 'Buying...' : `Buy — ${ethers.formatEther(l.price)} ETH`}
                </button>
              )}
            </NFTCard>
          );
        })}
      </div>
    </div>
  );
}
