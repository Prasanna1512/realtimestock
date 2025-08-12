import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { getChartData } from '@/services/stockService';
import { ChartData } from '@/types/stock';

interface StockChartProps {
  symbol: string;
}

export function StockChart({ symbol }: StockChartProps) {
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [period, setPeriod] = useState('1d');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchChartData = async () => {
      setLoading(true);
      try {
        const data = await getChartData(symbol, period);
        setChartData(data);
      } catch (error) {
        console.error('Error fetching chart data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (symbol) {
      fetchChartData();
    }
  }, [symbol, period]);

  const formatPrice = (price: number) => price.toFixed(2);
  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    if (period === '1d') {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return date.toLocaleDateString();
  };

  const minPrice = Math.min(...chartData.map(d => d.price));
  const maxPrice = Math.max(...chartData.map(d => d.price));
  const priceRange = maxPrice - minPrice;

  const getYPosition = (price: number) => {
    if (priceRange === 0) return 150;
    return 300 - ((price - minPrice) / priceRange) * 250;
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Price Chart</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Price Chart - {symbol}</CardTitle>
          <div className="flex gap-2">
            {['1d', '1w', '1y'].map((p) => (
              <Button
                key={p}
                variant={period === p ? 'default' : 'outline'}
                size="sm"
                onClick={() => setPeriod(p)}
              >
                {p}
              </Button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="w-full h-64 relative">
          {chartData.length > 0 ? (
            <svg width="100%" height="100%" viewBox="0 0 800 300" className="border rounded">
              {/* Grid lines */}
              {[0, 1, 2, 3, 4].map((i) => (
                <line
                  key={i}
                  x1="0"
                  y1={60 + i * 60}
                  x2="800"
                  y2={60 + i * 60}
                  stroke="#e5e5e5"
                  strokeWidth="1"
                />
              ))}
              
              {/* Price line */}
              <polyline
                fill="none"
                stroke="#3b82f6"
                strokeWidth="2"
                points={chartData
                  .map((point, index) => {
                    const x = (index / (chartData.length - 1)) * 800;
                    const y = getYPosition(point.price);
                    return `${x},${y}`;
                  })
                  .join(' ')}
              />
              
              {/* Data points */}
              {chartData.map((point, index) => {
                const x = (index / (chartData.length - 1)) * 800;
                const y = getYPosition(point.price);
                return (
                  <circle
                    key={index}
                    cx={x}
                    cy={y}
                    r="3"
                    fill="#3b82f6"
                    className="hover:r-4 transition-all"
                  >
                    <title>{`${formatTime(point.timestamp)}: $${formatPrice(point.price)}`}</title>
                  </circle>
                );
              })}
              
              {/* Y-axis labels */}
              <text x="10" y="20" fontSize="12" fill="#666">
                ${formatPrice(maxPrice)}
              </text>
              <text x="10" y="290" fontSize="12" fill="#666">
                ${formatPrice(minPrice)}
              </text>
            </svg>
          ) : (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              No chart data available
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}