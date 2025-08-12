import { Stock, ChartData, MarketIndices } from '@/types/stock';

// Mock data for demonstration - in real app, this would connect to a real API
const mockStocks: Record<string, Stock> = {
  AAPL: {
    symbol: 'AAPL',
    name: 'Apple Inc.',
    price: 185.25,
    change: 2.15,
    changePercent: 1.17,
    volume: 45230000,
    marketCap: 2850000000000,
    high: 186.50,
    low: 182.10,
    open: 183.00,
    previousClose: 183.10,
  },
  GOOGL: {
    symbol: 'GOOGL',
    name: 'Alphabet Inc.',
    price: 145.80,
    change: -1.25,
    changePercent: -0.85,
    volume: 28500000,
    marketCap: 1800000000000,
    high: 147.20,
    low: 144.90,
    open: 146.50,
    previousClose: 147.05,
  },
  MSFT: {
    symbol: 'MSFT',
    name: 'Microsoft Corporation',
    price: 378.90,
    change: 5.42,
    changePercent: 1.45,
    volume: 22100000,
    marketCap: 2800000000000,
    high: 380.15,
    low: 375.20,
    open: 376.00,
    previousClose: 373.48,
  },
  TSLA: {
    symbol: 'TSLA',
    name: 'Tesla Inc.',
    price: 235.60,
    change: -8.90,
    changePercent: -3.64,
    volume: 85600000,
    marketCap: 750000000000,
    high: 245.80,
    low: 233.10,
    open: 244.50,
    previousClose: 244.50,
  },
  NVDA: {
    symbol: 'NVDA',
    name: 'NVIDIA Corporation',
    price: 892.40,
    change: 15.80,
    changePercent: 1.80,
    volume: 34200000,
    marketCap: 2200000000000,
    high: 895.20,
    low: 878.50,
    open: 880.00,
    previousClose: 876.60,
  },
};

// Simulate real-time price updates
const priceVariations = () => (Math.random() - 0.5) * 4;

export const searchStocks = async (query: string): Promise<Stock[]> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 300));
  
  if (!query) return Object.values(mockStocks);
  
  return Object.values(mockStocks).filter(
    stock =>
      stock.symbol.toLowerCase().includes(query.toLowerCase()) ||
      stock.name.toLowerCase().includes(query.toLowerCase())
  );
};

export const getStock = async (symbol: string): Promise<Stock | null> => {
  await new Promise(resolve => setTimeout(resolve, 200));
  
  const stock = mockStocks[symbol.toUpperCase()];
  if (!stock) return null;
  
  // Simulate real-time price changes
  const variation = priceVariations();
  const newPrice = Math.max(0.01, stock.price + variation);
  const change = newPrice - stock.previousClose;
  const changePercent = (change / stock.previousClose) * 100;
  
  return {
    ...stock,
    price: Number(newPrice.toFixed(2)),
    change: Number(change.toFixed(2)),
    changePercent: Number(changePercent.toFixed(2)),
  };
};

export const getMultipleStocks = async (symbols: string[]): Promise<Stock[]> => {
  const promises = symbols.map(symbol => getStock(symbol));
  const results = await Promise.all(promises);
  return results.filter(stock => stock !== null) as Stock[];
};

export const getChartData = async (symbol: string, period: string = '1d'): Promise<ChartData[]> => {
  await new Promise(resolve => setTimeout(resolve, 300));
  
  const stock = mockStocks[symbol.toUpperCase()];
  if (!stock) return [];
  
  // Generate mock chart data
  const points = period === '1d' ? 96 : period === '1w' ? 35 : 252; // 15min intervals for day, daily for week/year
  const data: ChartData[] = [];
  let currentPrice = stock.previousClose;
  
  for (let i = 0; i < points; i++) {
    const variation = (Math.random() - 0.5) * (stock.price * 0.02);
    currentPrice = Math.max(0.01, currentPrice + variation);
    
    const date = new Date();
    if (period === '1d') {
      date.setMinutes(date.getMinutes() - (points - i) * 15);
    } else if (period === '1w') {
      date.setDate(date.getDate() - (points - i));
    } else {
      date.setDate(date.getDate() - (points - i));
    }
    
    data.push({
      timestamp: date.toISOString(),
      price: Number(currentPrice.toFixed(2)),
      volume: Math.floor(Math.random() * 1000000) + 100000,
    });
  }
  
  return data;
};

export const getMarketIndices = async (): Promise<MarketIndices> => {
  await new Promise(resolve => setTimeout(resolve, 200));
  
  return {
    sp500: {
      value: 4785.32,
      change: 12.45,
      changePercent: 0.26,
    },
    nasdaq: {
      value: 15234.87,
      change: -23.12,
      changePercent: -0.15,
    },
    dow: {
      value: 37890.45,
      change: 45.78,
      changePercent: 0.12,
    },
  };
};

export const getTrendingStocks = async (): Promise<Stock[]> => {
  await new Promise(resolve => setTimeout(resolve, 200));
  return Object.values(mockStocks).slice(0, 5);
};