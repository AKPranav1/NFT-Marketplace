// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

// Updated path for OpenZeppelin v5!
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./NFTContract.sol";

contract NFTMarketplace is ReentrancyGuard {
    NFTContract public nft;
    uint256 private _listingCount;

    struct Listing {
        uint256 listingId;
        uint256 tokenId;
        address payable seller;
        uint256 price;     // in wei
        bool    active;
    }

    mapping(uint256 => Listing) public listings;

    event Listed(uint256 listingId, uint256 tokenId,
        address seller, uint256 price);
    event Sold  (uint256 listingId, uint256 tokenId,
        address buyer, uint256 price);
    event Cancelled(uint256 listingId);

    constructor(address nftAddress) {
        nft = NFTContract(nftAddress);
    }

    // Seller must call nft.approve(marketplace, tokenId) first
    function createListing(uint256 tokenId, uint256 price) external {
        require(nft.ownerOf(tokenId) == msg.sender, "Not owner");
        require(price > 0, "Price must be > 0");
        nft.transferFrom(msg.sender, address(this), tokenId);
        _listingCount++;
        listings[_listingCount] = Listing({
            listingId: _listingCount,
            tokenId:   tokenId,
            seller:    payable(msg.sender),
            price:     price,
            active:    true
        });
        emit Listed(_listingCount, tokenId, msg.sender, price);
    }

    function buyNFT(uint256 listingId) external payable nonReentrant {
        Listing storage l = listings[listingId];
        require(l.active, "Not active");
        require(msg.value >= l.price, "Not enough ETH");
        l.active = false;
        l.seller.transfer(l.price);
        nft.transferFrom(address(this), msg.sender, l.tokenId);
        // Refund any excess ETH
        if (msg.value > l.price)
            payable(msg.sender).transfer(msg.value - l.price);
        emit Sold(listingId, l.tokenId, msg.sender, l.price);
    }

    function cancelListing(uint256 listingId) external {
        Listing storage l = listings[listingId];
        require(l.seller == msg.sender, "Not seller");
        require(l.active, "Not active");
        l.active = false;
        nft.transferFrom(address(this), msg.sender, l.tokenId);
        emit Cancelled(listingId);
    }

    function getActiveListings() external view returns (Listing[] memory) {
        uint256 count;
        for (uint256 i = 1; i <= _listingCount; i++)
            if (listings[i].active) count++;
        Listing[] memory result = new Listing[](count);
        uint256 j;
        for (uint256 i = 1; i <= _listingCount; i++)
            if (listings[i].active) result[j++] = listings[i];
        return result;
    }
}