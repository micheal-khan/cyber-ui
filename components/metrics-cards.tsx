import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Globe, Network, AlertTriangle, Zap } from 'lucide-react';

import { useEffect, useState } from "react";

export function MetricsCards() {
  const [stats, setStats] = useState({
    totalScans: 0,
    openPorts: 0,
    activeAlerts: 0,
    avgRisk: 0,
  });

  useEffect(() => {
    fetch("/api/get-scans")
      .then(res => res.json())
      .then(data => {
        if (data.scans) {
          const scans = data.scans;
          setStats({
            totalScans: data.totalScans || 0,
            openPorts: scans.reduce((acc: number, s: any) => acc + (s.portsCount || 0), 0),
            activeAlerts: scans.reduce((acc: number, s: any) => acc + (s.issues || 0), 0),
            avgRisk: scans.length ? Math.round(scans.reduce((acc: number, s: any) => acc + (s.riskScore || 0), 0) / scans.length) : 0,
          });
        }
      });
  }, []);

  const metrics = [
    {
      title: 'Total Scans',
      value: stats.totalScans.toString(),
      icon: Globe,
      color: 'text-[color:var(--cyber-blue)]',
      bgColor: 'bg-[color:var(--cyber-blue)]/10',
    },
    {
      title: 'Vulnerabilities Found',
      value: stats.activeAlerts.toString(),
      icon: AlertTriangle,
      color: 'text-[color:var(--critical)]',
      bgColor: 'bg-[color:var(--critical)]/10',
    },
    {
      title: 'Avg. Risk Score',
      value: stats.avgRisk.toString(),
      subtitle: 'Average across all scans',
      icon: Zap,
      color: 'text-[color:var(--warning)]',
      bgColor: 'bg-[color:var(--warning)]/10',
      progress: stats.avgRisk,
    },
    {
      title: 'System Status',
      value: 'Online',
      icon: Network,
      color: 'text-green-500',
      bgColor: 'bg-green-500/10',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {metrics.map((metric, idx) => {
        const Icon = metric.icon;
        return (
          <Card key={idx} className="border-border bg-card hover:border-[color:var(--cyber-blue)]/50 transition-colors">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {metric.title}
              </CardTitle>
              <div className={`p-2 rounded-lg ${metric.bgColor}`}>
                <Icon className={`h-4 w-4 ${metric.color}`} />
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="text-3xl font-bold text-foreground">{metric.value}</div>
              {metric.subtitle && (
                <p className="text-xs text-muted-foreground">{metric.subtitle}</p>
              )}
              {metric.progress !== undefined && (
                <div className="space-y-2">
                  <Progress value={metric.progress} className="h-2" />
                  <p className="text-xs text-muted-foreground">{metric.progress}% risk exposure</p>
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
