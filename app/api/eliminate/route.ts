import { NextRequest, NextResponse } from 'next/server';
import { createWalletClient, createPublicClient, http } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { SPAM_RACER_ABI } from '@/lib/contractABI';

// Monad testnet configuration
const monadTestnet = {
  id: 10143,
  name: 'Monad Testnet',
  network: 'monad-testnet',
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
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { horseIndex } = body;

    // Validate input
    if (typeof horseIndex !== 'number' || horseIndex < 0 || horseIndex > 2) {
      return NextResponse.json(
        { error: 'Invalid horse index' },
        { status: 400 }
      );
    }

    // Get environment variables
    const privateKey = process.env.OWNER_PRIVATE_KEY;
    const contractAddress = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS;

    if (!privateKey) {
      return NextResponse.json(
        { error: 'Owner private key not configured' },
        { status: 500 }
      );
    }

    if (!contractAddress) {
      return NextResponse.json(
        { error: 'Contract address not configured' },
        { status: 500 }
      );
    }

    // Create account from private key
    const account = privateKeyToAccount(privateKey as `0x${string}`);

    // Create wallet client
    const walletClient = createWalletClient({
      account,
      chain: monadTestnet,
      transport: http(),
    });

    // Create public client for reading
    const publicClient = createPublicClient({
      chain: monadTestnet,
      transport: http(),
    });

    // Call eliminateHorse function
    const hash = await walletClient.writeContract({
      address: contractAddress as `0x${string}`,
      abi: SPAM_RACER_ABI,
      functionName: 'eliminateHorse',
      args: [BigInt(horseIndex)],
    });

    // Wait for transaction receipt
    const receipt = await publicClient.waitForTransactionReceipt({ hash });

    return NextResponse.json({
      success: true,
      transactionHash: hash,
      horseIndex,
      blockNumber: receipt.blockNumber.toString(),
    });

  } catch (error: any) {
    console.error('Error eliminating horse:', error);

    return NextResponse.json({
      error: 'Failed to eliminate horse',
      details: error.message || String(error),
    }, { status: 500 });
  }
}
