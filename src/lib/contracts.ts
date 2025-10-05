import { getContract } from "viem";
import { useContractWrite, useContractRead } from "wagmi";

// Contract ABIs
const LENDING_POOL_ABI = [
  {
    name: "deposit",
    type: "function",
    stateMutability: "payable",
    inputs: [
      {
        name: "token",
        type: "address",
      },
      {
        name: "amount",
        type: "uint256",
      },
    ],
    outputs: [],
  },
  {
    name: "withdraw",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      {
        name: "token",
        type: "address",
      },
      {
        name: "amount",
        type: "uint256",
      },
    ],
    outputs: [],
  },
  {
    name: "borrow",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      {
        name: "token",
        type: "address",
      },
      {
        name: "amount",
        type: "uint256",
      },
      {
        name: "collateralToken",
        type: "address",
      },
      {
        name: "collateralAmount",
        type: "uint256",
      },
    ],
    outputs: [],
  },
  {
    name: "repay",
    type: "function",
    stateMutability: "payable",
    inputs: [
      {
        name: "token",
        type: "address",
      },
      {
        name: "amount",
        type: "uint256",
      },
    ],
    outputs: [],
  },
  {
    name: "getUserDeposits",
    type: "function",
    stateMutability: "view",
    inputs: [
      {
        name: "user",
        type: "address",
      },
      {
        name: "token",
        type: "address",
      },
    ],
    outputs: [
      {
        name: "",
        type: "uint256",
      },
    ],
  },
  {
    name: "getUserBorrows",
    type: "function",
    stateMutability: "view",
    inputs: [
      {
        name: "user",
        type: "address",
      },
      {
        name: "token",
        type: "address",
      },
    ],
    outputs: [
      {
        name: "borrowed",
        type: "uint256",
      },
      {
        name: "collateralToken",
        type: "address",
      },
      {
        name: "collateralAmount",
        type: "uint256",
      },
    ],
  },
] as const;

const LOAN_MARKETPLACE_ABI = [
  {
    name: "listLoan",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      {
        name: "loanId",
        type: "uint256",
      },
      {
        name: "price",
        type: "uint256",
      },
    ],
    outputs: [],
  },
  {
    name: "buyLoan",
    type: "function",
    stateMutability: "payable",
    inputs: [
      {
        name: "loanId",
        type: "uint256",
      },
    ],
    outputs: [],
  },
  {
    name: "getListedLoans",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [
      {
        name: "",
        type: "tuple[]",
        components: [
          {
            name: "id",
            type: "uint256",
          },
          {
            name: "token",
            type: "address",
          },
          {
            name: "amount",
            type: "uint256",
          },
          {
            name: "price",
            type: "uint256",
          },
          {
            name: "seller",
            type: "address",
          },
        ],
      },
    ],
  },
] as const;

// Contract addresses (these would be replaced with actual deployed addresses)
export const CONTRACTS = {
  LENDING_POOL: "0x..." as `0x${string}`,
  LOAN_MARKETPLACE: "0x..." as `0x${string}`,
  TOKENS: {
    ETH: "0x..." as `0x${string}`,
    WBTC: "0x..." as `0x${string}`,
    USDC: "0x..." as `0x${string}`,
    WETH: "0x..." as `0x${string}`,
  },
} as const;

// Hooks for contract interactions
export function useDeposit() {
  return useContractWrite({
    address: CONTRACTS.LENDING_POOL,
    abi: LENDING_POOL_ABI,
    functionName: "deposit",
  });
}

export function useWithdraw() {
  return useContractWrite({
    address: CONTRACTS.LENDING_POOL,
    abi: LENDING_POOL_ABI,
    functionName: "withdraw",
  });
}

export function useBorrow() {
  return useContractWrite({
    address: CONTRACTS.LENDING_POOL,
    abi: LENDING_POOL_ABI,
    functionName: "borrow",
  });
}

export function useRepay() {
  return useContractWrite({
    address: CONTRACTS.LENDING_POOL,
    abi: LENDING_POOL_ABI,
    functionName: "repay",
  });
}

export function useListLoan() {
  return useContractWrite({
    address: CONTRACTS.LOAN_MARKETPLACE,
    abi: LOAN_MARKETPLACE_ABI,
    functionName: "listLoan",
  });
}

export function useBuyLoan() {
  return useContractWrite({
    address: CONTRACTS.LOAN_MARKETPLACE,
    abi: LOAN_MARKETPLACE_ABI,
    functionName: "buyLoan",
  });
}

export function useUserDeposits(userAddress: string, tokenAddress: string) {
  return useContractRead({
    address: CONTRACTS.LENDING_POOL,
    abi: LENDING_POOL_ABI,
    functionName: "getUserDeposits",
    args: [userAddress as `0x${string}`, tokenAddress as `0x${string}`],
  });
}

export function useUserBorrows(userAddress: string, tokenAddress: string) {
  return useContractRead({
    address: CONTRACTS.LENDING_POOL,
    abi: LENDING_POOL_ABI,
    functionName: "getUserBorrows",
    args: [userAddress as `0x${string}`, tokenAddress as `0x${string}`],
  });
}

export function useListedLoans() {
  return useContractRead({
    address: CONTRACTS.LOAN_MARKETPLACE,
    abi: LOAN_MARKETPLACE_ABI,
    functionName: "getListedLoans",
  });
}

// Utility functions
export async function approveToken(tokenAddress: string, spenderAddress: string, amount: bigint) {
  // Implementation would go here
  // This would handle ERC20 token approvals for the lending pool or marketplace
}

export function formatTokenAmount(amount: bigint, decimals: number = 18): string {
  return (Number(amount) / 10 ** decimals).toFixed(decimals);
}

export function parseTokenAmount(amount: string, decimals: number = 18): bigint {
  return BigInt(Math.floor(Number(amount) * 10 ** decimals));
}