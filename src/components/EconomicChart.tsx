
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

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

interface EconomicChartProps {
  economicData: EconomicData[];
}

const EconomicChart: React.FC<EconomicChartProps> = ({ economicData }) => {
  const barData = economicData.map(data => ({
    variety: data.variety,
    'Profit per Plant': data.profitPerPlant,
    'Total Profit': data.totalProfit / 100, // Scale down for better visualization
    'Revenue per Plant': data.revenuePerPlant,
  }));

  const pieData = economicData.map(data => ({
    name: data.variety,
    value: data.totalProfit,
    count: data.plantCount,
  }));

  const COLORS = {
    Titan: '#3b82f6',
    Biloxi: '#10b981'
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-300 rounded-lg shadow-lg">
          <p className="font-semibold">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.dataKey === 'Total Profit' 
                ? `${entry.dataKey}: ₪${(entry.value * 100).toFixed(2)}`
                : `${entry.dataKey}: ₪${entry.value.toFixed(2)}`
              }
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const PieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 border border-gray-300 rounded-lg shadow-lg">
          <p className="font-semibold">{data.name}</p>
          <p>Total Profit: ₪{data.value.toFixed(2)}</p>
          <p>Plant Count: {data.count}</p>
          <p>Percentage: {((data.value / pieData.reduce((sum, item) => sum + item.value, 0)) * 100).toFixed(1)}%</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Bar Chart */}
      <div>
        <h4 className="text-sm font-semibold mb-3 text-gray-700">Profit Analysis</h4>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={barData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="variety" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="Profit per Plant" fill="#8b5cf6" radius={[2, 2, 0, 0]} />
            <Bar dataKey="Revenue per Plant" fill="#06b6d4" radius={[2, 2, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Pie Chart */}
      <div>
        <h4 className="text-sm font-semibold mb-3 text-gray-700">Total Profit Distribution</h4>
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              innerRadius={40}
              outerRadius={80}
              paddingAngle={5}
              dataKey="value"
            >
              {pieData.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={COLORS[entry.name as keyof typeof COLORS]} 
                />
              ))}
            </Pie>
            <Tooltip content={<PieTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        
        {/* Legend */}
        <div className="flex justify-center space-x-4 mt-2">
          {pieData.map((entry, index) => (
            <div key={entry.name} className="flex items-center space-x-1 text-sm">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: COLORS[entry.name as keyof typeof COLORS] }}
              ></div>
              <span>{entry.name}: ₪{entry.value.toFixed(0)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default EconomicChart;
