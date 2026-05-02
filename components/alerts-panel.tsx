import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AlertTriangle } from 'lucide-react';

import { useEffect, useState } from 'react';

export function AlertsPanel() {
  const [alerts, setAlerts] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/get-latest-scan")
      .then(res => res.json())
      .then(data => {
        if (data.alerts) {
          setAlerts(data.alerts);
        }
      });
  }, []);
  const getSeverityColor = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'critical': return 'bg-[color:var(--critical)] text-white';
      case 'high': return 'bg-[color:var(--warning)] text-white';
      case 'medium': return 'bg-[color:var(--warning)]/30 text-[color:var(--warning)]';
      default: return 'bg-[color:var(--safe)]/30 text-[color:var(--safe)]';
    }
  };

  const getBorderColor = (severity: string) => {
    switch (severity.toLowerCase()) {
      case 'critical': return 'border-l-4 border-l-[color:var(--critical)]';
      case 'high': return 'border-l-4 border-l-[color:var(--warning)]';
      case 'medium': return 'border-l-4 border-l-[color:var(--warning)]/50';
      default: return 'border-l-4 border-l-[color:var(--safe)]/50';
    }
  };

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-[color:var(--critical)]" />
          Recent Alerts
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-96">
          <div className="space-y-2 pr-4">
            {alerts.map((alert, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-lg bg-secondary/30 ${getBorderColor(alert.severity || "low")} hover:bg-secondary/50 transition-colors`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">{alert.title || alert.message}</p>
                    <p className="text-xs text-muted-foreground mt-1">{new Date(alert.createdAt || Date.now()).toLocaleTimeString()}</p>
                  </div>
                  <Badge className={`capitalize flex-shrink-0 ${getSeverityColor(alert.severity || "low")}`}>
                    {alert.severity}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
