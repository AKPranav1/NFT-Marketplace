import { Link, useLocation } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';

export default function Navbar() {
  const { account, connect, loading } = useWeb3();
  const { pathname } = useLocation();

  const navLink = (to, label) => (
    <Link
      to={to}
      className={`px-3 py-1 rounded text-sm font-medium transition-colors
        ${pathname === to
          ? 'bg-indigo-600 text-white'
          : 'text-gray-400 hover:text-white'}`}
    >
      {label}
    </Link>
  );

  const shortAddr = (addr) => addr.slice(0, 6) + '...' + addr.slice(-4);

  return (
    <nav className="border-b border-gray-800 bg-gray-900">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Logo */}
        <span className="font-bold text-white tracking-tight">NFT Market</span>

        {/* Links */}
        <div className="flex items-center gap-2">
          {navLink('/', 'Marketplace')}
          {navLink('/mint', 'Mint NFT')}
          {navLink('/my-nfts', 'My NFTs')}
        </div>

        {/* Wallet button */}
        {account ? (
          <span className="text-xs bg-gray-800 border border-gray-700 px-3 py-1.5 rounded-full text-green-400 font-mono">
            {shortAddr(account)}
          </span>
        ) : (
          <button
            onClick={connect}
            disabled={loading}
            className="text-sm bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-4 py-1.5 rounded-full transition-colors"
          >
            {loading ? 'Connecting...' : 'Connect Wallet'}
          </button>
        )}
      </div>
    </nav>
  );
}
