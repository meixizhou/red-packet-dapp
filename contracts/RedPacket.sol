// SPDX-License-Identifier: MIT
pragma solidity ^0.8.21;

/// @title Red Packet - simple smart contract red envelope system
/// @notice Owner can deposit ETH, set a participant cap, and anyone can claim once until cap is reached.
contract RedPacket {
    address public owner;
    uint256 public totalAmount;        // total ever deposited
    uint256 public distributedAmount;  // total already sent to claimers
    uint256 public remainingAmount;    // current remaining balance for claims
    uint256 public participantCap;     // max number of claimers
    uint256 public claimedCount;       // current number of claimers

    mapping(address => bool) public claimed;

    event Deposit(address indexed from, uint256 amount, uint256 remaining);
    event Claimed(address indexed to, uint256 amount, uint256 remaining);
    event Withdrawn(address indexed to, uint256 amount);

    error NotOwner();
    error AlreadyClaimed();
    error CapReached();
    error NothingToClaim();
    error NothingToWithdraw();

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    constructor(uint256 _cap) payable {
        owner = msg.sender;
        participantCap = _cap;
        if (msg.value > 0) {
            totalAmount += msg.value;
            remainingAmount += msg.value;
            emit Deposit(msg.sender, msg.value, remainingAmount);
        }
    }

    /// @notice Owner can recharge more ETH for the red packet pool.
    function recharge() external payable onlyOwner {
        require(msg.value > 0, "No ETH");
        totalAmount += msg.value;
        remainingAmount += msg.value;
        emit Deposit(msg.sender, msg.value, remainingAmount);
    }

    /// @notice Claim a share. The share is equal-split on remaining quota.
    /// For fairness, amount = remaining / (cap - claimedCount).
    function claim() external {
        if (claimed[msg.sender]) revert AlreadyClaimed();
        if (claimedCount >= participantCap) revert CapReached();
        if (remainingAmount == 0) revert NothingToClaim();

        uint256 quotaLeft = participantCap - claimedCount;
        uint256 amount = remainingAmount / quotaLeft;
        if (amount == 0) {
            // when remaining < quotaLeft, give leftovers to the last claimant(s)
            amount = remainingAmount;
        }

        claimed[msg.sender] = true;
        claimedCount += 1;
        remainingAmount -= amount;
        distributedAmount += amount;

        (bool ok, ) = msg.sender.call{value: amount}("");
        require(ok, "Transfer failed");

        emit Claimed(msg.sender, amount, remainingAmount);
    }

    /// @notice Owner can withdraw leftovers anytime.
    function withdrawLeftovers(address payable to) external onlyOwner {
        uint256 bal = remainingAmount;
        if (bal == 0) revert NothingToWithdraw();
        remainingAmount = 0;
        (bool ok, ) = to.call{value: bal}("");
        require(ok, "Withdraw failed");
        emit Withdrawn(to, bal);
    }

    /// @notice View helper for the UI.
    function viewInfo() external view returns (
        address _owner,
        uint256 _totalAmount,
        uint256 _distributedAmount,
        uint256 _remainingAmount,
        uint256 _participantCap,
        uint256 _claimedCount
    ) {
        return (owner, totalAmount, distributedAmount, remainingAmount, participantCap, claimedCount);
    }
}