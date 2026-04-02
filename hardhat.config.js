require('@nomicfoundation/hardhat-toolbox');
require('dotenv').config();

module.exports = {
  solidity: {
    version: '0.8.28',
    settings: {
      evmVersion: 'cancun' // Tells Hardhat to use the modern network!
    }
  },
  networks: {
    localhost: { url: 'http://127.0.0.1:8545', chainId: 31337 }
  }
};