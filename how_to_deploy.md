# 🚀 Local Backend Setup Guide (Fixed & Stable)

Hey! The backend is 100% fixed, tested, and ready. We had to rewrite the configuration to bypass a massive bug with Hardhat's newest version forcing ES Modules, plus an OpenZeppelin v5 upgrade issue. 

**Before you do anything: Pull the latest version of the repo from GitHub.** It has the fixed code. 

Once you pull it, run these exact steps to get the blockchain running on your machine so you can build the frontend:

### Step 1: The Clean Install
Because npm's dependency tree is currently broken for the newest Hardhat versions, you **must** install these exact pinned versions to prevent the `ERESOLVE` errors. 

Run this in the `NFT-Marketplalce` folder:
```bash
npm install --save-dev hardhat@^2.28.0 @nomicfoundation/hardhat-toolbox@5.0.0
npm install @openzeppelin/contracts dotenv
```

### Step 2: The Safety Checks
Before running anything, verify these two things so Node doesn't crash:
1. **Check `package.json`:** Make sure there is **NO** `"type": "module"` line anywhere in the file. We are strictly using CommonJS (`require()`).
2. **Check `hardhat.config.js`:** It must look exactly like this so it compiles for the modern Ethereum "Cancun" network (otherwise the OpenZeppelin v5 math libraries will throw an `mcopy` error):

```javascript
require('@nomicfoundation/hardhat-toolbox');
require('dotenv').config();

module.exports = {
  solidity: {
    version: '0.8.28',
    settings: {
      evmVersion: 'cancun' 
    }
  },
  networks: {
    localhost: { url: 'http://127.0.0.1:8545', chainId: 31337 }
  }
};
```

### Step 3: Verify the Build
Run the tests to make sure your machine compiles the contracts properly. You should see 3 green checkmarks.
```bash
npm run test
```

### Step 4: Start the Blockchain & Deploy
You need two terminals open in VS Code for this.

**Terminal 1 (Start the Node):**
```bash
npm run node
```
*(Leave this running! It will spit out 20 test accounts. This is your local blockchain.)*

**Terminal 2 (Deploy the Contracts):**
```bash
npm run deploy:local
```

### Step 5: Connect to the Frontend
When the deployment script finishes in Terminal 2, it will print out two addresses (`NFTContract` and `NFTMarketplace`). 

Create a `.env.local` file in the frontend folder and paste them there so your React app knows where to talk to the blockchain. **You also need to grab the ABIs from `artifacts/contracts/` to hook up the ethers.js logic!**

***
