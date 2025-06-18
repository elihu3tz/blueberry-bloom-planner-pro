
import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Droplets, Clock, Gauge } from 'lucide-react';

interface PlantData {
  id: string;
  variety: 'Titan' | 'Biloxi';
  rowIndex: number;
  colIndex: number;
}

interface IrrigationZone {
  id: string;
  name: string;
  variety: 'Titan' | 'Biloxi';
  plantCount: number;
  rows: number[];
  status: 'active' | 'inactive' | 'scheduled';
  duration: number; // minutes
  pressure: number; // bar
  flowRate: number; // L/min
}

interface IrrigationControlProps {
  plants: PlantData[];
  totalPlants: number;
}

const IrrigationControl: React.FC<IrrigationControlProps> = ({ plants, totalPlants }) => {
  const [activeZone, setActiveZone] = useState<string | null>(null);
  
  // Calculate irrigation zones based on plant distribution
  const irrigationZones = useMemo(() => {
    const titanPlants = plants.filter(p => p.variety === 'Titan');
    const biloxiPlants = plants.filter(p => p.variety === 'Biloxi');
    
    const zones: IrrigationZone[] = [];
    
    // Create Biloxi zone if there are Biloxi plants
    if (biloxiPlants.length > 0) {
      const biloxiRows = [...new Set(biloxiPlants.map(p => p.rowIndex))].sort();
      zones.push({
        id: 'zone-biloxi',
        name: 'אזור בילוקסי',
        variety: 'Biloxi',
        plantCount: biloxiPlants.length,
        rows: biloxiRows,
        status: 'inactive',
        duration: 15,
        pressure: 1.5,
        flowRate: biloxiPlants.length * 2 // 2L/min per plant
      });
    }
    
    // Create Titan zone if there are Titan plants
    if (titanPlants.length > 0) {
      const titanRows = [...new Set(titanPlants.map(p => p.rowIndex))].sort();
      zones.push({
        id: 'zone-titan',
        name: 'אזור טיטאן',
        variety: 'Titan',
        plantCount: titanPlants.length,
        rows: titanRows,
        status: 'inactive',
        duration: 20,
        pressure: 1.8,
        flowRate: titanPlants.length * 2.2 // 2.2L/min per plant
      });
    }
    
    return zones;
  }, [plants]);

  const handleZoneControl = (zoneId: string, action: 'start' | 'stop') => {
    if (action === 'start') {
      setActiveZone(zoneId);
      console.log(`Starting irrigation for zone: ${zoneId}`);
    } else {
      setActiveZone(null);
      console.log(`Stopping irrigation for zone: ${zoneId}`);
    }
  };

  const getZoneStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'scheduled': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <Card className="shadow-lg border-0 bg-white/80 backdrop-blur">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg sm:text-xl text-blue-700 flex items-center gap-2">
          <Droplets className="w-5 h-5" />
          בקרת השקיה - Netafim
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* System Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-blue-50 rounded-lg">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{irrigationZones.length}</div>
            <div className="text-sm text-gray-600">אזורי השקיה</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{totalPlants}</div>
            <div className="text-sm text-gray-600">נקודות השקיה</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">
              {irrigationZones.reduce((sum, zone) => sum + zone.flowRate, 0).toFixed(0)}
            </div>
            <div className="text-sm text-gray-600">ל"ד/דקה כולל</div>
          </div>
        </div>

        {/* Zone Controls */}
        <div className="space-y-4">
          {irrigationZones.map((zone) => (
            <div key={zone.id} className={`border-2 rounded-lg p-4 ${
              activeZone === zone.id ? 'border-green-400 bg-green-50' : 'border-gray-200'
            }`}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <Badge variant={zone.variety === 'Titan' ? 'default' : 'secondary'} className="text-sm">
                    {zone.variety}
                  </Badge>
                  <h3 className="font-semibold text-lg">{zone.name}</h3>
                  <div className={`w-3 h-3 rounded-full ${getZoneStatusColor(
                    activeZone === zone.id ? 'active' : zone.status
                  )}`}></div>
                </div>
                <div className="flex gap-2">
                  {activeZone === zone.id ? (
                    <Button 
                      variant="destructive" 
                      size="sm"
                      onClick={() => handleZoneControl(zone.id, 'stop')}
                    >
                      עצור
                    </Button>
                  ) : (
                    <Button 
                      variant="default" 
                      size="sm"
                      onClick={() => handleZoneControl(zone.id, 'start')}
                    >
                      הפעל
                    </Button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                <div>
                  <Label className="text-xs text-gray-600">שתילים</Label>
                  <div className="font-semibold">{zone.plantCount}</div>
                </div>
                <div>
                  <Label className="text-xs text-gray-600">שורות</Label>
                  <div className="font-semibold">{zone.rows.join(', ')}</div>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4 text-blue-500" />
                  <div>
                    <Label className="text-xs text-gray-600">זמן</Label>
                    <div className="font-semibold">{zone.duration} דק'</div>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Gauge className="w-4 h-4 text-purple-500" />
                  <div>
                    <Label className="text-xs text-gray-600">לחץ</Label>
                    <div className="font-semibold">{zone.pressure} בר</div>
                  </div>
                </div>
              </div>

              {/* Zone-specific settings */}
              <div className="mt-4 space-y-3">
                <div>
                  <Label className="text-sm">משך השקיה (דקות): {zone.duration}</Label>
                  <Slider
                    value={[zone.duration]}
                    onValueChange={(value) => {
                      // Update zone duration - in real app this would update state
                      console.log(`Zone ${zone.id} duration: ${value[0]} minutes`);
                    }}
                    max={60}
                    min={5}
                    step={5}
                    className="mt-2"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="flex gap-2 pt-4 border-t">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => console.log('Starting all zones')}
            disabled={activeZone !== null}
          >
            הפעל הכל
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setActiveZone(null)}
            disabled={activeZone === null}
          >
            עצור הכל
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default IrrigationControl;
