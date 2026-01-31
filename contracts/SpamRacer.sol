// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * SpamRacer V2 - Elimination Mode
 * Features:
 * - 3 horses compete in elimination mode
 * - Every 30 seconds, last place horse is eliminated
 * - Last horse standing wins
 * - Winners (players who bet on winning horse) claim their share via pull-based pattern
 */
contract SpamRacer {
    uint256 public constant ENTRY_FEE = 5 ether; // 5 MON
    uint256 public gameId;
    address public owner;

    struct Game {
        uint256 totalPot;
        uint256[3] horseBets; // Bet counts for each horse [0, 1, 2]
        bool isActive;
        bool isFinished;
        uint256 winnerIndex; // Index of winning horse (0, 1, or 2)
        bool[3] eliminated; // Elimination status for each horse
        uint256 totalBettors; // Total number of bettors
        uint256 winningBettors; // Number of bettors who bet on winner
    }

    mapping(uint256 => Game) public games;
    mapping(uint256 => mapping(address => uint256)) public playerBets; // gameId => player => horseIndex+1 (0 = no bet)
    mapping(uint256 => mapping(address => bool)) public hasClaimed; // gameId => player => claimed

    event RaceEntered(uint256 indexed gameId, address indexed player, uint256 indexed horseIndex);
    event HorseEliminated(uint256 indexed gameId, uint256 indexed horseIndex, uint256 timestamp);
    event GameEnded(uint256 indexed gameId, uint256 indexed winnerIndex, uint256 totalPot);
    event PrizeClaimed(uint256 indexed gameId, address indexed player, uint256 amount);
    event GameStarted(uint256 indexed gameId);

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    constructor() {
        owner = msg.sender;
        games[0].isActive = true;
        emit GameStarted(0);
    }

    /**
     * Enter the race by betting on a horse
     * @param horseIndex Index of horse to bet on (0, 1, or 2)
     */
    function enterRace(uint256 horseIndex) external payable {
        require(horseIndex < 3, "Invalid horse index");
        require(msg.value == ENTRY_FEE, "Wrong entry fee");
        require(games[gameId].isActive, "Game not active");
        require(!games[gameId].isFinished, "Game already finished");
        require(playerBets[gameId][msg.sender] == 0, "Already bet in this game");

        // Record bet (store horseIndex + 1 to distinguish from no bet)
        playerBets[gameId][msg.sender] = horseIndex + 1;

        // Update game state
        games[gameId].horseBets[horseIndex]++;
        games[gameId].totalPot += msg.value;
        games[gameId].totalBettors++;

        emit RaceEntered(gameId, msg.sender, horseIndex);
    }

    /**
     * Eliminate a horse (owner only)
     * @param horseIndex Index of horse to eliminate (0, 1, or 2)
     */
    function eliminateHorse(uint256 horseIndex) external onlyOwner {
        require(horseIndex < 3, "Invalid horse index");
        require(games[gameId].isActive, "Game not active");
        require(!games[gameId].isFinished, "Game already finished");
        require(!games[gameId].eliminated[horseIndex], "Horse already eliminated");

        games[gameId].eliminated[horseIndex] = true;

        emit HorseEliminated(gameId, horseIndex, block.timestamp);

        // Check if only one horse remains (winner)
        uint256 remainingHorses = 0;
        uint256 lastHorseIndex = 0;

        for (uint256 i = 0; i < 3; i++) {
            if (!games[gameId].eliminated[i]) {
                remainingHorses++;
                lastHorseIndex = i;
            }
        }

        // If only one horse left, end the game automatically
        if (remainingHorses == 1) {
            _endGame(lastHorseIndex);
        }
    }

    /**
     * End the game with a winner (owner only)
     * @param winnerIndex Index of winning horse (0, 1, or 2)
     */
    function endGameWithWinner(uint256 winnerIndex) external onlyOwner {
        require(winnerIndex < 3, "Invalid winner index");
        require(games[gameId].isActive, "Game not active");
        require(!games[gameId].isFinished, "Game already finished");
        require(!games[gameId].eliminated[winnerIndex], "Winner horse is eliminated");

        _endGame(winnerIndex);
    }

    /**
     * Internal function to end the game
     */
    function _endGame(uint256 winnerIndex) private {
        games[gameId].isActive = false;
        games[gameId].isFinished = true;
        games[gameId].winnerIndex = winnerIndex;
        games[gameId].winningBettors = games[gameId].horseBets[winnerIndex];

        emit GameEnded(gameId, winnerIndex, games[gameId].totalPot);
    }

    /**
     * Claim prize (pull-based pattern for security)
     * Players who bet on the winning horse can claim their share
     */
    function claimPrize() external {
        require(games[gameId].isFinished, "Game not finished");
        require(!hasClaimed[gameId][msg.sender], "Already claimed");

        uint256 playerBet = playerBets[gameId][msg.sender];
        require(playerBet > 0, "No bet placed");

        uint256 playerHorseIndex = playerBet - 1;
        require(playerHorseIndex == games[gameId].winnerIndex, "Bet on losing horse");

        // Calculate prize share
        uint256 totalPot = games[gameId].totalPot;
        uint256 winningBettors = games[gameId].winningBettors;

        require(winningBettors > 0, "No winning bettors");

        uint256 prizeShare = totalPot / winningBettors;

        // Mark as claimed
        hasClaimed[gameId][msg.sender] = true;

        // Transfer prize
        (bool success, ) = payable(msg.sender).call{value: prizeShare}("");
        require(success, "Transfer failed");

        emit PrizeClaimed(gameId, msg.sender, prizeShare);
    }

    /**
     * Start a new game (owner only)
     */
    function startNewGame() external onlyOwner {
        require(!games[gameId].isActive, "Current game still active");

        gameId++;
        games[gameId].isActive = true;

        emit GameStarted(gameId);
    }

    /**
     * Get current game info
     */
    function getCurrentGameInfo() external view returns (
        uint256 currentGameId,
        uint256 totalPot,
        bool isActive,
        bool isFinished,
        uint256[3] memory horseBetCounts,
        bool[3] memory horseEliminated,
        uint256 winnerIndex
    ) {
        Game memory game = games[gameId];
        return (
            gameId,
            game.totalPot,
            game.isActive,
            game.isFinished,
            game.horseBets,
            game.eliminated,
            game.winnerIndex
        );
    }

    /**
     * Get player bet for current game
     */
    function getPlayerBet(address player) external view returns (uint256) {
        uint256 bet = playerBets[gameId][player];
        return bet > 0 ? bet - 1 : type(uint256).max; // Return max uint if no bet
    }

    /**
     * Check if player has bet in current game
     */
    function hasPlayerBet(address player) external view returns (bool) {
        return playerBets[gameId][player] > 0;
    }

    /**
     * Check if player has claimed prize for current game
     */
    function hasPlayerClaimed(address player) external view returns (bool) {
        return hasClaimed[gameId][player];
    }

    /**
     * Calculate potential prize for a player
     */
    function getPotentialPrize(address player) external view returns (uint256) {
        if (!games[gameId].isFinished) return 0;
        if (hasClaimed[gameId][player]) return 0;

        uint256 playerBet = playerBets[gameId][player];
        if (playerBet == 0) return 0;

        uint256 playerHorseIndex = playerBet - 1;
        if (playerHorseIndex != games[gameId].winnerIndex) return 0;

        uint256 totalPot = games[gameId].totalPot;
        uint256 winningBettors = games[gameId].winningBettors;

        if (winningBettors == 0) return 0;

        return totalPot / winningBettors;
    }

    /**
     * Emergency withdraw (owner only) - only for unclaimed funds after game is finished
     */
    function emergencyWithdraw() external onlyOwner {
        require(games[gameId].isFinished, "Current game not finished");

        uint256 balance = address(this).balance;
        require(balance > 0, "No balance");

        (bool success, ) = payable(owner).call{value: balance}("");
        require(success, "Transfer failed");
    }

    /**
     * Get contract balance
     */
    function getBalance() external view returns (uint256) {
        return address(this).balance;
    }

    /**
     * Transfer ownership (owner only)
     */
    function transferOwnership(address newOwner) external onlyOwner {
        require(newOwner != address(0), "Invalid address");
        owner = newOwner;
    }
}
