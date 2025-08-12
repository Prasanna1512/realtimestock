export interface Stock {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  marketCap?: number;
  high: number;
  low: number;
  open: number;
  previousClose: number;
}

export interface WatchlistItem extends Stock {
  id: string;
  addedAt: Date;
}

export interface PortfolioItem {
  id: string;
  symbol: string;
  name: string;
  shares: number;
  avgCost: number;
  currentPrice: number;
  totalValue: number;
  totalCost: number;
  gainLoss: number;
  gainLossPercent: number;
}

export interface ChartData {
  timestamp: string;
  price: number;
  volume: number;
}

export interface MarketIndices {
  sp500: {
    value: number;
    change: number;
    changePercent: number;
  };
  nasdaq: {
    value: number;
    change: number;
    changePercent: number;
  };
  dow: {
    value: number;
    change: number;
    changePercent: number;
  };
}