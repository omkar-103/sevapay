// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Base64.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

/**
 * @title SevaCertificate
 * @notice Soulbound ERC-721 NFT -- on-chain donation receipt for SevaPay.
 * @dev Transfers are permanently blocked (soulbound). Only minting is allowed.
 *      Uses ERC721Enumerable so the frontend can call tokenOfOwnerByIndex().
 */
contract SevaCertificate is ERC721Enumerable, Ownable {
    using Strings for uint256;
    using Strings for address;

    // --- State ---------------------------------------------------------------
    uint256 private _tokenIdCounter;

    struct Certificate {
        address donor;
        string  causeName;
        uint256 amountUSD;   // in cents (e.g. 500 = $5.00)
        uint256 timestamp;
        uint8   blessingIndex;
    }

    mapping(uint256 => Certificate) public certificates;
    mapping(string  => uint256)     public totalDonationsByCause; // in cents

    // --- Blessings -----------------------------------------------------------
    // All strings use ASCII-only characters (no Unicode dashes or quotes)
    string[10] private _blessings = [
        "May your generosity return to you a thousandfold",
        "Om Shanti - your seva is recorded forever",
        "May divine light illuminate your giving path",
        "Jai Ho! Your karma is written in the stars",
        "Your selfless act sows seeds of prosperity",
        "Blessed with abundance as you have blessed others",
        "This seva will echo through eternity - Har Har Mahadev",
        "May Lakshmi shower her blessings upon your home",
        "Your giving heart reflects the divine - Om Namah Shivaya",
        "May every prayer be answered - Jai Shri Ram"
    ];

    // --- Events --------------------------------------------------------------
    event DonationMade(
        address indexed donor,
        string  causeName,
        uint256 amountUSD,
        uint256 indexed tokenId
    );

    // --- Constructor ---------------------------------------------------------
    constructor() ERC721("SevaCertificate", "SEVA") Ownable(msg.sender) {}

    // --- Soulbound: block all transfers --------------------------------------
    /**
     * @dev Override ERC721's _update to prevent any transfer.
     *      Minting (from == address(0)) is always allowed.
     */
    function _update(
        address to,
        uint256 tokenId,
        address auth
    ) internal override returns (address) {
        address from = _ownerOf(tokenId);
        require(
            from == address(0),
            "SevaCertificate: soulbound -- transfers are permanently disabled"
        );
        return super._update(to, tokenId, auth);
    }

    // --- Mint ----------------------------------------------------------------
    /**
     * @param donor      Recipient of the certificate (the donor's wallet)
     * @param causeName  Name of the cause donated to
     * @param amountUSD  Amount in cents (e.g. 500 = $5.00)
     */
    function mint(
        address donor,
        string  calldata causeName,
        uint256 amountUSD,
        string  calldata /* blessing */
    ) external returns (uint256) {
        _tokenIdCounter++;
        uint256 tokenId = _tokenIdCounter;

        uint8 blessingIdx = uint8(
            uint256(keccak256(abi.encodePacked(donor, tokenId, block.timestamp))) % 10
        );

        certificates[tokenId] = Certificate({
            donor:         donor,
            causeName:     causeName,
            amountUSD:     amountUSD,
            timestamp:     block.timestamp,
            blessingIndex: blessingIdx
        });

        totalDonationsByCause[causeName] += amountUSD;

        _safeMint(donor, tokenId);
        emit DonationMade(donor, causeName, amountUSD, tokenId);
        return tokenId;
    }

    // --- TokenURI: on-chain SVG ----------------------------------------------
    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        _requireOwned(tokenId);
        Certificate memory cert = certificates[tokenId];
        string memory svg  = _buildSVG(cert, tokenId);
        string memory json = Base64.encode(
            bytes(
                string.concat(
                    '{"name":"Seva Certificate #', tokenId.toString(), '",',
                    '"description":"On-chain donation receipt from SevaPay - ', cert.causeName, '",',
                    '"image":"data:image/svg+xml;base64,', Base64.encode(bytes(svg)), '",',
                    '"attributes":[',
                        '{"trait_type":"Cause","value":"',           cert.causeName,                    '"},',
                        '{"trait_type":"Amount USD cents","value":', cert.amountUSD.toString(),          '},',
                        '{"trait_type":"Donor","value":"',           _truncateAddr(cert.donor),          '"},',
                        '{"trait_type":"Blessing","value":"',        _blessings[cert.blessingIndex],     '"}',
                    ']}'
                )
            )
        );
        return string.concat("data:application/json;base64,", json);
    }

    // --- Internal SVG builder ------------------------------------------------
    function _buildSVG(
        Certificate memory cert,
        uint256 tokenId
    ) internal view returns (string memory) {
        string memory amountStr = _formatUSD(cert.amountUSD);
        string memory dateStr   = _formatDate(cert.timestamp);
        string memory addrStr   = _truncateAddr(cert.donor);
        string memory blessing  = _blessings[cert.blessingIndex];

        return string.concat(
            '<svg xmlns="http://www.w3.org/2000/svg" width="500" height="700" viewBox="0 0 500 700">',
            '<defs>',
                '<linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">',
                    '<stop offset="0%"   style="stop-color:#FF6B00;stop-opacity:1"/>',
                    '<stop offset="50%"  style="stop-color:#FF9500;stop-opacity:1"/>',
                    '<stop offset="100%" style="stop-color:#FFD700;stop-opacity:1"/>',
                '</linearGradient>',
                '<linearGradient id="bdr" x1="0%" y1="0%" x2="100%" y2="100%">',
                    '<stop offset="0%"   style="stop-color:#8B0000"/>',
                    '<stop offset="100%" style="stop-color:#FFD700"/>',
                '</linearGradient>',
            '</defs>',
            // Background
            '<rect width="500" height="700" fill="url(#bg)" rx="20"/>',
            // Outer decorative double-border
            '<rect x="10" y="10" width="480" height="680" fill="none" stroke="url(#bdr)" stroke-width="3" rx="16"/>',
            '<rect x="18" y="18" width="464" height="664" fill="none" stroke="#FFD700" stroke-width="1" rx="12" stroke-dasharray="8,4"/>',
            // Corner lotus decorations
            '<text x="45"  y="55"  font-size="22" opacity="0.4">&#x1F33C;</text>',
            '<text x="430" y="55"  font-size="22" opacity="0.4">&#x1F33C;</text>',
            '<text x="45"  y="668" font-size="22" opacity="0.4">&#x1F33C;</text>',
            '<text x="430" y="668" font-size="22" opacity="0.4">&#x1F33C;</text>',
            // Prayer hands
            '<text x="250" y="92" font-size="48" text-anchor="middle">&#x1F64F;</text>',
            // Title
            '<text x="250" y="138" font-family="Georgia,serif" font-size="22" font-weight="bold" fill="#8B0000" text-anchor="middle" letter-spacing="3">SEVA CERTIFICATE</text>',
            // Decorative dividers
            '<line x1="60" y1="150" x2="440" y2="150" stroke="#8B0000" stroke-width="1.5"/>',
            '<line x1="80" y1="154" x2="420" y2="154" stroke="#FFD700" stroke-width="0.8"/>',
            // Token ID
            '<text x="250" y="178" font-family="Arial,sans-serif" font-size="11" fill="#5A2800" text-anchor="middle" opacity="0.8">Certificate #',
            tokenId.toString(),
            '</text>',
            // Donor
            '<text x="250" y="213" font-family="Arial,sans-serif" font-size="13" fill="#3D1A00" text-anchor="middle">This certifies that</text>',
            '<rect x="80" y="222" width="340" height="28" fill="#8B0000" rx="6" opacity="0.10"/>',
            '<text x="250" y="240" font-family="Courier,monospace" font-size="13" fill="#1A0800" text-anchor="middle" font-weight="bold">',
            addrStr,
            '</text>',
            '<text x="250" y="272" font-family="Arial,sans-serif" font-size="13" fill="#3D1A00" text-anchor="middle">has made a sacred donation of</text>',
            // Amount
            '<text x="250" y="325" font-family="Georgia,serif" font-size="44" font-weight="bold" fill="#8B0000" text-anchor="middle">',
            amountStr,
            '</text>',
            // Cause box
            '<rect x="55" y="342" width="390" height="66" fill="#8B0000" rx="8" opacity="0.12"/>',
            '<text x="250" y="365" font-family="Arial,sans-serif" font-size="11" fill="#5A2800" text-anchor="middle" letter-spacing="2">TO THE CAUSE OF</text>',
            '<text x="250" y="395" font-family="Georgia,serif" font-size="14" font-weight="bold" fill="#8B0000" text-anchor="middle">',
            cert.causeName,
            '</text>',
            // Date
            '<text x="250" y="432" font-family="Arial,sans-serif" font-size="12" fill="#3D1A00" text-anchor="middle">Donated on: ', dateStr, '</text>',
            // Divider
            '<line x1="80" y1="448" x2="420" y2="448" stroke="#FFD700" stroke-width="1"/>',
            // Blessing (two lines)
            _buildBlessingLines(blessing),
            // Seal
            '<circle cx="250" cy="575" r="55" fill="#8B0000" opacity="0.10"/>',
            '<circle cx="250" cy="575" r="48" fill="none" stroke="#FFD700" stroke-width="1.5"/>',
            '<text x="250" y="563" font-family="Arial,sans-serif" font-size="9" fill="#8B0000" text-anchor="middle" font-weight="bold">VERIFIED ON</text>',
            '<text x="250" y="577" font-family="Arial,sans-serif" font-size="9" fill="#8B0000" text-anchor="middle" font-weight="bold">BASE SEPOLIA</text>',
            '<text x="250" y="591" font-family="Arial,sans-serif" font-size="9" fill="#8B0000" text-anchor="middle" font-weight="bold">BLOCKCHAIN</text>',
            // Footer
            '<text x="250" y="648" font-family="Arial,sans-serif" font-size="10" fill="#5A2800" text-anchor="middle" opacity="0.85">Recorded on Base Sepolia Blockchain &#x2022; SevaPay</text>',
            '<text x="250" y="663" font-family="Arial,sans-serif" font-size="9"  fill="#5A2800" text-anchor="middle" opacity="0.65">&#x1F1EE;&#x1F1F3; sevapay.xyz</text>',
            '</svg>'
        );
    }

    /**
     * @dev Split blessing text across two SVG <text> lines to avoid overflow.
     */
    function _buildBlessingLines(string memory blessing) internal pure returns (string memory) {
        bytes memory b   = bytes(blessing);
        uint256 len      = b.length;
        uint256 mid      = len / 2;
        uint256 split    = mid;

        for (uint256 i = mid; i > 0; i--) {
            if (b[i] == 0x20) { split = i; break; }
        }

        bytes memory part1 = new bytes(split);
        for (uint256 i = 0; i < split; i++) part1[i] = b[i];

        bytes memory part2 = new bytes(len - split - 1);
        for (uint256 i = 0; i < len - split - 1; i++) part2[i] = b[split + 1 + i];

        return string.concat(
            '<text x="250" y="472" font-family="Georgia,serif" font-size="11" fill="#5A2800" text-anchor="middle" font-style="italic">',
            string(part1),
            '</text>',
            '<text x="250" y="488" font-family="Georgia,serif" font-size="11" fill="#5A2800" text-anchor="middle" font-style="italic">',
            string(part2),
            '</text>'
        );
    }

    // --- Helpers -------------------------------------------------------------
    function _formatUSD(uint256 cents) internal pure returns (string memory) {
        uint256 dollars   = cents / 100;
        uint256 remainder = cents % 100;
        if (remainder == 0) {
            return string.concat("$", dollars.toString(), ".00");
        } else if (remainder < 10) {
            return string.concat("$", dollars.toString(), ".0", remainder.toString());
        } else {
            return string.concat("$", dollars.toString(), ".", remainder.toString());
        }
    }

    function _formatDate(uint256 timestamp) internal pure returns (string memory) {
        uint256 z   = timestamp / 86400 + 719468;
        uint256 era = z / 146097;
        uint256 doe = z - era * 146097;
        uint256 yoe = (doe - doe / 1460 + doe / 36524 - doe / 146096) / 365;
        uint256 y   = yoe + era * 400;
        uint256 doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
        uint256 mp  = (5 * doy + 2) / 153;
        uint256 d   = doy - (153 * mp + 2) / 5 + 1;
        uint256 m   = mp < 10 ? mp + 3 : mp - 9;
        if (m <= 2) y++;
        return string.concat(d.toString(), "/", m.toString(), "/", y.toString());
    }

    function _truncateAddr(address addr) internal pure returns (string memory) {
        bytes memory full   = bytes(Strings.toHexString(uint256(uint160(addr)), 20));
        bytes memory result = new bytes(13);
        for (uint i = 0; i < 6; i++) result[i] = full[i];
        result[6]  = '.';
        result[7]  = '.';
        result[8]  = '.';
        result[9]  = full[38];
        result[10] = full[39];
        result[11] = full[40];
        result[12] = full[41];
        return string(result);
    }

    // --- View helpers --------------------------------------------------------
    function totalSupply() public view override returns (uint256) {
        return _tokenIdCounter;
    }

    function getCertificate(uint256 tokenId) external view returns (Certificate memory) {
        _requireOwned(tokenId);
        return certificates[tokenId];
    }

    function getBlessing(uint8 index) external view returns (string memory) {
        require(index < 10, "Out of range");
        return _blessings[index];
    }
}
