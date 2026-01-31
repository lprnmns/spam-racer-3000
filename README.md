# 🏎️ Spam Racer 3000

A real-time Web3 racing game built on Monad Testnet where 3 AI-powered ASCII racers compete. Players bet 5 MON on a racer, then spam chat messages containing keywords matching their racer's "obsession" to boost speed!

## 🎮 Game Overview

- **Entry Fee**: 5 MON per race
- **3 AI Racers**: The Glutton 🍕, CryptoBro 💰, The Gamer 🎮
- **How to Win**:
  1. Connect wallet and bet 5 MON on your favorite racer
  2. Start the race
  3. Spam chat with keywords related to your racer's obsession
  4. AI analyzes your messages in real-time
  5. Speed boosts activate when keywords match!
  6. First racer to 1000m wins
  7. Prize pot distributed to winners

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ installed
- A Monad testnet wallet with MON tokens
- WalletConnect Project ID (get from https://cloud.walletconnect.com/)

### Installation

1. **Install Dependencies**
```bash
npm install
```

2. **Configure Environment Variables**

Edit `.env` file and add:
- `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID`: Get from WalletConnect Cloud
- `GROQ_API_KEY`: Already configured (or get your own from https://console.groq.com)
- `NEXT_PUBLIC_CONTRACT_ADDRESS`: Will be set after deployment

3. **Deploy Smart Contract**

```bash
npm run compile
npm run deploy
```

After deployment, copy the contract address and update `.env`:
```
NEXT_PUBLIC_CONTRACT_ADDRESS=0xYourContractAddress
```

4. **Start Development Server**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🎯 Racer Obsessions

### 🍕 The Glutton
**Obsession**: Food & Cooking
**Keywords**: pizza, burger, chocolate, recipe, cook, eat, delicious, tasty, hungry, food, meal, etc.

### 💰 CryptoBro
**Obsession**: Crypto & Finance
**Keywords**: moon, diamond hands, hodl, bull, bear, crypto, bitcoin, eth, gains, pump, lambo, wagmi, gm, etc.

### 🎮 The Gamer
**Obsession**: Gaming
**Keywords**: gg, respawn, loot, nerf, boss, game, play, level, quest, pvp, fps, rpg, noob, pro, clutch, etc.

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS
- **Web3**: Wagmi v2, Viem, RainbowKit
- **AI**: Groq API (Llama 3.1-8B Instant)
- **Smart Contract**: Solidity 0.8.20, Hardhat
- **Network**: Monad Testnet

## 📁 Project Structure

```
spam-racer-3000/
├── app/
│   ├── page.tsx              # Main game UI
│   ├── layout.tsx            # Root layout with Web3 providers
│   ├── providers.tsx         # Web3 provider configuration
│   ├── api/
│   │   └── process-message/  # AI message processing endpoint
│   └── globals.css           # Global styles
├── components/
│   ├── RaceTrack.tsx         # ASCII racers display
│   ├── ChatBox.tsx           # Message input + chat history
│   └── BettingPanel.tsx      # Racer selection + betting UI
├── contracts/
│   └── SpamRacer.sol         # Main betting contract
├── lib/
│   ├── wagmi.ts              # Wagmi configuration
│   ├── racers.ts             # Racer definitions & obsessions
│   └── gameEngine.ts         # Game logic (speed, distance, etc.)
└── scripts/
    └── deploy.ts             # Contract deployment script
```

## 🎮 How to Play

1. **Connect Wallet**: Click "Connect Wallet" and select MetaMask or your preferred wallet
2. **Place Bet**: Choose a racer and bet 5 MON (make sure you have enough balance)
3. **Start Race**: Click "START RACE" button
4. **Spam Chat**: Type messages related to your racer's obsession as fast as you can!
5. **Watch Speed Boosts**: Green messages mean speed boost activated! ⚡
6. **Win**: First racer to 1000m wins, prize distributed automatically

## 🔧 Development Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Compile smart contracts
npm run compile

# Deploy to Monad testnet
npm run deploy

# Lint code
npm run lint
```

## 🌐 Smart Contract Functions

### User Functions
- `enterRace(uint256 racerId)`: Place a 5 MON bet on a racer (racerId: 0-2)
- `getCurrentGameInfo()`: Get current game state (pot, bet counts, etc.)
- `hasUserBet(address user)`: Check if user has placed a bet
- `getUserBet(address user)`: Get which racer the user bet on

### Owner Functions (Admin Only)
- `endGame(uint256 winnerId)`: End the current game and declare winner
- `distributePrize(uint256 gameId)`: Distribute prize pot to winners
- `startNewGame()`: Start a new game after prize distribution

## 🤖 AI Message Processing

The game uses Groq's Llama 3.1-8B Instant model for real-time message analysis:

1. User sends a chat message
2. Message is sent to `/api/process-message` endpoint
3. AI analyzes if message matches racer's obsession
4. Returns: `{ speedBoost: boolean, reply: string, confidence: number }`
5. Speed boost applied if match detected (+30 km/h for 2 seconds)

**Fallback Mode**: If Groq API key is not configured, the system falls back to simple keyword matching.

## 🔒 Security Features

- Rate limiting: 1 message per second per user
- Smart contract validation: No double betting
- Input sanitization on all user inputs
- Secure API key handling (server-side only)

## 🎨 Customization

### Add New Racers

Edit `lib/racers.ts`:
```typescript
{
  id: 3,
  name: "Your Racer",
  emoji: "🚀",
  color: "racer4",
  obsession: "Your Theme",
  keywords: ["keyword1", "keyword2"],
  systemPrompt: "Your AI personality..."
}
```

### Adjust Game Speed

Edit `lib/gameEngine.ts`:
```typescript
export const GAME_CONFIG = {
  BASE_SPEED: 50,      // Change base speed
  BOOST_SPEED: 30,     // Change boost amount
  BOOST_DURATION: 2000, // Change boost duration
  FINISH_LINE: 1000,   // Change race distance
};
```

## 🐛 Troubleshooting

### "Contract not deployed"
- Make sure you ran `npm run deploy`
- Update `NEXT_PUBLIC_CONTRACT_ADDRESS` in `.env`

### "Insufficient funds"
- Get MON testnet tokens from Monad faucet
- Ensure you have at least 5 MON + gas fees

### "Rate limit exceeded"
- Wait 1 second between messages
- The game enforces 1 message/second to prevent spam

### AI not responding
- Check `GROQ_API_KEY` in `.env`
- System falls back to keyword matching if API fails

## 📝 License

MIT License - feel free to use and modify!

## 🎉 Credits

Built for the Monad Testnet Hackathon
- Smart Contracts: Solidity + Hardhat
- AI: Groq (Llama 3.1-8B)
- Web3: Wagmi + RainbowKit
- Frontend: Next.js 14 + Tailwind CSS

**Let's Race! 🏎️💨**
