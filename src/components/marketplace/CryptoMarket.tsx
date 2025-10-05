"use client";

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { coingeckoService, type CoinMarketData } from '~/services/coingecko';

export default function CryptoMarket() {
  const [markets, setMarkets] = useState<CoinMarketData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetchMarketData();
  }, [page]);

  const fetchMarketData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await coingeckoService.getMarketData(20, page);
      setMarkets(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch market data');
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 8,
    }).format(price);
  };

  const formatPercent = (percent: number) => {
    return `${percent.toFixed(2)}%`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] px-4">
        <div className="text-red-500 mb-4">{error}</div>
        <button
          onClick={fetchMarketData}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold mb-4">Cryptocurrency Markets</h2>
      
      <div className="space-y-2">
        {markets.map((coin, index) => (
          <motion.div
            key={coin.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            className="bg-white rounded-lg shadow-sm p-4 flex items-center justify-between"
          >
            <div className="flex items-center space-x-3">
              <img src={coin.image} alt={coin.name} className="w-8 h-8" />
              <div>
                <div className="font-medium">{coin.name}</div>
                <div className="text-sm text-gray-500 uppercase">{coin.symbol}</div>
              </div>
            </div>
            
            <div className="text-right">
              <div className="font-medium">{formatPrice(coin.current_price)}</div>
              <div
                className={`text-sm ${
                  coin.price_change_percentage_24h >= 0
                    ? 'text-green-500'
                    : 'text-red-500'
                }`}
              >
                {formatPercent(coin.price_change_percentage_24h)}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="flex justify-between items-center pt-4">
        <button
          onClick={() => setPage(p => Math.max(1, p - 1))}
          disabled={page === 1}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Previous
        </button>
        <span className="text-gray-600">Page {page}</span>
        <button
          onClick={() => setPage(p => p + 1)}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          Next
        </button>
      </div>
    </div>
  );
}