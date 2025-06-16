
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

  // Responsive container size
  const getContainerSize = () => {
    if (typeof window !== 'undefined') {
      if (window.innerWidth < 640) return 280; // mobile
      if (window.innerWidth < 1024) return 350; // tablet
      return 450; // desktop
    }
    return 450;
  };

  const containerSize = getContainerSize();
  const scale = Math.min(containerSize / gridWidth, containerSize / gridHeight) * 0.75;
  const plantSize = Math.max(32, Math.min(48, scale * 0.8)); // Responsive plant size

  return (
    <div className="flex flex-col items-center space-y-4 w-full">
      <div 
        className="relative border-3 border-amber-600 rounded-xl bg-gradient-to-br from-amber-100 via-yellow-50 to-orange-100 shadow-2xl"
        style={{
          width: `${containerSize}px`,
          height: `${containerSize * (gridHeight / gridWidth)}px`,
          minHeight: '280px'
        }}
      >
        {/* Grid lines - subtle soil texture */}
        <svg className="absolute inset-0 w-full h-full opacity-20">
          {Array.from({ length: Math.ceil(gridWidth) + 1 }, (_, i) => (
            <line
              key={`v-${i}`}
              x1={`${((i * scale) / containerSize) * 100}%`}
              y1="0%"
              x2={`${((i * scale) / containerSize) * 100}%`}
              y2="100%"
              stroke="#92400e"
              strokeWidth="1"
              strokeDasharray="2,2"
            />
          ))}
          {Array.from({ length: Math.ceil(gridHeight) + 1 }, (_, i) => (
            <line
              key={`h-${i}`}
              x1="0%"
              y1={`${((i * scale) / (containerSize * (gridHeight / gridWidth))) * 100}%`}
              x2="100%"
              y2={`${((i * scale) / (containerSize * (gridHeight / gridWidth))) * 100}%`}
              stroke="#92400e"
              strokeWidth="1"
              strokeDasharray="2,2"
            />
          ))}
        </svg>

        {/* Plants with flowerpot design */}
        {plants.map((plant) => {
          const x = ((plant.x - minX) * scale);
          const z = ((plant.z - minZ) * scale);
          const isSelected = selectedPlant?.id === plant.id;
          
          return (
            <div
              key={plant.id}
              className={`absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-300 group ${
                isSelected 
                  ? 'scale-110 z-20' 
                  : 'hover:scale-105 hover:z-10'
              }`}
              style={{
                left: `${x}px`,
                top: `${z}px`,
              }}
              onClick={() => onPlantClick(plant)}
            >
              {/* Flowerpot container */}
              <div className="relative flex flex-col items-center">
                {/* Irrigation droplet */}
                <div className="mb-1 opacity-70">
                  <div className="w-2 h-3 bg-blue-400 rounded-full transform rotate-45 shadow-sm"></div>
                </div>
                
                {/* Blueberry bush */}
                <div 
                  className={`relative rounded-full shadow-lg border-2 transition-all duration-200 ${
                    isSelected 
                      ? 'border-white shadow-xl' 
                      : 'border-green-600 group-hover:border-green-500'
                  }`}
                  style={{ 
                    width: `${plantSize}px`, 
                    height: `${plantSize}px`,
                    background: 'radial-gradient(circle at 30% 30%, #22c55e, #16a34a, #15803d)'
                  }}
                >
                  {/* Blueberries */}
                  <div className="absolute inset-1 flex flex-wrap justify-center items-center gap-0.5">
                    {Array.from({ length: 6 }, (_, i) => (
                      <div
                        key={i}
                        className="w-1.5 h-1.5 bg-blue-600 rounded-full shadow-sm"
                        style={{
                          background: 'radial-gradient(circle at 30% 30%, #3b82f6, #1d4ed8)'
                        }}
                      ></div>
                    ))}
                  </div>
                  
                  {/* Variety indicator in center */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className={`w-3 h-3 rounded-sm font-bold text-xs flex items-center justify-center text-white shadow-md ${
                      plant.variety === 'Titan' ? 'bg-yellow-500' : 'bg-blue-500'
                    }`}>
                      {plant.variety === 'Titan' ? 'T' : 'B'}
                    </div>
                  </div>
                </div>

                {/* Flowerpot base */}
                <div 
                  className="bg-gradient-to-b from-amber-600 to-amber-800 rounded-b-lg shadow-md border border-amber-700"
                  style={{ 
                    width: `${plantSize * 0.8}px`, 
                    height: `${plantSize * 0.3}px`,
                    marginTop: '-2px'
                  }}
                ></div>

                {/* Variety color square (like in reference image) */}
                <div 
                  className={`absolute -bottom-1 -right-1 w-3 h-3 border border-gray-600 shadow-sm ${
                    plant.variety === 'Titan' ? 'bg-yellow-400' : 'bg-blue-400'
                  }`}
                  style={{
                    width: `${Math.max(12, plantSize * 0.25)}px`,
                    height: `${Math.max(12, plantSize * 0.25)}px`
                  }}
                ></div>
                
                {/* Plant ID label - only show on selection or hover */}
                <div className={`absolute -bottom-8 left-1/2 transform -translate-x-1/2 text-xs font-bold px-2 py-1 rounded shadow-lg transition-opacity duration-200 ${
                  plant.variety === 'Titan' 
                    ? 'bg-yellow-100 text-yellow-800 border border-yellow-300' 
                    : 'bg-blue-100 text-blue-800 border border-blue-300'
                } ${isSelected || 'opacity-0 group-hover:opacity-100'}`}>
                  {plant.id}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend and Coordinates - Mobile responsive */}
      <div className="flex flex-col items-center space-y-3 px-4">
        <div className="flex items-center space-x-4 sm:space-x-6 text-sm flex-wrap justify-center gap-2">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-yellow-400 border border-gray-600 shadow-sm"></div>
            <span className="font-medium">Titan</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-blue-400 border border-gray-600 shadow-sm"></div>
            <span className="font-medium">Biloxi</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-3 bg-blue-400 rounded-full transform rotate-45"></div>
            <span className="text-xs text-gray-600">Irrigation</span>
          </div>
        </div>
        
        <div className="text-xs text-gray-600 text-center space-y-1">
          <div className="font-medium">Spacing: 1.0m × 1.0m</div>
          <div className="hidden sm:block">Click any plant for detailed information</div>
          <div className="sm:hidden">Tap any plant for details</div>
        </div>
      </div>
    </div>
  );
};

export default OrchardGrid;
