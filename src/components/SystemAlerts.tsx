
import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Bell, CheckCircle, XCircle, Clock } from 'lucide-react';

interface PlantData {
  id: string;
  variety: 'Titan' | 'Biloxi';
  rowIndex: number;
  colIndex: number;
}

interface SystemAlert {
  id: string;
  type: 'irrigation' | 'sensor' | 'nutrition' | 'system';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  location?: { row: number; col: number };
  variety?: 'Titan' | 'Biloxi';
  timestamp: Date;
  status: 'active' | 'acknowledged' | 'resolved';
}

interface SystemAlertsProps {
  plants: PlantData[];
  totalPlants: number;
}

const SystemAlerts: React.FC<SystemAlertsProps> = ({ plants, totalPlants }) => {
  const [filter, setFilter] = useState<'all' | 'active' | 'critical'>('active');

  // Generate realistic alerts based on plant configuration
  const systemAlerts = useMemo(() => {
    const alerts: SystemAlert[] = [];
    const titanCount = plants.filter(p => p.variety === 'Titan').length;
    const biloxiCount = plants.filter(p => p.variety === 'Biloxi').length;
    
    // Generate some sample alerts based on plant distribution
    if (biloxiCount > 0) {
      alerts.push({
        id: 'alert-1',
        type: 'sensor',
        severity: 'high',
        title: 'pH נמוך באזור בילוקסי',
        description: `pH ירד ל-4.8 בשורה 2. טווח מומלץ לבילוקסי: 5.0-5.5`,
        location: { row: 1, col: 10 },
        variety: 'Biloxi',
        timestamp: new Date(Date.now() - 15 * 60 * 1000),
        status: 'active'
      });
    }
    
    if (titanCount > 0) {
      alerts.push({
        id: 'alert-2',
        type: 'irrigation',
        severity: 'medium',
        title: 'לחץ נמוך באזור טיטאן',
        description: `לחץ מים ירד ל-1.2 בר באזור השקיה 2. בדוק מסנני השקיה`,
        location: { row: 7, col: 15 },
        variety: 'Titan',
        timestamp: new Date(Date.now() - 45 * 60 * 1000),
        status: 'active'
      });
    }
    
    // System-wide alerts
    alerts.push({
      id: 'alert-3',
      type: 'nutrition',
      severity: 'low',
      title: 'מיכל דשן A נמוך',
      description: 'מיכל דשן A (NPK) ב-15% מהקיבולת. יש לבצע מילוי בקרוב',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
      status: 'active'
    });
    
    if (totalPlants > 150) {
      alerts.push({
        id: 'alert-4',
        type: 'system',
        severity: 'critical',
        title: 'תקלה בחיישן ראשי',
        description: 'חיישן זרימה ראשי לא מגיב. בדוק חיבורים וסוללה',
        timestamp: new Date(Date.now() - 10 * 60 * 1000),
        status: 'active'
      });
    }
    
    // Add resolved alert example
    alerts.push({
      id: 'alert-5',
      type: 'irrigation',
      severity: 'medium',
      title: 'השקיה הושלמה',
      description: 'אזור השקיה 1 הושלם בהצלחה - 25 דקות, 450 ליטר',
      timestamp: new Date(Date.now() - 30 * 60 * 1000),
      status: 'resolved'
    });
    
    return alerts;
  }, [plants, totalPlants]);

  const filteredAlerts = systemAlerts.filter(alert => {
    switch (filter) {
      case 'active':
        return alert.status === 'active';
      case 'critical':
        return alert.severity === 'critical' || alert.severity === 'high';
      default:
        return true;
    }
  });

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-300';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'low': return 'bg-blue-100 text-blue-800 border-blue-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return <XCircle className="w-4 h-4" />;
      case 'high': return <AlertTriangle className="w-4 h-4" />;
      case 'medium': return <Bell className="w-4 h-4" />;
      case 'low': return <Clock className="w-4 h-4" />;
      default: return <Bell className="w-4 h-4" />;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'resolved': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'acknowledged': return <Clock className="w-4 h-4 text-blue-600" />;
      default: return <AlertTriangle className="w-4 h-4 text-red-600" />;
    }
  };

  const handleAcknowledge = (alertId: string) => {
    console.log(`Acknowledging alert: ${alertId}`);
    // In real app, this would update the alert status
  };

  const criticalCount = systemAlerts.filter(a => a.severity === 'critical' && a.status === 'active').length;
  const activeCount = systemAlerts.filter(a => a.status === 'active').length;

  return (
    <Card className="shadow-lg border-0 bg-white/80 backdrop-blur">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg sm:text-xl text-red-700 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5" />
          התראות מערכת
          {activeCount > 0 && (
            <Badge variant="destructive" className="ml-2">
              {activeCount}
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Alert Summary */}
        <div className="grid grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">{criticalCount}</div>
            <div className="text-sm text-gray-600">קריטיות</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">{activeCount}</div>
            <div className="text-sm text-gray-600">פעילות</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {systemAlerts.filter(a => a.status === 'resolved').length}
            </div>
            <div className="text-sm text-gray-600">נפתרו</div>
          </div>
        </div>

        {/* Filter Buttons */}
        <div className="flex gap-2">
          <Button
            variant={filter === 'all' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter('all')}
          >
            הכל ({systemAlerts.length})
          </Button>
          <Button
            variant={filter === 'active' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter('active')}
          >
            פעילות ({activeCount})
          </Button>
          <Button
            variant={filter === 'critical' ? 'default' : 'outline'}  
            size="sm"
            onClick={() => setFilter('critical')}
          >
            קריטיות ({criticalCount})
          </Button>
        </div>

        {/* Alerts List */}
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {filteredAlerts.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <CheckCircle className="w-12 h-12 mx-auto mb-2 text-green-500" />
              <div>אין התראות פעילות</div>
            </div>
          ) : (
            filteredAlerts.map((alert) => (
              <div
                key={alert.id}
                className={`p-4 border rounded-lg ${getSeverityColor(alert.severity)} ${
                  alert.status === 'resolved' ? 'opacity-60' : ''
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="flex items-center gap-2">
                      {getSeverityIcon(alert.severity)}
                      {getStatusIcon(alert.status)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold">{alert.title}</h4>
                        <Badge variant="outline" className="text-xs">
                          {alert.type}
                        </Badge>
                        {alert.variety && (
                          <Badge variant={alert.variety === 'Titan' ? 'default' : 'secondary'} className="text-xs">
                            {alert.variety}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm mb-2">{alert.description}</p>
                      <div className="flex items-center gap-4 text-xs text-gray-600">
                        <span>{alert.timestamp.toLocaleString('he-IL')}</span>
                        {alert.location && (
                          <span>שורה {alert.location.row + 1}, עמודה {alert.location.col + 1}</span>
                        )}
                      </div>
                    </div>
                  </div>
                  {alert.status === 'active' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleAcknowledge(alert.id)}
                    >
                      אשר
                    </Button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default SystemAlerts;
