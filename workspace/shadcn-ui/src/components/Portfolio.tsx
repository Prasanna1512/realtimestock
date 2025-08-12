import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Trash2, TrendingUp, TrendingDown } from 'lucide-react';
import { PortfolioItem, Stock } from '@/types/stock';
import { getStock } from '@/services/stockService';
import { useLocalStorage } from '@/hooks/useLocalStorage';

interface PortfolioProps {
  onSelectStock?: (stock: Stock) => void;
}

export function Portfolio({ onSelectStock }: PortfolioProps) {
  const [portfolio, setPortfolio] = useLocalStorage<PortfolioItem[]>('portfolio', []);
  const [updatedPortfolio, setUpdatedPortfolio] = useState<PortfolioItem[]>([]);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newPosition, setNewPosition] = useState({
    symbol: '',
    shares: '',
    avgCost: '',
  });
  const [loading, setLoading] = useState(false);

  const refreshPortfolio = async () => {
    if (portfolio.length === 0) {
      setUpdatedPortfolio([]);
      return;
    }

    setLoading(true);
    try {
      const updatedItems = await Promise.all(
        portfolio.map(async (item) => {
          const currentStock = await getStock(item.symbol);
          if (currentStock) {
            const totalValue = item.shares * currentStock.price;
            const totalCost = item.shares * item.avgCost;
            const gainLoss = totalValue - totalCost;
            const gainLossPercent = (gainLoss / totalCost) * 100;

            return {
              ...item,
              currentPrice: currentStock.price,
              totalValue,
              gainLoss,
              gainLossPercent,
            };
          }
          return item;
        })
      );
      setUpdatedPortfolio(updatedItems);
    } catch (error) {
      console.error('Error refreshing portfolio:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshPortfolio();
    
    // Auto-refresh every 15 seconds
    const interval = setInterval(refreshPortfolio, 15000);
    return () => clearInterval(interval);
  }, [portfolio]);

  const addPosition = async () => {
    if (!newPosition.symbol || !newPosition.shares || !newPosition.avgCost) return;

    try {
      const stock = await getStock(newPosition.symbol.toUpperCase());
      if (!stock) {
        alert('Stock not found');
        return;
      }

      const shares = parseFloat(newPosition.shares);
      const avgCost = parseFloat(newPosition.avgCost);
      const totalValue = shares * stock.price;
      const totalCost = shares * avgCost;
      const gainLoss = totalValue - totalCost;
      const gainLossPercent = (gainLoss / totalCost) * 100;

      const newItem: PortfolioItem = {
        id: Date.now().toString(),
        symbol: stock.symbol,
        name: stock.name,
        shares,
        avgCost,
        currentPrice: stock.price,
        totalValue,
        totalCost,
        gainLoss,
        gainLossPercent,
      };

      setPortfolio([...portfolio, newItem]);
      setNewPosition({ symbol: '', shares: '', avgCost: '' });
      setShowAddDialog(false);
    } catch (error) {
      console.error('Error adding position:', error);
      alert('Error adding position');
    }
  };

  const removePosition = (id: string) => {
    setPortfolio(portfolio.filter(item => item.id !== id));
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  };

  const totalValue = updatedPortfolio.reduce((sum, item) => sum + item.totalValue, 0);
  const totalCost = updatedPortfolio.reduce((sum, item) => sum + item.totalCost, 0);
  const totalGainLoss = totalValue - totalCost;
  const totalGainLossPercent = totalCost > 0 ? (totalGainLoss / totalCost) * 100 : 0;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Portfolio</CardTitle>
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Add Position
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Position</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="symbol">Stock Symbol</Label>
                  <Input
                    id="symbol"
                    placeholder="e.g., AAPL"
                    value={newPosition.symbol}
                    onChange={(e) => setNewPosition({ ...newPosition, symbol: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="shares">Number of Shares</Label>
                  <Input
                    id="shares"
                    type="number"
                    placeholder="e.g., 100"
                    value={newPosition.shares}
                    onChange={(e) => setNewPosition({ ...newPosition, shares: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="avgCost">Average Cost per Share</Label>
                  <Input
                    id="avgCost"
                    type="number"
                    placeholder="e.g., 150.00"
                    step="0.01"
                    value={newPosition.avgCost}
                    onChange={(e) => setNewPosition({ ...newPosition, avgCost: e.target.value })}
                  />
                </div>
                <Button onClick={addPosition} className="w-full">
                  Add Position
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {portfolio.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">Your portfolio is empty</p>
            <p className="text-sm text-muted-foreground mt-2">
              Add your first position to get started
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Portfolio Summary */}
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div>
                  <p className="text-sm text-muted-foreground">Total Value</p>
                  <p className="text-lg font-bold">{formatCurrency(totalValue)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Cost</p>
                  <p className="text-lg font-bold">{formatCurrency(totalCost)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Gain/Loss</p>
                  <p className={`text-lg font-bold ${totalGainLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatCurrency(totalGainLoss)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Return</p>
                  <Badge
                    variant={totalGainLoss >= 0 ? 'default' : 'destructive'}
                    className={`${
                      totalGainLoss >= 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {totalGainLoss >= 0 ? (
                      <TrendingUp className="h-3 w-3 mr-1" />
                    ) : (
                      <TrendingDown className="h-3 w-3 mr-1" />
                    )}
                    {totalGainLoss >= 0 ? '+' : ''}{totalGainLossPercent.toFixed(2)}%
                  </Badge>
                </div>
              </div>
            </div>

            {/* Portfolio Positions */}
            <div className="space-y-3">
              {updatedPortfolio.map((item) => {
                const isPositive = item.gainLoss >= 0;
                return (
                  <div
                    key={item.id}
                    className="p-4 border rounded-lg hover:bg-gray-50 cursor-pointer"
                    onClick={() => onSelectStock?.({
                      symbol: item.symbol,
                      name: item.name,
                      price: item.currentPrice,
                      change: 0,
                      changePercent: 0,
                      volume: 0,
                      high: 0,
                      low: 0,
                      open: 0,
                      previousClose: 0,
                    })}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-semibold">{item.symbol}</span>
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
                            {isPositive ? '+' : ''}{item.gainLossPercent.toFixed(2)}%
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">{item.name}</p>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                          <div>
                            <span className="text-muted-foreground">Shares: </span>
                            <span>{item.shares}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Avg Cost: </span>
                            <span>{formatCurrency(item.avgCost)}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Current: </span>
                            <span>{formatCurrency(item.currentPrice)}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Value: </span>
                            <span className="font-medium">{formatCurrency(item.totalValue)}</span>
                          </div>
                        </div>
                        <div className="mt-2">
                          <span className="text-muted-foreground text-sm">Gain/Loss: </span>
                          <span className={`font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                            {formatCurrency(item.gainLoss)}
                          </span>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          removePosition(item.id);
                        }}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}