"use client";

import { useEffect, useState } from "react";
import { Navbar } from '@/components/navbar';
import { Sidebar } from '@/components/sidebar';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AlertTriangle, AlertCircle, Info, Filter } from 'lucide-react';

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        const res = await fetch("/api/alerts");
        const data = await res.json();

        if (Array.isArray(data)) {
          setAlerts(data);
        } else {
          setAlerts([]);
        }
      } catch (err) {
        console.error(err);
        setAlerts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAlerts();
  }, []);

  const getColor = (severity: string) => {
    const s = severity.toLowerCase();

    if (s === "critical" || s === "high") return "red";
    if (s === "medium") return "yellow";
    return "blue";
  };

  const severityStats = [
    { level: 'Critical', count: alerts.filter(a => a.severity?.toLowerCase() === 'critical').length, color: 'red' },
    { level: 'High', count: alerts.filter(a => a.severity?.toLowerCase() === 'high').length, color: 'orange' },
    { level: 'Medium', count: alerts.filter(a => a.severity?.toLowerCase() === 'medium').length, color: 'yellow' },
    { level: 'Low', count: alerts.filter(a => a.severity?.toLowerCase() === 'low').length, color: 'blue' },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 bg-background p-6 overflow-auto">
          <div className="space-y-6">

            <div className="flex items-center justify-between">
              <h1 className="text-3xl font-bold text-foreground">Security Alerts</h1>
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                Filter
              </Button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {severityStats.map((stat) => (
                <Card key={stat.level} className="bg-card border-border p-4">
                  <p className="text-sm text-muted-foreground">{stat.level}</p>
                  <p className={`text-2xl font-bold ${stat.color === 'red' ? 'text-red-500' :
                    stat.color === 'orange' ? 'text-orange-500' :
                      stat.color === 'yellow' ? 'text-yellow-500' :
                        'text-blue-500'
                    }`}>
                    {stat.count}
                  </p>
                </Card>
              ))}
            </div>

            {/* Alerts */}
            {loading ? (
              <p>Loading alerts...</p>
            ) : alerts.length === 0 ? (
              <p>No alerts found</p>
            ) : (
              <div className="space-y-3">
                {alerts.map((alert) => {
                  const color = getColor(alert.severity);

                  return (
                    <Card
                      key={alert.id}
                      className={`bg-card border-l-4 p-4 ${color === 'red'
                        ? 'border-l-red-500'
                        : color === 'yellow'
                          ? 'border-l-yellow-500'
                          : 'border-l-blue-500'
                        }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3 flex-1">

                          <div className="mt-1">
                            {alert.severity === 'Critical' && <AlertTriangle className="h-5 w-5 text-red-500" />}
                            {alert.severity === 'High' && <AlertCircle className="h-5 w-5 text-red-500" />}
                            {alert.severity === 'Medium' && <AlertCircle className="h-5 w-5 text-yellow-500" />}
                            {alert.severity === 'Low' && <Info className="h-5 w-5 text-blue-500" />}
                          </div>

                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-semibold text-foreground">{alert.title}</h3>
                              <Badge variant="outline">{alert.severity}</Badge>
                            </div>

                            <p className="text-sm text-muted-foreground mb-2">
                              {alert.description}
                            </p>

                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                              <span className="font-mono">{alert.source}</span>
                              <span>{alert.timestamp}</span>
                              <Badge variant="outline">{alert.category}</Badge>
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Button variant="ghost" size="sm">View</Button>
                          <Button variant="ghost" size="sm">Dismiss</Button>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}

          </div>
        </main>
      </div>
    </div>
  );
}