"use client";

import { useState } from "react";
import { useAccount, useConnect, useSendTransaction } from "wagmi";
import { Button } from "~/components/ui/Button";
import { parseEther } from "viem";

interface Pool {
  token: string;
  apy: number;
  totalLiquidity: string;
  userDeposited: string;
}

const mockPools: Pool[] = [
  { token: "ETH", apy: 5.2, totalLiquidity: "1,234.56", userDeposited: "0.0" },
  { token: "USDC", apy: 8.4, totalLiquidity: "2,456,789", userDeposited: "0.0" },
  { token: "WBTC", apy: 3.8, totalLiquidity: "89.12", userDeposited: "0.0" },
];

export default function LendingInterface() {
  const { address, isConnected } = useAccount();
  const { connect, connectors } = useConnect();
  const [selectedPool, setSelectedPool] = useState<Pool | null>(null);
  const [amount, setAmount] = useState("");
  
  const { sendTransaction, isPending } = useSendTransaction();

  const handleLend = async () => {
    if (!selectedPool || !amount || !isConnected) return;
    
    // TODO: Replace with actual contract address and function call
    sendTransaction({
      to: "0x...", // Contract address
      value: parseEther(amount),
      // data: contract.encodeFunctionData("deposit", [])
    });
  };

  return (
    <div className="p-4 space-y-6">
      <h2 className="text-2xl font-bold">Lending Pools</h2>
      
      <div className="grid gap-4">
        {mockPools.map((pool) => (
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
                <p className="text-green-600">{pool.apy}% APY</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">Total Liquidity</p>
                <p className="font-medium">{pool.totalLiquidity} {pool.token}</p>
              </div>
            </div>
            
            {selectedPool?.token === pool.token && (
              <div className="mt-4 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Amount to Lend
                  </label>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    placeholder={`Enter ${pool.token} amount`}
                  />
                </div>
                
                {!isConnected ? (
                  <Button
                    onClick={() => connect({ connector: connectors[0] })}
                    className="w-full"
                  >
                    Connect Wallet to Lend
                  </Button>
                ) : (
                  <Button
                    onClick={handleLend}
                    disabled={!amount || isPending}
                    isLoading={isPending}
                    className="w-full"
                  >
                    Lend {pool.token}
                  </Button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {isConnected && (
        <div className="mt-8">
          <h3 className="text-xl font-semibold mb-4">Your Lending Positions</h3>
          <div className="space-y-2">
            {mockPools
              .filter((pool) => Number(pool.userDeposited) > 0)
              .map((pool) => (
                <div key={pool.token} className="p-4 border rounded-lg">
                  <div className="flex justify-between">
                    <div>
                      <p className="font-medium">{pool.token}</p>
                      <p className="text-sm text-gray-600">
                        Deposited: {pool.userDeposited}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-green-600">{pool.apy}% APY</p>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}