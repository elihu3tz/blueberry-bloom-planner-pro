import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import OrchardGrid from './OrchardGrid';
import EconomicChart from './EconomicChart';
import IrrigationControl from './IrrigationControl';
import SensorMonitoring from './SensorMonitoring';
import SystemAlerts from './SystemAlerts';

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
  const [activeTab, setActiveTab] = useState('layout');
  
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

  // Matrix constants for fixed layout
  const MATRIX_ROWS = 10;
  const MATRIX_COLS = 20;
  const SPACING = 1.0;
  const X_OFFSET = 0.6;
  const Z_OFFSET = 0.6;

  // Grid and plant calculations with fixed matrix positioning
  const { plants, gridInfo, economicData } = useMemo(() => {
    // Variety allocation
    const titanCount = Math.round(totalPlants * titanPercent / 100);
    const biloxiCount = totalPlants - titanCount;

    // Use fixed matrix dimensions
    const rows = MATRIX_ROWS;
    const cols = MATRIX_COLS;
    const maxPlants = rows * cols; // 200 maximum plants

    // Ensure we don't exceed matrix capacity
    const actualTotalPlants = Math.min(totalPlants, maxPlants);
    const actualTitanCount = Math.min(titanCount, actualTotalPlants);
    const actualBiloxiCount = actualTotalPlants - actualTitanCount;

    // Generate plants in matrix order (row by row)
    const generatedPlants: PlantData[] = [];
    let titanUsed = 0;

    for (let plantIndex = 0; plantIndex < actualTotalPlants; plantIndex++) {
      // Calculate matrix position
      const rowIndex = Math.floor(plantIndex / cols);
      const colIndex = plantIndex % cols;
      
      // Determine variety
      const variety: 'Titan' | 'Biloxi' = titanUsed < actualTitanCount ? 'Titan' : 'Biloxi';
      
      // Generate plant ID
      const rowLetter = String.fromCharCode(65 + rowIndex); // A, B, C, etc.
      const plantId = `${variety === 'Titan' ? 'T' : 'B'}-${rowLetter}${colIndex + 1}`;
      
      // Calculate real-world coordinates
      const x = X_OFFSET + rowIndex * SPACING;
      const z = Z_OFFSET + colIndex * SPACING;
      
      generatedPlants.push({
        id: plantId,
        variety,
        x,
        z,
        rowIndex,
        colIndex
      });

      if (variety === 'Titan') titanUsed++;
    }

    // Economic calculations
    const titanEconomics: EconomicData = {
      variety: 'Titan',
      plantCount: actualTitanCount,
      yield: titanParams.yield,
      price: titanParams.price,
      cost: titanParams.cost,
      revenuePerPlant: titanParams.yield * titanParams.price,
      profitPerPlant: (titanParams.yield * titanParams.price) - titanParams.cost,
      totalProfit: ((titanParams.yield * titanParams.price) - titanParams.cost) * actualTitanCount
    };

    const biloxiEconomics: EconomicData = {
      variety: 'Biloxi',
      plantCount: actualBiloxiCount,
      yield: biloxiParams.yield,
      price: biloxiParams.price,
      cost: biloxiParams.cost,
      revenuePerPlant: biloxiParams.yield * biloxiParams.price,
      profitPerPlant: (biloxiParams.yield * biloxiParams.price) - biloxiParams.cost,
      totalProfit: ((biloxiParams.yield * biloxiParams.price) - biloxiParams.cost) * actualBiloxiCount
    };

    return {
      plants: generatedPlants,
      gridInfo: { 
        rows: MATRIX_ROWS, 
        cols: MATRIX_COLS, 
        plantsPerRow: [Math.floor(actualTotalPlants / MATRIX_ROWS)], 
        titanCount: actualTitanCount, 
        biloxiCount: actualBiloxiCount,
        maxCapacity: maxPlants,
        actualTotal: actualTotalPlants
      },
      economicData: [titanEconomics, biloxiEconomics]
    };
  }, [totalPlants, titanPercent, biloxiPercent, titanParams, biloxiParams]);

  const totalProfit = economicData.reduce((sum, data) => sum + data.totalProfit, 0);

  const handlePercentageChange = (titanValue: number) => {
    setTitanPercent(titanValue);
    setBiloxiPercent(100 - titanValue);
  };

  const handleTotalPlantsChange = (value: string) => {
    const numValue = Math.max(1, Math.min(200, parseInt(value) || 1));
    setTotalPlants(numValue);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-green-50 to-blue-100 p-2 sm:p-4">
      <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6">
        {/* Header */}
        <div className="text-center space-y-2 px-2">
          <h1 className="text-2xl sm:text-4xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">
            🫐 מערכת ניהול מטע אוכמניות
          </h1>
          <p className="text-sm sm:text-base text-gray-600">תכנון מרחבי, ניהול השקיה וניטור חיישנים מתקדם</p>
        </div>

        {/* Controls Panel */}
        <Card className="shadow-lg border-0 bg-white/80 backdrop-blur mx-2 sm:mx-0">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg sm:text-xl text-blue-700">פרמטרי המטע</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 sm:space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              <div className="space-y-2">
                <Label className="text-sm font-medium">
                  Total Plants (1-200) 
                  {gridInfo.actualTotal < totalPlants && (
                    <span className="text-red-500 text-xs ml-1">
                      (Max {gridInfo.maxCapacity})
                    </span>
                  )}
                </Label>
                <Input
                  type="number"
                  min="1"
                  max="200"
                  value={totalPlants}
                  onChange={(e) => handleTotalPlantsChange(e.target.value)}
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

              <div className="text-sm space-y-1 sm:col-span-2 lg:col-span-1">
                <div>Matrix: {gridInfo.rows}×{gridInfo.cols} ({gridInfo.maxCapacity} max)</div>
                <div className="text-blue-600">Titan: {gridInfo.titanCount} plants</div>
                <div className="text-green-600">Biloxi: {gridInfo.biloxiCount} plants</div>
                <div className="font-medium">Total: {gridInfo.actualTotal} plants</div>
              </div>
            </div>

            {/* Economic Parameters */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 pt-4 border-t">
              <div className="space-y-3">
                <h3 className="font-semibold text-blue-700">🫐 Titan Variety</h3>
                <div className="grid grid-cols-3 gap-2 sm:gap-3">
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
                <div className="grid grid-cols-3 gap-2 sm:gap-3">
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

        {/* Main Tabs Interface */}
        <div className="mx-2 sm:mx-0">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 lg:grid-cols-5">
              <TabsTrigger value="layout">פריסת המטע</TabsTrigger>
              <TabsTrigger value="irrigation">בקרת השקיה</TabsTrigger>
              <TabsTrigger value="sensors">ניטור חיישנים</TabsTrigger>
              <TabsTrigger value="alerts">התראות</TabsTrigger>
              <TabsTrigger value="economics">ניתוח כלכלי</TabsTrigger>
            </TabsList>

            <div className="mt-6">
              <TabsContent value="layout" className="space-y-4">
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
                  {/* Orchard Grid */}
                  <Card className="shadow-lg border-0 bg-white/80 backdrop-blur">
                    <CardHeader className="pb-4">
                      <CardTitle className="text-lg sm:text-xl text-blue-700">פריסת המטע</CardTitle>
                    </CardHeader>
                    <CardContent className="p-2 sm:p-6">
                      <OrchardGrid 
                        plants={plants} 
                        onPlantClick={setSelectedPlant}
                        selectedPlant={selectedPlant}
                      />
                    </CardContent>
                  </Card>

                  {/* Economic Chart */}
                  <Card className="shadow-lg border-0 bg-white/80 backdrop-blur">
                    <CardHeader className="pb-4">
                      <CardTitle className="text-lg sm:text-xl text-purple-700">השוואת רווחיות</CardTitle>
                    </CardHeader>
                    <CardContent className="p-2 sm:p-6">
                      <EconomicChart economicData={economicData} />
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="irrigation" className="space-y-4">
                <IrrigationControl plants={plants} totalPlants={gridInfo.actualTotal} />
              </TabsContent>

              <TabsContent value="sensors" className="space-y-4">
                <SensorMonitoring plants={plants} totalPlants={gridInfo.actualTotal} />
              </TabsContent>

              <TabsContent value="alerts" className="space-y-4">
                <SystemAlerts plants={plants} totalPlants={gridInfo.actualTotal} />
              </TabsContent>

              <TabsContent value="economics" className="space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                  {/* Summary Table */}
                  <Card className="shadow-lg border-0 bg-white/80 backdrop-blur">
                    <CardHeader className="pb-4">
                      <CardTitle className="text-lg sm:text-xl text-green-700">ניתוח כלכלי</CardTitle>
                    </CardHeader>
                    <CardContent className="p-2 sm:p-6">
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs sm:text-sm min-w-[600px]">
                          <thead>
                            <tr className="border-b-2">
                              <th className="text-left p-1 sm:p-2">Variety</th>
                              <th className="text-right p-1 sm:p-2">#Plants</th>
                              <th className="text-right p-1 sm:p-2">Yield/plant</th>
                              <th className="text-right p-1 sm:p-2">Price</th>
                              <th className="text-right p-1 sm:p-2">Cost</th>
                              <th className="text-right p-1 sm:p-2">Revenue/plant</th>
                              <th className="text-right p-1 sm:p-2">Profit/plant</th>
                              <th className="text-right p-1 sm:p-2">Total Profit</th>
                            </tr>
                          </thead>
                          <tbody>
                            {economicData.map((data) => (
                              <tr key={data.variety} className="border-b">
                                <td className="p-1 sm:p-2">
                                  <Badge variant={data.variety === 'Titan' ? 'default' : 'secondary'} className="text-xs">
                                    {data.variety}
                                  </Badge>
                                </td>
                                <td className="text-right p-1 sm:p-2">{data.plantCount}</td>
                                <td className="text-right p-1 sm:p-2">{data.yield.toFixed(2)}</td>
                                <td className="text-right p-1 sm:p-2">₪{data.price.toFixed(0)}</td>
                                <td className="text-right p-1 sm:p-2">₪{data.cost.toFixed(1)}</td>
                                <td className="text-right p-1 sm:p-2">₪{data.revenuePerPlant.toFixed(2)}</td>
                                <td className="text-right p-1 sm:p-2">₪{data.profitPerPlant.toFixed(2)}</td>
                                <td className="text-right p-1 sm:p-2 font-semibold">₪{data.totalProfit.toFixed(2)}</td>
                              </tr>
                            ))}
                            <tr className="border-t-2 font-bold text-sm sm:text-lg">
                              <td className="p-1 sm:p-2" colSpan={7}>Total Profit</td>
                              <td className="text-right p-1 sm:p-2 text-green-600">₪{totalProfit.toFixed(2)}</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Chart */}
                  <Card className="shadow-lg border-0 bg-white/80 backdrop-blur">
                    <CardHeader className="pb-4">
                      <CardTitle className="text-lg sm:text-xl text-purple-700">השוואת רווחים</CardTitle>
                    </CardHeader>
                    <CardContent className="p-2 sm:p-6">
                      <EconomicChart economicData={economicData} />
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </div>
          </Tabs>
        </div>

        {/* Selected Plant Details */}
        {selectedPlant && (
          <Card className="shadow-lg border-2 border-blue-300 bg-blue-50/80 backdrop-blur mx-2 sm:mx-0">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg sm:text-xl text-blue-700">פרטי השתיל הנבחר</CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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
