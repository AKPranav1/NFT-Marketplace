import { createContext, useContext, useState, useEffect } from 'react';
import { ethers } from 'ethers';
import NFTContractFile from '../abis/NFTContract.json';
import MarketplaceFile from '../abis/NFTMarketplace.json';

const NFTContractABI = NFTContractFile.abi;
const MarketplaceABI = MarketplaceFile.abi;

const NFT_ADDR = import.meta.env.VITE_NFT_ADDRESS;
const MARKET_ADDR = import.meta.env.VITE_MARKET_ADDRESS;

const Web3Context = createContext(null);

export function Web3Provider({ children }) {
  const [account, setAccount] = useState(null);
  const [nftContract, setNftContract] = useState(null);
  const [marketplace, setMarketplace] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const connect = async () => {
    if (!window.ethereum) {
      alert('Please install MetaMask to use this app.');
      return;
    }
    try {
      setLoading(true);
      setError('');
      const provider = new ethers.BrowserProvider(window.ethereum);
      await provider.send('eth_requestAccounts', []);
      const signer = await provider.getSigner();
      const addr = await signer.getAddress();
      setAccount(addr);
      setNftContract(new ethers.Contract(NFT_ADDR, NFTContractABI, signer));
      setMarketplace(new ethers.Contract(MARKET_ADDR, MarketplaceABI, signer));
    } catch (e) {
      setError('Failed to connect wallet: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  // Auto-reconnect if already connected
  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.request({ method: 'eth_accounts' }).then(accounts => {
        if (accounts.length > 0) connect();
      });
      window.ethereum.on('accountsChanged', () => connect());
      window.ethereum.on('chainChanged', () => window.location.reload());
    }
  }, []);

  return (
    <Web3Context.Provider value={{ account, nftContract, marketplace, connect, loading, error }}>
      {children}
    </Web3Context.Provider>
  );
}

export const useWeb3 = () => useContext(Web3Context);
