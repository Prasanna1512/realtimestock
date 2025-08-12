import { Stock } from '@/types/stock';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Star, TrendingUp, TrendingDown } from 'lucide-react';

interface StockCardProps {
  stock: Stock;
  isInWatchlist?: boolean;
  onToggleWatchlist?: (stock: Stock) => void;
  onSelect?: (stock: Stock) => void;
}

export function StockCard({ stock, isInWatchlist, onToggleWatchlist, onSelect }: StockCardProps) {
  const isPositive = stock.change >= 0;
  
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  };

  const formatNumber = (value: number) => {
    if (value >= 1e9) {
      return `${(value / 1e9).toFixed(1)}B`;
    } else if (value >= 1e6) {
      return `${(value / 1e6).toFixed(1)}M`;
    } else if (value >= 1e3) {
      return `${(value / 1e3).toFixed(1)}K`;
    }
    return value.toLocaleString();
  };

  return (
    <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => onSelect?.(stock)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{stock.symbol}</CardTitle>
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
                isInWatchlist ? 'fill-yellow-400 text-yellow-400' : 'text-gray-400'
              }`}
            />
          </Button>
        )}
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground truncate">{stock.name}</p>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold">{formatCurrency(stock.price)}</span>
            <Badge
              variant={isPositive ? 'default' : 'destructive'}
              className={`flex items-center gap-1 ${
                isPositive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}
            >
              {isPositive ? (
                <TrendingUp className="h-3 w-3" />
              ) : (
                <TrendingDown className="h-3 w-3" />
              )}
              {isPositive ? '+' : ''}{stock.changePercent.toFixed(2)}%
            </Badge>
          </div>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Vol: {formatNumber(stock.volume)}</span>
            {stock.marketCap && <span>Cap: {formatNumber(stock.marketCap)}</span>}
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="text-muted-foreground">High: </span>
              <span>{formatCurrency(stock.high)}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Low: </span>
              <span>{formatCurrency(stock.low)}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}