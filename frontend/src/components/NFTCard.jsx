import { toHTTPS } from '../utils/ipfs';

export default function NFTCard({ name, image, tokenId, price, children }) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden hover:border-gray-600 transition-colors">
      {/* Image */}
      <div className="aspect-square bg-gray-800 overflow-hidden">
        {image ? (
          <img
            src={toHTTPS(image)}
            alt={name}
            className="w-full h-full object-cover"
            onError={(e) => { e.target.style.display = 'none'; }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-600 text-sm">
            No image
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-3">
        <p className="font-semibold text-white truncate">{name || `Token #${tokenId}`}</p>
        {tokenId && (
          <p className="text-xs text-gray-500 mt-0.5">Token #{tokenId?.toString()}</p>
        )}
        {price && (
          <p className="text-sm text-indigo-400 font-medium mt-1">{price} ETH</p>
        )}
        {children && <div className="mt-3">{children}</div>}
      </div>
    </div>
  );
}
