// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";

contract NFTContract is ERC721URIStorage {
    uint256 private _tokenIdCounter;

    mapping(bytes32 => uint256) public fileHashToTokenId;
    mapping(uint256 => address) public creators;

    event NFTMinted(
        uint256 indexed tokenId,
        address creator,
        string tokenURI,
        bytes32 fileHash
    );

    constructor() ERC721("NFTMarket", "NFTM") {}

    function mintNFT(
        address recipient,
        string memory tokenURI,
        bytes32 fileHash
    ) external returns (uint256) {
        require(fileHashToTokenId[fileHash] == 0, "Already minted");

        _tokenIdCounter++;
        uint256 id = _tokenIdCounter;

        _mint(recipient, id);
        _setTokenURI(id, tokenURI);

        fileHashToTokenId[fileHash] = id;
        creators[id] = recipient;

        emit NFTMinted(id, recipient, tokenURI, fileHash);
        return id;
    }

    function totalSupply() external view returns (uint256) {
        return _tokenIdCounter;
    }
}
