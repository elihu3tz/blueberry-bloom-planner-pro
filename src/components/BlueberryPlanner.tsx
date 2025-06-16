
import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import OrchardGrid from './OrchardGrid';
import EconomicChart from './EconomicChart';

interface PlantData {
  id: string;
  variety: 'Titan' | 'Biloxi';
  x: number;
  z: number;
  rowIndex: number;
  colIndex: number;
}

interface VarietyParams {
  yield: number;
  price: number;
  cost: number;
}

interface EconomicData {
  variety: string;
  plantCount: number;
  yield: number;
  price: number;
  cost: number;
  revenuePerPlant: number;
  profitPerPlant: number;
  totalProfit: number;
}

const BlueberryPlanner = () => {
  const [totalPlants, setTotalPlants] = useState(138);
  const [titanPercent, setTitanPercent] = useState(60);
  const [biloxiPercent, setBiloxiPercent] = useState(40);
  const [selectedPlant, setSelectedPlant] = useState<PlantData | null>(null);
  
  const [titanParams, setTitanParams] = useState<VarietyParams>({
    yield: 3.25,
    price: 55,
    cost: 27.5
  });
  
  const [biloxiParams, setBiloxiParams] = useState<VarietyParams>({
    yield: 2.75,
    price: 50,
    cost: 27.5
  });

  // Constants
  const SPACING = 1.0;
  const X_OFFSET = 0.6;
  const Z_OFFSET = 0.6;

  // Grid and plant calculations
  const { plants, gridInfo, economicData } = useMemo(() => {
    // Variety allocation
    const titanCount = Math.round(totalPlants * titanPercent / 100);
    const biloxiCount = totalPlants - titanCount;

    // Grid logic
    let rows;
    if (totalPlants <= 75) rows = 3;
    else if (totalPlants <= 150) rows = 6;
    else rows = 8;

    const cols = Math.ceil(totalPlants / rows);

    // Row distribution
    const base = Math.floor(totalPlants / rows);
    const extra = totalPlants % rows;

    const plantsPerRow: number[] = [];
    for (let i = 0; i < rows; i++) {
      plantsPerRow[i] = i < extra ? base + 1 : base;
    }

    // Generate plants
    const generatedPlants: PlantData[] = [];
    let titanUsed = 0;
    let plantIndex = 0;

    for (let rowIndex = 0; rowIndex < rows; rowIndex++) {
      const plantsInRow = plantsPerRow[rowIndex];
      for (let colIndex = 0; colIndex < plantsInRow; colIndex++) {
        const variety: 'Titan' | 'Biloxi' = titanUsed < titanCount ? 'Titan' : 'Biloxi';
        const plantId = `${variety === 'Titan' ? 'T' : 'B'}-${String.fromCharCode(65 + rowIndex)}${colIndex + 1}`;
        
        generatedPlants.push({
          id: plantId,
          variety,
          x: X_OFFSET + rowIndex * SPACING,
          z: Z_OFFSET + colIndex * SPACING,
          rowIndex,
          colIndex
        });

        if (variety === 'Titan') titanUsed++;
        plantIndex++;
      }
    }

    // Economic calculations
    const titanEconomics: EconomicData = {
      variety: 'Titan',
      plantCount: titanCount,
      yield: titanParams.yield,
      price: titanParams.price,
      cost: titanParams.cost,
      revenuePerPlant: titanParams.yield * titanParams.price,
      profitPerPlant: (titanParams.yield * titanParams.price) - titanParams.cost,
      totalProfit: ((titanParams.yield * titanParams.price) - titanParams.cost) * titanCount
    };

    const biloxiEconomics: EconomicData = {
      variety: 'Biloxi',
      plantCount: biloxiCount,
      yield: biloxiParams.yield,
      price: biloxiParams.price,
      cost: biloxiParams.cost,
      revenuePerPlant: biloxiParams.yield * biloxiParams.price,
      profitPerPlant: (biloxiParams.yield * biloxiParams.price) - biloxiParams.cost,
      totalProfit: ((biloxiParams.yield * biloxiParams.price) - biloxiParams.cost) * biloxiCount
    };

    return {
      plants: generatedPlants,
      gridInfo: { rows, cols, plantsPerRow, titanCount, biloxiCount },
      economicData: [titanEconomics, biloxiEconomics]
    };
  }, [totalPlants, titanPercent, biloxiPercent, titanParams, biloxiParams]);

  const totalProfit = economicData.reduce((sum, data) => sum + data.totalProfit, 0);

  const handlePercentageChange = (titanValue: number) => {
    setTitanPercent(titanValue);
    setBiloxiPercent(100 - titanValue);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-green-50 to-blue-100 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">
            🫐 Blueberry Orchard Planner
          </h1>
          <p className="text-gray-600">Dynamic spatial and economic planning for your blueberry orchard</p>
        </div>

        {/* Controls Panel */}
        <Card className="shadow-lg border-0 bg-white/80 backdrop-blur">
          <CardHeader>
            <CardTitle className="text-xl text-blue-700">Orchard Parameters</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label className="text-sm font-medium">Total Plants (1-200)</Label>
                <Input
                  type="number"
                  min="1"
                  max="200"
                  value={totalPlants}
                  onChange={(e) => setTotalPlants(Math.max(1, Math.min(200, parseInt(e.target.value) || 1)))}
                  className="text-center font-semibold"
                />
              </div>
              
              <div className="space-y-2">
                <Label className="text-sm font-medium">Titan Variety: {titanPercent}%</Label>
                <Slider
                  value={[titanPercent]}
                  onValueChange={(value) => handlePercentageChange(value[0])}
                  max={100}
                  step={1}
                  className="w-full"
                />
                <div className="text-xs text-blue-600">Biloxi: {biloxiPercent}%</div>
              </div>

              <div className="text-sm space-y-1">
                <div>Grid: {gridInfo.rows} rows × {gridInfo.cols} cols</div>
                <div className="text-blue-600">Titan: {gridInfo.titanCount} plants</div>
                <div className="text-green-600">Biloxi: {gridInfo.biloxiCount} plants</div>
              </div>
            </div>

            {/* Economic Parameters */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-4 border-t">
              <div className="space-y-3">
                <h3 className="font-semibold text-blue-700">🫐 Titan Variety</h3>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <Label className="text-xs">Yield (kg)</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={titanParams.yield}
                      onChange={(e) => setTitanParams(prev => ({ ...prev, yield: parseFloat(e.target.value) || 0 }))}
                      className="text-xs"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Price (₪)</Label>
                    <Input
                      type="number"
                      step="0.1"
                      value={titanParams.price}
                      onChange={(e) => setTitanParams(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
                      className="text-xs"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Cost (₪)</Label>
                    <Input
                      type="number"
                      step="0.1"
                      value={titanParams.cost}
                      onChange={(e) => setTitanParams(prev => ({ ...prev, cost: parseFloat(e.target.value) || 0 }))}
                      className="text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold text-green-700">🌿 Biloxi Variety</h3>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <Label className="text-xs">Yield (kg)</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={biloxiParams.yield}
                      onChange={(e) => setBiloxiParams(prev => ({ ...prev, yield: parseFloat(e.target.value) || 0 }))}
                      className="text-xs"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Price (₪)</Label>
                    <Input
                      type="number"
                      step="0.1"
                      value={biloxiParams.price}
                      onChange={(e) => setBiloxiParams(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
                      className="text-xs"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Cost (₪)</Label>
                    <Input
                      type="number"
                      step="0.1"
                      value={biloxiParams.cost}
                      onChange={(e) => setBiloxiParams(prev => ({ ...prev, cost: parseFloat(e.target.value) || 0 }))}
                      className="text-xs"
                    />
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Orchard Grid */}
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur">
            <CardHeader>
              <CardTitle className="text-xl text-blue-700">Orchard Layout</CardTitle>
            </CardHeader>
            <CardContent>
              <OrchardGrid 
                plants={plants} 
                onPlantClick={setSelectedPlant}
                selectedPlant={selectedPlant}
              />
            </CardContent>
          </Card>

          {/* Economic Analysis */}
          <div className="space-y-6">
            {/* Summary Table */}
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur">
              <CardHeader>
                <CardTitle className="text-xl text-green-700">Economic Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b-2">
                        <th className="text-left p-2">Variety</th>
                        <th className="text-right p-2">#Plants</th>
                        <th className="text-right p-2">Yield/plant</th>
                        <th className="text-right p-2">Price</th>
                        <th className="text-right p-2">Cost</th>
                        <th className="text-right p-2">Revenue/plant</th>
                        <th className="text-right p-2">Profit/plant</th>
                        <th className="text-right p-2">Total Profit</th>
                      </tr>
                    </thead>
                    <tbody>
                      {economicData.map((data) => (
                        <tr key={data.variety} className="border-b">
                          <td className="p-2">
                            <Badge variant={data.variety === 'Titan' ? 'default' : 'secondary'} className="text-xs">
                              {data.variety}
                            </Badge>
                          </td>
                          <td className="text-right p-2">{data.plantCount}</td>
                          <td className="text-right p-2">{data.yield.toFixed(2)}</td>
                          <td className="text-right p-2">₪{data.price.toFixed(0)}</td>
                          <td className="text-right p-2">₪{data.cost.toFixed(1)}</td>
                          <td className="text-right p-2">₪{data.revenuePerPlant.toFixed(2)}</td>
                          <td className="text-right p-2">₪{data.profitPerPlant.toFixed(2)}</td>
                          <td className="text-right p-2 font-semibold">₪{data.totalProfit.toFixed(2)}</td>
                        </tr>
                      ))}
                      <tr className="border-t-2 font-bold text-lg">
                        <td className="p-2" colSpan={7}>Total Profit</td>
                        <td className="text-right p-2 text-green-600">₪{totalProfit.toFixed(2)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            {/* Chart */}
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur">
              <CardHeader>
                <CardTitle className="text-xl text-purple-700">Profit Comparison</CardTitle>
              </CardHeader>
              <CardContent>
                <EconomicChart economicData={economicData} />
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Selected Plant Details */}
        {selectedPlant && (
          <Card className="shadow-lg border-2 border-blue-300 bg-blue-50/80 backdrop-blur">
            <CardHeader>
              <CardTitle className="text-xl text-blue-700">Selected Plant Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <Label className="text-sm font-medium">Plant ID</Label>
                  <div className="text-lg font-bold text-blue-600">{selectedPlant.id}</div>
                </div>
                <div>
                  <Label className="text-sm font-medium">Variety</Label>
                  <Badge variant={selectedPlant.variety === 'Titan' ? 'default' : 'secondary'}>
                    {selectedPlant.variety}
                  </Badge>
                </div>
                <div>
                  <Label className="text-sm font-medium">Position</Label>
                  <div className="text-sm">X: {selectedPlant.x.toFixed(1)}m, Z: {selectedPlant.z.toFixed(1)}m</div>
                </div>
                <div>
                  <Label className="text-sm font-medium">Individual Profit</Label>
                  <div className="text-lg font-bold text-green-600">
                    ₪{economicData.find(d => d.variety === selectedPlant.variety)?.profitPerPlant.toFixed(2)}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default BlueberryPlanner;
