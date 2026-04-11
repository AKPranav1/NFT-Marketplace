import { useState } from 'react';
import { useWeb3 } from '../context/Web3Context';
import { hashFile } from '../utils/hash';
import { uploadFile, uploadJSON } from '../utils/ipfs';

const STEPS = [
  'Hashing file (SHA-256)...',
  'Uploading file to IPFS...',
  'Uploading metadata to IPFS...',
  'Minting on blockchain...',
];

export default function MintNFT() {
  const { account, nftContract, connect } = useWeb3();

  const [file, setFile] = useState(null);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [step, setStep] = useState(-1);   // -1 = idle
  const [txHash, setTxHash] = useState('');
  const [error, setError] = useState('');

  const mint = async () => {
    if (!file || !name.trim()) {
      setError('Please select a file and enter a name.');
      return;
    }
    setError('');
    setTxHash('');

    try {
      // Step 1 — Hash
      setStep(0);
      const fileHash = await hashFile(file);
      console.log('File SHA-256:', fileHash);

      // Step 2 — Upload file to IPFS
      setStep(1);
      const fileURI = await uploadFile(file);

      // Step 3 — Upload metadata JSON to IPFS
      setStep(2);
      const tokenURI = await uploadJSON({
        name,
        description: desc,
        image: fileURI,
        fileHash,
      });

      // Step 4 — Mint on-chain
      setStep(3);
      const tx = await nftContract.mintNFT(account, tokenURI, fileHash);
      await tx.wait();
      setTxHash(tx.hash);
      setStep(-1);

      // Reset form
      setFile(null);
      setName('');
      setDesc('');
    } catch (e) {
      setError(e.message);
      setStep(-1);
    }
  };

  if (!account) {
    return (
      <div className="text-center py-24">
        <p className="text-gray-400 mb-4">Connect your wallet to mint an NFT.</p>
        <button onClick={connect} className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2 rounded-lg">
          Connect Wallet
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto">
      <h1 className="text-2xl font-bold text-white mb-6">Mint Your NFT</h1>

      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-4">

        {/* File picker */}
        <div>
          <label className="block text-sm text-gray-400 mb-1">Digital Asset *</label>
          <input
            type="file"
            accept="image/*,audio/*,video/*,application/pdf"
            onChange={e => setFile(e.target.files[0])}
            className="block w-full text-sm text-gray-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-sm file:bg-indigo-600 file:text-white hover:file:bg-indigo-500 cursor-pointer"
          />
          {file && (
            <p className="text-xs text-gray-500 mt-1">{file.name} ({(file.size / 1024).toFixed(1)} KB)</p>
          )}
        </div>

        {/* Name */}
        <div>
          <label className="block text-sm text-gray-400 mb-1">Name *</label>
          <input
            type="text"
            placeholder="My Digital Art"
            value={name}
            onChange={e => setName(e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm text-gray-400 mb-1">Description</label>
          <textarea
            placeholder="Describe your NFT..."
            value={desc}
            onChange={e => setDesc(e.target.value)}
            rows={3}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-indigo-500 resize-none"
          />
        </div>

        {/* Status */}
        {step >= 0 && (
          <div className="bg-gray-800 rounded-lg p-3">
            {STEPS.map((s, i) => (
              <div key={i} className={`flex items-center gap-2 text-sm py-0.5
                ${i < step ? 'text-green-400' : i === step ? 'text-indigo-400' : 'text-gray-600'}`}>
                <span>{i < step ? '✓' : i === step ? '●' : '○'}</span>
                <span>Step {i + 1}/4 — {s}</span>
              </div>
            ))}
          </div>
        )}

        {/* Success */}
        {txHash && (
          <div className="bg-green-900/30 border border-green-700 rounded-lg p-3">
            <p className="text-green-400 text-sm font-medium">NFT Minted Successfully!</p>
            <p className="text-xs text-gray-400 mt-1 font-mono break-all">Tx: {txHash}</p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-900/30 border border-red-700 rounded-lg p-3">
            <p className="text-red-400 text-sm break-all">{error}</p>
          </div>
        )}

        {/* Mint button */}
        <button
          onClick={mint}
          disabled={step >= 0}
          className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-2.5 rounded-lg transition-colors"
        >
          {step >= 0 ? 'Minting...' : 'Mint NFT'}
        </button>
      </div>
    </div>
  );
}
