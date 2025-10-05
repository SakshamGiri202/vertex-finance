"use client";

import { useAccount, useConnect } from "wagmi";
import { Button } from "~/components/ui/Button";

interface Position {
  type: "lending" | "borrowing";
  token: string;
  amount: string;
  apy: number;
  collateralToken?: string;
  collateralAmount?: string;
  healthFactor?: number;
  earned?: string;
}

interface Opportunity {
  type: "lending" | "borrowing" | "marketplace";
  token: string;
  apy: number;
  description: string;
  estimatedReturns?: string;
}

const mockPositions: Position[] = [
  {
    type: "lending",
    token: "ETH",
    amount: "5.5",
    apy: 5.2,
    earned: "0.12",
  },
  {
    type: "lending",
    token: "USDC",
    amount: "10000",
    apy: 8.4,
    earned: "345.67",
  },
  {
    type: "borrowing",
    token: "ETH",
    amount: "2.5",
    apy: 8.5,
    collateralToken: "WBTC",
    collateralAmount: "0.25",
    healthFactor: 1.8,
  },
];

const mockOpportunities: Opportunity[] = [
  {
    type: "lending",
    token: "USDC",
    apy: 9.2,
    description: "High-yield stablecoin lending pool with growing TVL",
    estimatedReturns: "+2.3% vs current position",
  },
  {
    type: "borrowing",
    token: "ETH",
    apy: 7.5,
    description: "Low interest rate borrowing pool with multi-collateral support",
  },
  {
    type: "marketplace",
    token: "WBTC",
    apy: 6.8,
    description: "Discounted loan available for purchase",
    estimatedReturns: "5% below market rate",
  },
];

export default function Dashboard() {
  const { address, isConnected } = useAccount();
  const { connect, connectors } = useConnect();

  const calculateTotalValue = () => {
    // This is a mock calculation. In reality, this would use oracle prices
    return "$25,467.89";
  };

  const getHealthStatus = (healthFactor?: number) => {
    if (!healthFactor) return null;
    if (healthFactor > 1.5) return "text-green-600";
    if (healthFactor > 1.2) return "text-yellow-600";
    return "text-red-600";
  };

  return (
    <div className="p-4 space-y-6">
      {!isConnected ? (
        <div className="text-center py-10">
          <h2 className="text-2xl font-bold mb-4">Welcome to Vertex Finance</h2>
          <p className="text-gray-600 mb-6">
            Connect your wallet to view your dashboard
          </p>
          <Button
            onClick={() => connect({ connector: connectors[0] })}
            className="mx-auto"
          >
            Connect Wallet
          </Button>
        </div>
      ) : (
        <>
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Your Dashboard</h2>
            <div className="text-right">
              <p className="text-sm text-gray-600">Total Value</p>
              <p className="text-xl font-bold">{calculateTotalValue()}</p>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-semibold mb-4">Your Positions</h3>
              <div className="grid gap-4">
                {mockPositions.map((position, index) => (
                  <div
                    key={index}
                    className="p-4 border rounded-lg"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-medium flex items-center gap-2">
                          {position.type === "lending" ? "Lending" : "Borrowing"}
                          <span className="text-lg font-semibold">
                            {position.amount} {position.token}
                          </span>
                        </h4>
                        <p className="text-sm text-gray-600">
                          APY: {position.apy}%
                        </p>
                        {position.earned && (
                          <p className="text-sm text-green-600">
                            Earned: {position.earned} {position.token}
                          </p>
                        )}
                      </div>
                      {position.type === "borrowing" && (
                        <div className="text-right">
                          <p className="text-sm font-medium">
                            Collateral: {position.collateralAmount} {position.collateralToken}
                          </p>
                          <p className={`text-sm ${getHealthStatus(position.healthFactor)}`}>
                            Health: {position.healthFactor}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-4">Opportunities</h3>
              <div className="grid gap-4">
                {mockOpportunities.map((opportunity, index) => (
                  <div
                    key={index}
                    className="p-4 border rounded-lg hover:border-blue-500 transition-colors cursor-pointer"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-medium flex items-center gap-2">
                          {opportunity.type.charAt(0).toUpperCase() + opportunity.type.slice(1)}{" "}
                          <span className="text-blue-600">{opportunity.token}</span>
                        </h4>
                        <p className="text-sm text-gray-600 mt-1">
                          {opportunity.description}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-semibold text-green-600">
                          {opportunity.apy}% APY
                        </p>
                        {opportunity.estimatedReturns && (
                          <p className="text-sm text-blue-600">
                            {opportunity.estimatedReturns}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}