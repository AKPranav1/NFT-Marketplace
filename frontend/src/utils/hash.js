// SHA-256 hash using browser's built-in WebCrypto API — no library needed
export async function hashFile(file) {
  const buf = await file.arrayBuffer();
  const hash = await crypto.subtle.digest('SHA-256', buf);
  const bytes = Array.from(new Uint8Array(hash));
  // Return as bytes32 hex string for Solidity
  return '0x' + bytes.map(b => b.toString(16).padStart(2, '0')).join('');
}
