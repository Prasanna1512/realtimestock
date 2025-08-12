import { useState } from 'react';
import { Stock } from '@/types/stock';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { MarketOverview } from '@/components/MarketOverview';
import { StockSearch } from '@/components/StockSearch';
import { Watchlist } from '@/components/Watchlist';
import { Portfolio } from '@/components/Portfolio';
import { TrendingStocks } from '@/components/TrendingStocks';
import { StockChart } from '@/components/StockChart';
import { StockCard } from '@/components/StockCard';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3, TrendingUp, Eye, Briefcase } from 'lucide-react';

export default function Dashboard() {
  const [watchlist, setWatchlist] = useLocalStorage<Stock[]>('watchlist', []);
  const [selectedStock, setSelectedStock] = useState<Stock | null>(null);

  const addToWatchlist = (stock: Stock) => {
    const exists = watchlist.some(item => item.symbol === stock.symbol);
    if (!exists) {
      setWatchlist([...watchlist, stock]);
    }
  };

  const removeFromWatchlist = (symbol: string) => {
    setWatchlist(watchlist.filter(stock => stock.symbol !== symbol));
  };

  const toggleWatchlist = (stock: Stock) => {
    const exists = watchlist.some(item => item.symbol === stock.symbol);
    if (exists) {
      removeFromWatchlist(stock.symbol);
    } else {
      addToWatchlist(stock);
    }
  };

  const isInWatchlist = (symbol: string) => {
    return watchlist.some(stock => stock.symbol === symbol);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-600 rounded-lg">
                <BarChart3 className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Stock Market Tracker</h1>
                <p className="text-sm text-gray-600">Real-time market data and portfolio management</p>
              </div>
            </div>
            <div className="flex-1 max-w-md ml-8">
              <StockSearch
                onSelectStock={setSelectedStock}
                onToggleWatchlist={toggleWatchlist}
                watchlist={watchlist}
              />
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Market Overview */}
          <div className="lg:col-span-3">
            <MarketOverview />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Selected Stock Details */}
            {selectedStock && (
              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      Stock Details
                      <span className="text-sm font-normal text-muted-foreground">
                        Last updated: {new Date().toLocaleTimeString()}
                      </span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <StockCard
                      stock={selectedStock}
                      isInWatchlist={isInWatchlist(selectedStock.symbol)}
                      onToggleWatchlist={toggleWatchlist}
                    />
                  </CardContent>
                </Card>
                
                <StockChart symbol={selectedStock.symbol} />
              </div>
            )}

            {/* Tabs for different views */}
            <Tabs defaultValue="trending" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="trending" className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4" />
                  Trending
                </TabsTrigger>
                <TabsTrigger value="watchlist" className="flex items-center gap-2">
                  <Eye className="h-4 w-4" />
                  Watchlist
                </TabsTrigger>
                <TabsTrigger value="portfolio" className="flex items-center gap-2">
                  <Briefcase className="h-4 w-4" />
                  Portfolio
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="trending" className="mt-6">
                <TrendingStocks onSelectStock={setSelectedStock} />
              </TabsContent>
              
              <TabsContent value="watchlist" className="mt-6">
                <Watchlist
                  watchlist={watchlist}
                  onRemoveFromWatchlist={removeFromWatchlist}
                  onSelectStock={setSelectedStock}
                />
              </TabsContent>
              
              <TabsContent value="portfolio" className="mt-6">
                <Portfolio onSelectStock={setSelectedStock} />
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <TrendingStocks onSelectStock={setSelectedStock} />
            
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Quick Stats</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Watchlist Items</span>
                    <span className="font-semibold">{watchlist.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Market Status</span>
                    <span className="text-green-600 font-semibold">Open</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Last Update</span>
                    <span className="text-sm">{new Date().toLocaleTimeString()}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}