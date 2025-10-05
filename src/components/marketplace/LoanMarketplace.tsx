"use client";

import { useState } from "react";
import dynamic from "next/dynamic";

const CryptoMarket = dynamic(() => import("./CryptoMarket"), {
  ssr: false,
});
import { useAccount, useConnect, useSendTransaction } from "wagmi";
import { Button } from "~/components/ui/Button";
import { parseEther } from "viem";

interface ListedLoan {
  id: string;
  token: string;
  amount: string;
  interestRate: number;
  remainingTerm: number; // in days
  collateralToken: string;
  collateralAmount: string;
  price: string;
  seller: string;
  healthFactor: number;
}

const mockListedLoans: ListedLoan[] = [
  {
    id: "loan-1",
    token: "ETH",
    amount: "10.5",
    interestRate: 8.5,
    remainingTerm: 90,
    collateralToken: "WBTC",
    collateralAmount: "0.75",
    price: "10.2",
    seller: "0x1234...5678",
    healthFactor: 1.8,
  },
  {
    id: "loan-2",
    token: "USDC",
    amount: "25000",
    interestRate: 12.0,
    remainingTerm: 60,
    collateralToken: "ETH",
    collateralAmount: "15.5",
    price: "24500",
    seller: "0x8765...4321",
    healthFactor: 1.5,
  },
  {
    id: "loan-3",
    token: "WBTC",
    amount: "1.5",
    interestRate: 7.5,
    remainingTerm: 120,
    collateralToken: "ETH",
    collateralAmount: "25.0",
    price: "1.45",
    seller: "0x9876...1234",
    healthFactor: 2.1,
  },
];

export default function LoanMarketplace() {
  const { address, isConnected } = useAccount();
  const { connect, connectors } = useConnect();
  const [selectedLoan, setSelectedLoan] = useState<ListedLoan | null>(null);
  const [listingPrice, setListingPrice] = useState("");
  const [showListLoanForm, setShowListLoanForm] = useState(false);
  
  const { sendTransaction, isPending } = useSendTransaction();

  const handleBuyLoan = async (loan: ListedLoan) => {
    if (!isConnected) return;
    
    // TODO: Replace with actual contract address and function call
    sendTransaction({
      to: "0x...", // Contract address
      value: parseEther(loan.price),
      // data: contract.encodeFunctionData("buyLoan", [loan.id])
    });
  };

  const handleListLoan = async () => {
    if (!listingPrice || !isConnected) return;
    
    // TODO: Replace with actual contract address and function call
    sendTransaction({
      to: "0x...", // Contract address
      // data: contract.encodeFunctionData("listLoan", [selectedLoan?.id, listingPrice])
    });
  };

  return (
    <div className="p-4 space-y-8">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Loan Marketplace</h2>
        <Button
          onClick={() => setShowListLoanForm(!showListLoanForm)}
          className="bg-green-600 hover:bg-green-700"
        >
          {showListLoanForm ? "View Marketplace" : "List Your Loan"}
        </Button>
      </div>

      {showListLoanForm ? (
        <div className="space-y-4 p-4 border rounded-lg">
          <h3 className="text-xl font-semibold">List Your Loan</h3>
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Listing Price
            </label>
            <input
              type="number"
              value={listingPrice}
              onChange={(e) => setListingPrice(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              placeholder="Enter listing price"
            />
          </div>

          {!isConnected ? (
            <Button
              onClick={() => connect({ connector: connectors[0] })}
              className="w-full"
            >
              Connect Wallet to List Loan
            </Button>
          ) : (
            <Button
              onClick={handleListLoan}
              disabled={!listingPrice || isPending}
              isLoading={isPending}
              className="w-full"
            >
              List Loan
            </Button>
          )}
        </div>
      ) : (
        <div className="grid gap-4">
          {mockListedLoans.map((loan) => (
            <div
              key={loan.id}
              className="p-4 border rounded-lg hover:border-blue-500 transition-colors"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-semibold">
                    {loan.amount} {loan.token} Loan
                  </h3>
                  <div className="space-y-1 mt-2 text-sm text-gray-600">
                    <p>Interest Rate: {loan.interestRate}% APR</p>
                    <p>Remaining Term: {loan.remainingTerm} days</p>
                    <p>Health Factor: {loan.healthFactor}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-green-600">
                    {loan.price} {loan.token}
                  </p>
                  <p className="text-sm text-gray-500">Listed by: {loan.seller}</p>
                </div>
              </div>

              <div className="mt-4 p-3 bg-gray-50 rounded-md">
                <p className="text-sm font-medium">Collateral</p>
                <p>
                  {loan.collateralAmount} {loan.collateralToken}
                </p>
              </div>

              {!isConnected ? (
                <Button
                  onClick={() => connect({ connector: connectors[0] })}
                  className="w-full mt-4"
                >
                  Connect Wallet to Buy
                </Button>
              ) : (
                <Button
                  onClick={() => handleBuyLoan(loan)}
                  disabled={isPending}
                  isLoading={isPending}
                  className="w-full mt-4"
                >
                  Buy Loan
                </Button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Cryptocurrency Market Section */}
      <div className="mt-8 border-t pt-8">
        <CryptoMarket />
      </div>
    </div>
  );
}