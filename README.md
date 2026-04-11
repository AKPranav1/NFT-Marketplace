# NFT Marketplace — Blockchain Course Project

> A decentralized marketplace for minting, buying, and selling Non-Fungible Tokens (NFTs) built on Ethereum using Solidity smart contracts, IPFS decentralized storage, and a React frontend.

---

## Team

### Partner 1
- Smart contract development (ERC-721 minting + file hash deduplication)  
- NFT marketplace logic (list, buy, cancel with security)  
- Deployment scripting using Hardhat  
- Unit testing for contract functionality  
- Blockchain configuration setup  
- Resolving Hardhat v3 and OpenZeppelin v5 compatibility issues  

### Partner 2
- Wallet connection and contract initialization  
- File hashing (SHA-256 in browser)  
- IPFS integration using Pinata  
- Multi-step NFT minting workflow  
- NFT marketplace UI (browse and purchase)  
- User dashboard for owned NFTs and listing for sale  
- Frontend components (navigation and NFT display)  
- Environment configuration and MetaMask integration  

---

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Smart Contracts | Solidity 0.8.28 + OpenZeppelin ERC-721 | NFT minting, ownership, marketplace logic |
| Blockchain | Hardhat (local EVM) | Development & testing environment |
| File Storage | IPFS via Pinata | Decentralized file + metadata storage |
| File Hashing | SHA-256 (WebCrypto API) | Unique fingerprint for each digital asset |
| Frontend | React + Vite + Tailwind CSS | User interface — 3 pages |
| Wallet | MetaMask + ethers.js v6 | Authentication & transaction signing |

---

## Architecture

```
┌──────────────────────────────────────────────────┐
│                React Frontend                     │
│        MintNFT · Marketplace · MyNFTs             │
│              ethers.js + MetaMask                 │
└───────────────┬──────────────────┬───────────────┘
                │                  │
                ▼                  ▼
 ┌──────────────────────┐  ┌──────────────────────┐
 │    Smart Contracts   │  │    IPFS (Pinata)      │
 │                      │  │                      │
 │  NFTContract.sol     │  │  File CID            │
 │  (ERC-721 token)     │  │  Metadata JSON CID   │
 │                      │  │  ipfs://... URIs     │
 │  NFTMarketplace.sol  │  └──────────────────────┘
 │  (buy/sell/list)     │
 └──────────────────────┘
            │
            ▼
 ┌──────────────────────┐
 │    Hardhat EVM       │
 │  Local Blockchain    │
 │  (chainId: 31337)    │
 └──────────────────────┘
```

---

## How It Works

### Minting an NFT — Step by Step

| Step | Where | What Happens |
|------|-------|-------------|
| 1 | Browser | User selects a digital file |
| 2 | Browser | SHA-256 hash computed client-side using WebCrypto API |
| 3 | Pinata API | Raw file uploaded to IPFS → returns file CID |
| 4 | Pinata API | Metadata JSON `{ name, description, image: CID, fileHash }` uploaded to IPFS |
| 5 | Smart Contract | `mintNFT(wallet, tokenURI, fileHash)` called on-chain |
| 6 | MetaMask | User signs and confirms the transaction |
| 7 | Blockchain | Token minted, ownership recorded permanently on-chain |

### Buying an NFT — Step by Step

| Step | Where | What Happens |
|------|-------|-------------|
| 1 | Frontend | Seller approves marketplace contract to transfer their token |
| 2 | Smart Contract | `createListing(tokenId, price)` — NFT moves to contract escrow |
| 3 | Frontend | Buyer clicks Buy, sends ETH via `buyNFT(listingId)` |
| 4 | Smart Contract | Contract transfers NFT to buyer and ETH to seller atomically |
| 5 | Blockchain | `ownerOf(tokenId)` now returns buyer's address — verifiable on-chain |

---

## Smart Contracts

### NFTContract.sol
- Inherits OpenZeppelin `ERC721URIStorage`
- `mintNFT(recipient, tokenURI, fileHash)` — mints a unique token
- Stores SHA-256 file hash on-chain — **prevents same file being minted twice**
- Tracks original creator address per token
- Emits `NFTMinted` event on every mint

### NFTMarketplace.sol
- `createListing(tokenId, price)` — lists NFT for sale, holds in escrow
- `buyNFT(listingId)` — transfers NFT to buyer, ETH to seller
- `cancelListing(listingId)` — cancels listing and returns NFT to seller
- `ReentrancyGuard` applied to all payable functions
- Emits `Listed`, `Sold`, `Cancelled` events

---

## Project Structure

```
nft-marketplace/
├── contracts/
│   ├── NFTContract.sol         # ERC-721 token + file hash deduplication
│   └── NFTMarketplace.sol      # List, buy, cancel + ReentrancyGuard
├── scripts/
│   └── deploy.js               # Deploys both contracts, prints addresses
├── test/
│   └── nft.test.js             # 3 Hardhat unit tests
├── frontend/
│   └── src/
│       ├── context/
│       │   └── Web3Context.jsx # Global wallet + contract state
│       ├── utils/
│       │   ├── hash.js         # SHA-256 browser hashing (WebCrypto API)
│       │   └── ipfs.js         # Pinata IPFS upload helpers
│       ├── pages/
│       │   ├── MintNFT.jsx     # 4-step mint flow with status indicators
│       │   ├── Marketplace.jsx # Browse and buy all active listings
│       │   └── MyNFTs.jsx      # View owned NFTs + list for sale
│       ├── components/
│       │   ├── Navbar.jsx      # Navigation + wallet connect button
│       │   └── NFTCard.jsx     # Reusable NFT display card
│       └── abis/               # Auto-generated by npx hardhat compile
│           ├── NFTContract.json
│           └── NFTMarketplace.json
├── hardhat.config.js
└── package.json
```

---

## Getting Started

### Prerequisites
- Node.js v22+
- MetaMask browser extension
- Pinata account — free at [pinata.cloud](https://pinata.cloud)

### 1. Install root dependencies
```bash
npm install
```

### 2. Compile contracts
```bash
npx hardhat compile
```

### 3. Run unit tests
```bash
npm run test
```

Expected output:
```
  NFT Marketplace
    ✔ TEST 1: mints an NFT and assigns it to the caller
    ✔ TEST 2: rejects a duplicate file hash
    ✔ TEST 3: buyer owns the NFT after a successful purchase

  3 passing
```

### 4. Start local blockchain — Terminal 1 (keep running)
```bash
npm run node
```

This prints 20 test accounts each with 10,000 ETH. Save Account #0 and Account #1 private keys.

### 5. Deploy contracts — Terminal 2
```bash
npm run deploy:local
```

Copy the two printed addresses into `frontend/.env.local`.

### 6. Copy ABIs to frontend
```bash
cp artifacts/contracts/NFTContract.sol/NFTContract.json frontend/src/abis/NFTContract.json
cp artifacts/contracts/NFTMarketplace.sol/NFTMarketplace.json frontend/src/abis/NFTMarketplace.json
```

### 7. Configure frontend environment
Create `frontend/.env.local`:
```
VITE_NFT_ADDRESS=0x_paste_NFTContract_address_here
VITE_MARKET_ADDRESS=0x_paste_NFTMarketplace_address_here
VITE_PINATA_JWT=paste_your_pinata_jwt_here
```

### 8. Start frontend
```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

### 9. Configure MetaMask
- Add Network: RPC `http://127.0.0.1:8545` · Chain ID `31337` · Currency `ETH`
- Import Account #0 private key from Hardhat node output → Seller wallet
- Import Account #1 private key from Hardhat node output → Buyer wallet

---

## Demo Script

| Step | Who | Action | What Evaluator Sees |
|------|-----|--------|-------------------|
| 1 | Both | Open app, click Connect Wallet | MetaMask popup, Account #0 address in navbar |
| 2 | P1 | Explain architecture diagram | 3-layer system: React + Contracts + IPFS |
| 3 | P2 | Go to Mint, upload a file, fill name + description, click Mint | Status: Hashing → IPFS → Minting → MetaMask popup |
| 4 | P1 | Explain: "File is SHA-256 hashed client-side, that hash goes on-chain" | Key blockchain concept demonstrated |
| 5 | P2 | Go to My NFTs — show minted NFT appears | Proof ownerOf(tokenId) == Account #0 |
| 6 | P2 | Enter price, click List for Sale, confirm | NFT moves to marketplace escrow |
| 7 | P1 | Switch MetaMask to Account #1 (buyer wallet) | Different wallet address in navbar |
| 8 | P1 | Go to Marketplace — NFT listed, click Buy, confirm | MetaMask shows ETH transfer |
| 9 | P2 | Go to My NFTs on Account #1 | NFT appears under new owner |
| 10 | P1 | Show ownerOf() changed on-chain | Undeniable proof of ownership transfer |

---

## Unit Tests

Three focused tests covering the core blockchain requirements:

```javascript
TEST 1: mints an NFT and assigns it to the caller
        → verifies ownerOf(1) == owner.address after mint

TEST 2: rejects a duplicate file hash
        → verifies contract reverts with "Already minted" on second mint

TEST 3: buyer owns the NFT after a successful purchase
        → full flow: mint → approve → list → buy → verify ownerOf changed
```

Run: `npm run test`

---

## Key Blockchain Concepts

**ERC-721 Standard** — Each NFT is a unique, non-fungible token. Unlike ERC-20 tokens, each has its own ID and cannot be divided or exchanged 1:1 with another.

**File Hash Identification** — SHA-256 computed in the browser before any upload. Stored on-chain inside the contract mapping. The contract rejects any `mintNFT()` call with a hash that already exists — making duplicate minting impossible.

**Immutable Ownership** — `ownerOf(tokenId)` can be called at any time on the blockchain to verify the current owner. This record is permanent and cannot be altered by anyone.

**Smart Contract Escrow** — When a seller lists an NFT, the token transfers to the marketplace contract address. The contract releases it to the buyer only after receiving the correct ETH amount. No human intermediary required.

**Decentralized Storage** — Files and metadata live on IPFS, not a central server. The `ipfs://CID` URI is content-addressed — the CID is a hash of the content itself, so the data can never be silently changed.

**ReentrancyGuard** — Applied to `buyNFT()` to prevent reentrancy attacks where a malicious contract could repeatedly call back into the function before state updates, potentially draining ETH.

---

## Course
Blockahin - UE23CS342BA5
Mini Project
PES University 
