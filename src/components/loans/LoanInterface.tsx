"use client";

import { useState } from "react";
import { useAccount, useConnect, useSendTransaction } from "wagmi";
import { Button } from "~/components/ui/Button";
import { parseEther } from "viem";

interface LoanPool {
  token: string;
  interestRate: number;
  maxLTV: number;
  availableLiquidity: string;
  collateralTokens: string[];
}

const mockLoanPools: LoanPool[] = [
  {
    token: "ETH",
    interestRate: 8.5,
    maxLTV: 75,
    availableLiquidity: "156.78",
    collateralTokens: ["WBTC", "USDC", "stETH"],
  },
  {
    token: "USDC",
    interestRate: 12.0,
    maxLTV: 80,
    availableLiquidity: "450,000",
    collateralTokens: ["ETH", "WBTC", "wstETH"],
  },
  {
    token: "WBTC",
    interestRate: 7.5,
    maxLTV: 70,
    availableLiquidity: "12.45",
    collateralTokens: ["ETH", "USDC", "stETH"],
  },
];

export default function LoanInterface() {
  const { address, isConnected } = useAccount();
  const { connect, connectors } = useConnect();
  const [selectedPool, setSelectedPool] = useState<LoanPool | null>(null);
  const [borrowAmount, setBorrowAmount] = useState("");
  const [collateralToken, setCollateralToken] = useState("");
  const [collateralAmount, setCollateralAmount] = useState("");
  
  const { sendTransaction, isPending } = useSendTransaction();

  const handleBorrow = async () => {
    if (!selectedPool || !borrowAmount || !collateralToken || !collateralAmount || !isConnected) return;
    
    // TODO: Replace with actual contract address and function call
    sendTransaction({
      to: "0x...", // Contract address
      value: parseEther(collateralAmount),
      // data: contract.encodeFunctionData("borrow", [borrowAmount, collateralToken])
    });
  };

  const calculateMaxBorrow = (collateralAmount: string, collateralToken: string, pool: LoanPool) => {
    // This is a mock calculation. In reality, this would use oracle prices and proper math
    return Number(collateralAmount) * (pool.maxLTV / 100);
  };

  return (
    <div className="p-4 space-y-6">
      <h2 className="text-2xl font-bold">Borrow</h2>
      
      <div className="grid gap-4">
        {mockLoanPools.map((pool) => (
          <div
            key={pool.token}
            className={`p-4 border rounded-lg cursor-pointer ${
              selectedPool?.token === pool.token ? "border-blue-500 bg-blue-50" : "border-gray-200"
            }`}
            onClick={() => setSelectedPool(pool)}
          >
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold">{pool.token}</h3>
                <p className="text-amber-600">{pool.interestRate}% APR</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">Available Liquidity</p>
                <p className="font-medium">{pool.availableLiquidity} {pool.token}</p>
              </div>
            </div>
            
            {selectedPool?.token === pool.token && (
              <div className="mt-4 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Collateral Token
                  </label>
                  <select
                    value={collateralToken}
                    onChange={(e) => setCollateralToken(e.target.value)}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  >
                    <option value="">Select collateral token</option>
                    {pool.collateralTokens.map((token) => (
                      <option key={token} value={token}>{token}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Collateral Amount
                  </label>
                  <input
                    type="number"
                    value={collateralAmount}
                    onChange={(e) => setCollateralAmount(e.target.value)}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    placeholder={`Enter ${collateralToken || 'collateral'} amount`}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Borrow Amount (Max: {collateralAmount && collateralToken ? 
                      calculateMaxBorrow(collateralAmount, collateralToken, pool) : 
                      '0'} {pool.token})
                  </label>
                  <input
                    type="number"
                    value={borrowAmount}
                    onChange={(e) => setBorrowAmount(e.target.value)}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    placeholder={`Enter ${pool.token} amount to borrow`}
                  />
                </div>
                
                {!isConnected ? (
                  <Button
                    onClick={() => connect({ connector: connectors[0] })}
                    className="w-full"
                  >
                    Connect Wallet to Borrow
                  </Button>
                ) : (
                  <Button
                    onClick={handleBorrow}
                    disabled={!borrowAmount || !collateralToken || !collateralAmount || isPending}
                    isLoading={isPending}
                    className="w-full"
                  >
                    Borrow {pool.token}
                  </Button>
                )}

                <div className="text-sm text-gray-600">
                  <p>Max LTV: {pool.maxLTV}%</p>
                  <p>Interest Rate: {pool.interestRate}% APR</p>
                  <p>Accepted Collateral: {pool.collateralTokens.join(", ")}</p>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}