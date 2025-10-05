const API_KEY = 'CG-XyWmdpHjmiPXxBNnby9EsLMh';
const BASE_URL = 'https://api.coingecko.com/api/v3';

export interface CoinMarketData {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  price_change_percentage_24h: number;
  price_change_percentage_7d: number;
  total_volume: number;
  sparkline_in_7d?: { price: number[] };
}

interface CoingeckoError {
  error: string;
}

class CoingeckoService {
  private async fetch<T>(endpoint: string, params: Record<string, string> = {}): Promise<T> {
    const queryParams = new URLSearchParams({
      ...params,
      x_cg_api_key: API_KEY,
    });

    const response = await fetch(`${BASE_URL}${endpoint}?${queryParams}`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error((data as CoingeckoError).error || 'Failed to fetch data');
    }

    return data as T;
  }

  async getMarketData(
    perPage: number = 50,
    page: number = 1,
    sparkline: boolean = true
  ): Promise<CoinMarketData[]> {
    return this.fetch<CoinMarketData[]>('/coins/markets', {
      vs_currency: 'usd',
      order: 'market_cap_desc',
      per_page: perPage.toString(),
      page: page.toString(),
      sparkline: sparkline.toString(),
    });
  }

  async getCoinData(coinId: string): Promise<CoinMarketData> {
    return this.fetch<CoinMarketData>(`/coins/${coinId}/market_chart`, {
      vs_currency: 'usd',
      days: '7',
      interval: 'daily',
    });
  }

  async searchCoins(query: string): Promise<CoinMarketData[]> {
    return this.fetch<CoinMarketData[]>('/search', {
      query,
    });
  }
}

export const coingeckoService = new CoingeckoService();