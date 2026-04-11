import axios from 'axios';

const JWT = import.meta.env.VITE_PINATA_JWT;
const PIN = 'https://api.pinata.cloud/pinning';

// Upload raw file to IPFS, returns ipfs://CID
export async function uploadFile(file) {
  const form = new FormData();
  form.append('file', file);
  const res = await axios.post(`${PIN}/pinFileToIPFS`, form, {
    headers: { Authorization: `Bearer ${JWT}` },
  });
  return `ipfs://${res.data.IpfsHash}`;
}

// Upload metadata JSON object to IPFS, returns ipfs://CID
export async function uploadJSON(obj) {
  const res = await axios.post(`${PIN}/pinJSONToIPFS`, obj, {
    headers: {
      Authorization: `Bearer ${JWT}`,
      'Content-Type': 'application/json',
    },
  });
  return `ipfs://${res.data.IpfsHash}`;
}

// Convert ipfs:// URI to a viewable HTTPS gateway URL
export const toHTTPS = (uri) =>
  uri?.replace('ipfs://', 'https://gateway.pinata.cloud/ipfs/') ?? '';
