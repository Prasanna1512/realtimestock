import { useState, useEffect, useRef } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Search, Star, TrendingUp, TrendingDown } from 'lucide-react';
import { searchStocks } from '@/services/stockService';
import { Stock } from '@/types/stock';

interface StockSearchProps {
  onSelectStock: (stock: Stock) => void;
  onToggleWatchlist?: (stock: Stock) => void;
  watchlist?: Stock[];
}

export function StockSearch({ onSelectStock, onToggleWatchlist, watchlist = [] }: StockSearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Stock[]>([]);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const searchForStocks = async () => {
      if (query.trim().length === 0) {
        setResults([]);
        setShowResults(false);
        return;
      }

      setLoading(true);
      try {
        const stocks = await searchStocks(query);
        setResults(stocks);
        setShowResults(true);
      } catch (error) {
        console.error('Error searching stocks:', error);
        setResults([]);
      } finally {
        setLoading(false);
      }
    };

    const timeoutId = setTimeout(searchForStocks, 300);
    return () => clearTimeout(timeoutId);
  }, [query]);

  const isInWatchlist = (symbol: string) => {
    return watchlist.some(stock => stock.symbol === symbol);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  };

  return (
    <div ref={searchRef} className="relative w-full max-w-md">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
        <Input
          type="text"
          placeholder="Search stocks by symbol or name..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setShowResults(results.length > 0)}
          className="pl-10"
        />
      </div>

      {showResults && (results.length > 0 || loading) && (
        <Card className="absolute top-full mt-1 w-full z-50 max-h-80 overflow-y-auto">
          <CardContent className="p-0">
            {loading ? (
              <div className="p-4 text-center text-muted-foreground">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-2">Searching...</p>
              </div>
            ) : (
              results.map((stock) => {
                const isPositive = stock.change >= 0;
                return (
                  <div
                    key={stock.symbol}
                    className="p-3 hover:bg-gray-50 cursor-pointer border-b last:border-b-0 flex items-center justify-between"
                    onClick={() => {
                      onSelectStock(stock);
                      setQuery('');
                      setShowResults(false);
                    }}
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
                      <p className="text-sm font-medium">{formatCurrency(stock.price)}</p>
                    </div>
                    {onToggleWatchlist && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleWatchlist(stock);
                        }}
                      >
                        <Star
                          className={`h-4 w-4 ${
                            isInWatchlist(stock.symbol) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-400'
                          }`}
                        />
                      </Button>
                    )}
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}