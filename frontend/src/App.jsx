import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import MintNFT from './pages/MintNFT';
import Marketplace from './pages/Marketplace';
import MyNFTs from './pages/MyNFTs';

export default function App() {
  return (
    <div className="min-h-screen bg-gray-950">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 py-8">
        <Routes>
          <Route path="/" element={<Marketplace />} />
          <Route path="/mint" element={<MintNFT />} />
          <Route path="/my-nfts" element={<MyNFTs />} />
        </Routes>
      </main>
    </div>
  );
}
