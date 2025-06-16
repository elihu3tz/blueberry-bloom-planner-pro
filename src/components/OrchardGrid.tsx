
import React from 'react';

interface PlantData {
  id: string;
  variety: 'Titan' | 'Biloxi';
  x: number;
  z: number;
  rowIndex: number;
  colIndex: number;
}

interface OrchardGridProps {
  plants: PlantData[];
  onPlantClick: (plant: PlantData) => void;
  selectedPlant: PlantData | null;
}

const OrchardGrid: React.FC<OrchardGridProps> = ({ plants, onPlantClick, selectedPlant }) => {
  // Find grid bounds for scaling
  const maxX = Math.max(...plants.map(p => p.x)) + 1;
  const maxZ = Math.max(...plants.map(p => p.z)) + 1;
  const minX = Math.min(...plants.map(p => p.x)) - 1;
  const minZ = Math.min(...plants.map(p => p.z)) - 1;

  const gridWidth = maxX - minX;
  const gridHeight = maxZ - minZ;

  // Calculate scale to fit container
  const containerSize = 400;
  const scale = Math.min(containerSize / gridWidth, containerSize / gridHeight) * 0.8;

  return (
    <div className="flex flex-col items-center space-y-4">
      <div 
        className="relative border-2 border-gray-300 rounded-lg bg-gradient-to-br from-green-100 to-green-200"
        style={{
          width: `${containerSize}px`,
          height: `${containerSize * (gridHeight / gridWidth)}px`,
          minHeight: '300px'
        }}
      >
        {/* Grid lines */}
        <svg className="absolute inset-0 w-full h-full opacity-30">
          {Array.from({ length: Math.ceil(gridWidth) + 1 }, (_, i) => (
            <line
              key={`v-${i}`}
              x1={`${((i * scale) / containerSize) * 100}%`}
              y1="0%"
              x2={`${((i * scale) / containerSize) * 100}%`}
              y2="100%"
              stroke="#94a3b8"
              strokeWidth="1"
            />
          ))}
          {Array.from({ length: Math.ceil(gridHeight) + 1 }, (_, i) => (
            <line
              key={`h-${i}`}
              x1="0%"
              y1={`${((i * scale) / (containerSize * (gridHeight / gridWidth))) * 100}%`}
              x2="100%"
              y2={`${((i * scale) / (containerSize * (gridHeight / gridWidth))) * 100}%`}
              stroke="#94a3b8"
              strokeWidth="1"
            />
          ))}
        </svg>

        {/* Plants */}
        {plants.map((plant) => {
          const x = ((plant.x - minX) * scale);
          const z = ((plant.z - minZ) * scale);
          const isSelected = selectedPlant?.id === plant.id;
          
          return (
            <div
              key={plant.id}
              className={`absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-200 ${
                isSelected 
                  ? 'scale-125 z-10' 
                  : 'hover:scale-110 hover:z-10'
              }`}
              style={{
                left: `${x}px`,
                top: `${z}px`,
              }}
              onClick={() => onPlantClick(plant)}
            >
              <div
                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold shadow-lg ${
                  plant.variety === 'Titan'
                    ? isSelected
                      ? 'bg-blue-600 border-blue-800 text-white'
                      : 'bg-blue-500 border-blue-700 text-white hover:bg-blue-600'
                    : isSelected
                      ? 'bg-green-600 border-green-800 text-white'
                      : 'bg-green-500 border-green-700 text-white hover:bg-green-600'
                }`}
                title={`${plant.id} - ${plant.variety} (${plant.x.toFixed(1)}, ${plant.z.toFixed(1)})`}
              >
                {plant.variety === 'Titan' ? 'T' : 'B'}
              </div>
              
              {/* Plant ID label */}
              <div className={`absolute top-7 left-1/2 transform -translate-x-1/2 text-xs font-semibold px-1 py-0.5 rounded ${
                plant.variety === 'Titan' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
              } ${isSelected ? 'block' : 'hidden group-hover:block'}`}>
                {plant.id}
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend and Coordinates */}
      <div className="flex flex-col items-center space-y-2">
        <div className="flex items-center space-x-4 text-sm">
          <div className="flex items-center space-x-1">
            <div className="w-4 h-4 bg-blue-500 rounded-full border border-blue-700"></div>
            <span>Titan</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-4 h-4 bg-green-500 rounded-full border border-green-700"></div>
            <span>Biloxi</span>
          </div>
        </div>
        
        <div className="text-xs text-gray-600 text-center">
          <div>Spacing: 1.0m × 1.0m</div>
          <div>Coordinates shown on hover • Click plant for details</div>
        </div>
      </div>
    </div>
  );
};

export default OrchardGrid;
