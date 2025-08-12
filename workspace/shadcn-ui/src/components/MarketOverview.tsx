import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { getMarketIndices } from '@/services/stockService';
import { MarketIndices } from '@/types/stock';

export function MarketOverview() {
  const [indices, setIndices] = useState<MarketIndices | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchIndices = async () => {
      try {
        const data = await getMarketIndices();
        setIndices(data);
      } catch (error) {
        console.error('Error fetching market indices:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchIndices();
    
    // Update every 30 seconds
    const interval = setInterval(fetchIndices, 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Market Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-20">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!indices) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Market Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Unable to load market data</p>
        </CardContent>
      </Card>
    );
  }

  const indexData = [
    { name: 'S&P 500', ...indices.sp500 },
    { name: 'NASDAQ', ...indices.nasdaq },
    { name: 'Dow Jones', ...indices.dow },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Market Overview
          <Badge variant="outline" className="text-xs">
            Live
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {indexData.map((index) => {
            const isPositive = index.change >= 0;
            return (
              <div key={index.name} className="text-center p-4 border rounded-lg">
                <h3 className="font-semibold text-sm text-muted-foreground mb-2">
                  {index.name}
                </h3>
                <p className="text-xl font-bold mb-1">
                  {index.value.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </p>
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
                  {isPositive ? '+' : ''}{index.change.toFixed(2)} ({isPositive ? '+' : ''}{index.changePercent.toFixed(2)}%)
                </Badge>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}