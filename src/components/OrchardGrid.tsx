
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
  // Fixed matrix dimensions - 10 rows × 20 columns
  const MATRIX_ROWS = 10;
  const MATRIX_COLS = 20;
  
  // Create a 1:1 ratio responsive container
  const getContainerDimensions = () => {
    if (typeof window !== 'undefined') {
      const viewportWidth = window.innerWidth;
      let baseWidth: number;
      
      if (viewportWidth < 640) {
        baseWidth = Math.min(360, viewportWidth - 32); // mobile with padding
      } else if (viewportWidth < 1024) {
        baseWidth = 500; // tablet
      } else {
        baseWidth = 600; // desktop
      }
      
      // Maintain 2:1 ratio (20 cols : 10 rows)
      const containerWidth = baseWidth;
      const containerHeight = baseWidth / 2;
      
      return { width: containerWidth, height: containerHeight };
    }
    return { width: 600, height: 300 };
  };

  const { width: containerWidth, height: containerHeight } = getContainerDimensions();
  
  // Calculate cell dimensions to maintain 1:1 aspect ratio for each cell
  const cellWidth = containerWidth / MATRIX_COLS;
  const cellHeight = containerHeight / MATRIX_ROWS;
  
  // Plant size should be proportional to cell size
  const plantSize = Math.min(cellWidth, cellHeight) * 0.7;

  return (
    <div className="flex flex-col items-center space-y-4 w-full">
      <div 
        className="relative border-3 border-amber-600 rounded-xl bg-gradient-to-br from-amber-100 via-yellow-50 to-orange-100 shadow-2xl overflow-hidden"
        style={{
          width: `${containerWidth}px`,
          height: `${containerHeight}px`,
        }}
      >
        {/* Grid lines for 10×20 matrix */}
        <svg className="absolute inset-0 w-full h-full opacity-20">
          {/* Vertical lines (21 lines for 20 columns) */}
          {Array.from({ length: MATRIX_COLS + 1 }, (_, i) => (
            <line
              key={`v-${i}`}
              x1={`${(i / MATRIX_COLS) * 100}%`}
              y1="0%"
              x2={`${(i / MATRIX_COLS) * 100}%`}
              y2="100%"
              stroke="#92400e"
              strokeWidth="1"
              strokeDasharray="2,2"
            />
          ))}
          {/* Horizontal lines (11 lines for 10 rows) */}
          {Array.from({ length: MATRIX_ROWS + 1 }, (_, i) => (
            <line
              key={`h-${i}`}
              x1="0%"
              y1={`${(i / MATRIX_ROWS) * 100}%`}
              x2="100%"
              y2={`${(i / MATRIX_ROWS) * 100}%`}
              stroke="#92400e"
              strokeWidth="1"
              strokeDasharray="2,2"
            />
          ))}
        </svg>

        {/* Plants positioned in matrix cells */}
        {plants.map((plant) => {
          // Convert plant's logical position to matrix coordinates
          const matrixRow = plant.rowIndex % MATRIX_ROWS;
          const matrixCol = plant.colIndex % MATRIX_COLS;
          
          // Calculate pixel position (center of each cell)
          const pixelX = (matrixCol + 0.5) * cellWidth;
          const pixelY = (matrixRow + 0.5) * cellHeight;
          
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
                left: `${pixelX}px`,
                top: `${pixelY}px`,
              }}
              onClick={() => onPlantClick(plant)}
            >
              {/* Flowerpot container */}
              <div className="relative flex flex-col items-center">
                {/* Irrigation droplet */}
                <div className="mb-1 opacity-70">
                  <div 
                    className="bg-blue-400 rounded-full transform rotate-45 shadow-sm"
                    style={{ 
                      width: `${Math.max(6, plantSize * 0.15)}px`, 
                      height: `${Math.max(8, plantSize * 0.2)}px` 
                    }}
                  ></div>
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
                    {Array.from({ length: Math.min(6, Math.floor(plantSize / 8)) }, (_, i) => (
                      <div
                        key={i}
                        className="bg-blue-600 rounded-full shadow-sm"
                        style={{
                          width: `${Math.max(4, plantSize * 0.1)}px`,
                          height: `${Math.max(4, plantSize * 0.1)}px`,
                          background: 'radial-gradient(circle at 30% 30%, #3b82f6, #1d4ed8)'
                        }}
                      ></div>
                    ))}
                  </div>
                  
                  {/* Variety indicator in center */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div 
                      className={`rounded-sm font-bold flex items-center justify-center text-white shadow-md ${
                        plant.variety === 'Titan' ? 'bg-yellow-500' : 'bg-blue-500'
                      }`}
                      style={{
                        width: `${Math.max(12, plantSize * 0.25)}px`,
                        height: `${Math.max(12, plantSize * 0.25)}px`,
                        fontSize: `${Math.max(8, plantSize * 0.15)}px`
                      }}
                    >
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

                {/* Variety color square */}
                <div 
                  className={`absolute -bottom-1 -right-1 border border-gray-600 shadow-sm ${
                    plant.variety === 'Titan' ? 'bg-yellow-400' : 'bg-blue-400'
                  }`}
                  style={{
                    width: `${Math.max(8, plantSize * 0.2)}px`,
                    height: `${Math.max(8, plantSize * 0.2)}px`
                  }}
                ></div>
                
                {/* Plant ID label */}
                <div 
                  className={`absolute left-1/2 transform -translate-x-1/2 font-bold px-1 py-0.5 rounded shadow-lg transition-opacity duration-200 ${
                    plant.variety === 'Titan' 
                      ? 'bg-yellow-100 text-yellow-800 border border-yellow-300' 
                      : 'bg-blue-100 text-blue-800 border border-blue-300'
                  } ${isSelected || 'opacity-0 group-hover:opacity-100'}`}
                  style={{
                    bottom: `${plantSize * -0.7}px`,
                    fontSize: `${Math.max(8, plantSize * 0.12)}px`
                  }}
                >
                  {plant.id}
                </div>

                {/* Matrix coordinates for debugging (optional) */}
                {isSelected && (
                  <div 
                    className="absolute left-1/2 transform -translate-x-1/2 text-xs bg-gray-800 text-white px-1 rounded opacity-75"
                    style={{
                      bottom: `${plantSize * -1.1}px`,
                      fontSize: `${Math.max(6, plantSize * 0.1)}px`
                    }}
                  >
                    [{matrixRow},{matrixCol}]
                  </div>
                )}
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
          <div className="font-medium">Matrix: {MATRIX_ROWS}×{MATRIX_COLS} | Spacing: 1.0m × 1.0m</div>
          <div className="hidden sm:block">Click any plant for detailed information</div>
          <div className="sm:hidden">Tap any plant for details</div>
        </div>
      </div>
    </div>
  );
};

export default OrchardGrid;
