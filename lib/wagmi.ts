import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { defineChain } from 'viem';
import { http } from 'wagmi';

export const monadTestnet = defineChain({
  id: 10143,
  name: 'Monad Testnet',
  nativeCurrency: {
    decimals: 18,
    name: 'Monad',
    symbol: 'MON',
  },
  rpcUrls: {
    default: {
      http: ['https://monad-testnet.core.chainstack.com/e36d86b85ca7502f1518b710c9ffd23d'],
    },
    public: {
      http: ['https://monad-testnet.core.chainstack.com/e36d86b85ca7502f1518b710c9ffd23d'],
    },
  },
  blockExplorers: {
    default: { name: 'Explorer', url: 'https://testnet-explorer.monad.xyz' },
  },
  testnet: true,
});

// Custom transport with retry and batch configuration
const monadTransport = http('https://monad-testnet.core.chainstack.com/e36d86b85ca7502f1518b710c9ffd23d', {
  batch: {
    batchSize: 10,
    wait: 50, // 50ms batch window
  },
  retryCount: 5,
  retryDelay: 500, // 500ms base delay
  timeout: 30_000, // 30 second timeout
});

export const config = getDefaultConfig({
  appName: 'Spam Racer 3000',
  projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || 'YOUR_PROJECT_ID',
  chains: [monadTestnet],
  transports: {
    [monadTestnet.id]: monadTransport,
  },
  ssr: true,
});
