import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Trash2, TrendingUp, TrendingDown, RefreshCw } from 'lucide-react';
import { Stock } from '@/types/stock';
import { getMultipleStocks } from '@/services/stockService';

interface WatchlistProps {
  watchlist: Stock[];
  onRemoveFromWatchlist: (symbol: string) => void;
  onSelectStock: (stock: Stock) => void;
}

export function Watchlist({ watchlist, onRemoveFromWatchlist, onSelectStock }: WatchlistProps) {
  const [updatedWatchlist, setUpdatedWatchlist] = useState<Stock[]>(watchlist);
  const [loading, setLoading] = useState(false);

  const refreshWatchlist = async () => {
    if (watchlist.length === 0) return;
    
    setLoading(true);
    try {
      const symbols = watchlist.map(stock => stock.symbol);
      const updatedStocks = await getMultipleStocks(symbols);
      setUpdatedWatchlist(updatedStocks);
    } catch (error) {
      console.error('Error refreshing watchlist:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshWatchlist();
    
    // Auto-refresh every 10 seconds
    const interval = setInterval(refreshWatchlist, 10000);
    return () => clearInterval(interval);
  }, [watchlist]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  };

  if (watchlist.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Watchlist</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-muted-foreground">Your watchlist is empty</p>
            <p className="text-sm text-muted-foreground mt-2">
              Search for stocks and add them to your watchlist
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Watchlist ({watchlist.length})</CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={refreshWatchlist}
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {updatedWatchlist.map((stock) => {
            const isPositive = stock.change >= 0;
            return (
              <div
                key={stock.symbol}
                className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 cursor-pointer"
                onClick={() => onSelectStock(stock)}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{stock.symbol}</span>
                    <Badge
                      variant={isPositive ? 'default' : 'destructive'}
                      className={`text-xs ${
                        isPositive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {isPositive ? (
                        <TrendingUp className="h-3 w-3 mr-1" />
                      ) : (
                        <TrendingDown className="h-3 w-3 mr-1" />
                      )}
                      {isPositive ? '+' : ''}{stock.changePercent.toFixed(2)}%
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground truncate">{stock.name}</p>
                  <div className="flex items-center gap-4 mt-1">
                    <span className="font-medium">{formatCurrency(stock.price)}</span>
                    <span className={`text-sm ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                      {isPositive ? '+' : ''}{formatCurrency(stock.change)}
                    </span>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveFromWatchlist(stock.symbol);
                  }}
                  className="text-red-500 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}