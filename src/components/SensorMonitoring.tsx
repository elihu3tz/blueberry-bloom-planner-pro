
import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, Thermometer, Droplets, Zap, Beaker } from 'lucide-react';

interface PlantData {
  id: string;
  variety: 'Titan' | 'Biloxi';
  rowIndex: number;
  colIndex: number;
}

interface SensorReading {
  id: string;
  type: 'moisture' | 'pH' | 'EC' | 'temperature';
  location: { row: number; col: number };
  value: number;
  unit: string;
  status: 'normal' | 'warning' | 'critical';
  lastUpdate: Date;
}

interface SensorMonitoringProps {
  plants: PlantData[];
  totalPlants: number;
}

const SensorMonitoring: React.FC<SensorMonitoringProps> = ({ plants, totalPlants }) => {
  // Generate sensor readings based on plant distribution
  const sensorReadings = useMemo(() => {
    const titanPlants = plants.filter(p => p.variety === 'Titan');
    const biloxiPlants = plants.filter(p => p.variety === 'Biloxi');
    
    const readings: SensorReading[] = [];
    
    // Calculate number of sensors based on plant count (1 sensor per 25 plants)
    const sensorsNeeded = Math.max(2, Math.ceil(totalPlants / 25));
    
    // Distribute sensors across the orchard
    for (let i = 0; i < sensorsNeeded; i++) {
      const plantIndex = Math.floor((i * totalPlants) / sensorsNeeded);
      const plant = plants[plantIndex];
      
      if (plant) {
        // Determine expected ranges based on variety
        const variety = plant.variety;
        const baseValues = {
          Titan: { pH: 5.5, EC: 1.5, moisture: 50, temp: 22 },
          Biloxi: { pH: 5.2, EC: 1.3, moisture: 45, temp: 22 }
        };
        
        const base = baseValues[variety];
        
        // Add moisture sensor
        readings.push({
          id: `moisture-${i}`,
          type: 'moisture',
          location: { row: plant.rowIndex, col: plant.colIndex },
          value: base.moisture + (Math.random() - 0.5) * 20,
          unit: '%',
          status: 'normal',
          lastUpdate: new Date()
        });
        
        // Add pH sensor
        readings.push({
          id: `ph-${i}`,
          type: 'pH',
          location: { row: plant.rowIndex, col: plant.colIndex },
          value: base.pH + (Math.random() - 0.5) * 0.6,
          unit: '',
          status: 'normal',
          lastUpdate: new Date()
        });
        
        // Add EC sensor
        readings.push({
          id: `ec-${i}`,
          type: 'EC',
          location: { row: plant.rowIndex, col: plant.colIndex },
          value: base.EC + (Math.random() - 0.5) * 0.4,
          unit: 'dS/m',
          status: 'normal',
          lastUpdate: new Date()
        });
      }
    }
    
    // Add temperature sensors (fewer, environmental)
    const tempSensors = Math.max(2, Math.ceil(totalPlants / 50));
    for (let i = 0; i < tempSensors; i++) {
      readings.push({
        id: `temp-${i}`,
        type: 'temperature',
        location: { row: Math.floor(i * 10 / tempSensors), col: 10 },
        value: 22 + (Math.random() - 0.5) * 8,
        unit: '°C',
        status: 'normal',
        lastUpdate: new Date()
      });
    }
    
    // Update status based on values
    return readings.map(reading => {
      let status: 'normal' | 'warning' | 'critical' = 'normal';
      
      switch (reading.type) {
        case 'moisture':
          if (reading.value < 25 || reading.value > 70) status = 'critical';
          else if (reading.value < 35 || reading.value > 60) status = 'warning';
          break;
        case 'pH':
          if (reading.value < 4.8 || reading.value > 6.2) status = 'critical';
          else if (reading.value < 5.0 || reading.value > 5.8) status = 'warning';
          break;
        case 'EC':
          if (reading.value < 0.8 || reading.value > 2.2) status = 'critical';
          else if (reading.value < 1.0 || reading.value > 2.0) status = 'warning';
          break;
        case 'temperature':
          if (reading.value < 5 || reading.value > 35) status = 'critical';
          else if (reading.value < 10 || reading.value > 30) status = 'warning';
          break;
      }
      
      return { ...reading, status };
    });
  }, [plants, totalPlants]);

  const getSensorIcon = (type: string) => {
    switch (type) {
      case 'moisture': return <Droplets className="w-4 h-4" />;
      case 'pH': return <Beaker className="w-4 h-4" />;
      case 'EC': return <Zap className="w-4 h-4" />;
      case 'temperature': return <Thermometer className="w-4 h-4" />;
      default: return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
      case 'warning': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      default: return 'text-green-600 bg-green-50 border-green-200';
    }
  };

  const criticalAlerts = sensorReadings.filter(r => r.status === 'critical');
  const warningAlerts = sensorReadings.filter(r => r.status === 'warning');

  return (
    <Card className="shadow-lg border-0 bg-white/80 backdrop-blur">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg sm:text-xl text-purple-700 flex items-center gap-2">
          <Beaker className="w-5 h-5" />
          ניטור חיישנים - Bluelab
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Alert Summary */}
        {(criticalAlerts.length > 0 || warningAlerts.length > 0) && (
          <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-5 h-5 text-orange-600" />
              <h3 className="font-semibold text-orange-800">התראות פעילות</h3>
            </div>
            <div className="space-y-1 text-sm">
              {criticalAlerts.length > 0 && (
                <div className="text-red-600">
                  🔴 {criticalAlerts.length} התראות קריטיות
                </div>
              )}
              {warningAlerts.length > 0 && (
                <div className="text-yellow-600">
                  🟡 {warningAlerts.length} אזהרות
                </div>
              )}
            </div>
          </div>
        )}

        {/* Sensor Overview */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {['moisture', 'pH', 'EC', 'temperature'].map(type => {
            const sensors = sensorReadings.filter(r => r.type === type);
            const avgValue = sensors.reduce((sum, s) => sum + s.value, 0) / sensors.length;
            
            return (
              <div key={type} className="p-3 bg-gray-50 rounded-lg text-center">
                <div className="flex items-center justify-center gap-1 mb-1">
                  {getSensorIcon(type)}
                  <span className="text-sm font-medium capitalize">{type}</span>
                </div>
                <div className="text-lg font-bold">
                  {avgValue.toFixed(type === 'pH' ? 1 : 0)}
                  <span className="text-sm text-gray-600 ml-1">
                    {sensors[0]?.unit}
                  </span>
                </div>
                <div className="text-xs text-gray-500">{sensors.length} חיישנים</div>
              </div>
            );
          })}
        </div>

        {/* Sensor Details */}
        <div className="space-y-3">
          <h4 className="font-semibold text-gray-700">קריאות חיישנים</h4>
          <div className="max-h-64 overflow-y-auto space-y-2">
            {sensorReadings.map((reading) => (
              <div
                key={reading.id}
                className={`p-3 border rounded-lg ${getStatusColor(reading.status)}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getSensorIcon(reading.type)}
                    <span className="font-medium capitalize">{reading.type}</span>
                    <Badge variant="outline" className="text-xs">
                      שורה {reading.location.row + 1}, עמודה {reading.location.col + 1}
                    </Badge>
                  </div>
                  <div className="text-right">
                    <div className="font-bold">
                      {reading.value.toFixed(reading.type === 'pH' ? 1 : 0)} {reading.unit}
                    </div>
                    <div className="text-xs opacity-75">
                      {reading.lastUpdate.toLocaleTimeString('he-IL')}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* System Status */}
        <div className="pt-4 border-t">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
            <div className="text-center">
              <div className="font-bold text-blue-600">{sensorReadings.length}</div>
              <div className="text-gray-600">חיישנים פעילים</div>
            </div>
            <div className="text-center">
              <div className="font-bold text-green-600">
                {Math.ceil(totalPlants / 25)}
              </div>
              <div className="text-gray-600">נקודות ניטור</div>
            </div>
            <div className="text-center sm:col-span-1 col-span-2">
              <div className="font-bold text-purple-600">
                {((sensorReadings.filter(r => r.status === 'normal').length / sensorReadings.length) * 100).toFixed(0)}%
              </div>
              <div className="text-gray-600">תקינות מערכת</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default SensorMonitoring;
