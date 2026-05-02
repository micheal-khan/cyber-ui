'use client';

import { Navbar } from '@/components/navbar';
import { Sidebar } from '@/components/sidebar';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Activity, Wifi, Users, Server } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

import { useEffect, useState } from 'react';

export default function MonitoringPage() {
  const [stats, setStats] = useState({
    scannedHosts: 0,
    openPorts: 0,
    totalAlerts: 0,
    latestScanTime: 'Never',
  });

  useEffect(() => {
    fetch('/api/get-scans')
      .then(res => res.json())
      .then(data => {
        if (data.scans) {
          const scans = data.scans;
          setStats({
            scannedHosts: data.totalScans || 0,
            openPorts: scans.reduce((acc: number, s: any) => acc + (s.portsCount || 0), 0),
            totalAlerts: scans.reduce((acc: number, s: any) => acc + (s.issues || 0), 0),
            latestScanTime: scans[0]?.startTime || 'Never',
          });
        }
      });
  }, []);
  const networkData = [
    { time: '00:00', packets: 2400, bytes: 9600 },
    { time: '12:00', packets: 3908, bytes: 15008 },
    { time: '23:59', packets: 4300, bytes: 17200 },
  ];

  const protocolData = [
    { name: 'TCP', value: 45, color: 'oklch(0.5 0.2 265)' },
    { name: 'UDP', value: 30, color: 'oklch(0.6 0.15 80)' },
  ];

  const activeConnections = [
    { id: 1, source: '192.168.1.50', destination: '8.8.8.8', protocol: 'TCP', status: 'Active', packets: 1245 },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 bg-background p-6 overflow-auto">
          <div className="space-y-6">
            <h1 className="text-3xl font-bold text-foreground">Live Network Monitoring</h1>

            {/* Status Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card className="bg-card border-border p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Scanned Hosts</p>
                    <p className="text-2xl font-bold text-[color:var(--cyber-blue)]">{stats.scannedHosts}</p>
                  </div>
                  <Wifi className="h-8 w-8 text-[color:var(--cyber-blue)]" />
                </div>
              </Card>
              <Card className="bg-card border-border p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Open Ports</p>
                    <p className="text-2xl font-bold text-red-500">{stats.openPorts}</p>
                  </div>
                  <Server className="h-8 w-8 text-red-500" />
                </div>
              </Card>
              <Card className="bg-card border-border p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Active Alerts</p>
                    <p className="text-2xl font-bold text-yellow-500">{stats.totalAlerts}</p>
                  </div>
                  <Activity className="h-8 w-8 text-yellow-500" />
                </div>
              </Card>
              <Card className="bg-card border-border p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Last Scan</p>
                    <p className="text-xl font-bold text-[color:var(--cyber-blue)]">{stats.latestScanTime}</p>
                  </div>
                  <Users className="h-8 w-8 text-[color:var(--cyber-blue)]" />
                </div>
              </Card>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <Card className="bg-card border-border p-6">
                  <h3 className="text-lg font-semibold text-foreground mb-4">Network Traffic</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={networkData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                      <XAxis dataKey="time" stroke="var(--muted-foreground)" />
                      <YAxis stroke="var(--muted-foreground)" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--card)',
                          border: '1px solid var(--border)',
                          borderRadius: '0.5rem',
                        }}
                        labelStyle={{ color: 'var(--foreground)' }}
                      />
                      <Legend />
                      <Line type="monotone" dataKey="packets" stroke="oklch(0.5 0.2 265)" strokeWidth={2} dot={false} />
                      <Line type="monotone" dataKey="bytes" stroke="oklch(0.6 0.15 80)" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </Card>
              </div>

              <Card className="bg-card border-border p-6">
                <h3 className="text-lg font-semibold text-foreground mb-4">Protocol Distribution</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie data={protocolData} cx="50%" cy="50%" labelLine={false} label={({ name, value }) => `${name} ${value}%`} outerRadius={80} dataKey="value">
                      {protocolData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--card)',
                        border: '1px solid var(--border)',
                        borderRadius: '0.5rem',
                      }}
                      labelStyle={{ color: 'var(--foreground)' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </Card>
            </div>

            {/* Active Connections Table */}
            <Card className="bg-card border-border p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Active Connections</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-4 text-muted-foreground font-medium">Source</th>
                      <th className="text-left py-3 px-4 text-muted-foreground font-medium">Destination</th>
                      <th className="text-left py-3 px-4 text-muted-foreground font-medium">Protocol</th>
                      <th className="text-left py-3 px-4 text-muted-foreground font-medium">Status</th>
                      <th className="text-left py-3 px-4 text-muted-foreground font-medium">Packets</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeConnections.map((conn) => (
                      <tr key={conn.id} className="border-b border-border hover:bg-secondary/30 transition-colors">
                        <td className="py-3 px-4 text-foreground font-mono text-xs">{conn.source}</td>
                        <td className="py-3 px-4 text-foreground font-mono text-xs">{conn.destination}</td>
                        <td className="py-3 px-4">
                          <Badge variant="outline" className="bg-secondary text-foreground text-xs">
                            {conn.protocol}
                          </Badge>
                        </td>
                        <td className="py-3 px-4">
                          <Badge
                            variant="outline"
                            className={conn.status === 'Active' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}
                          >
                            {conn.status}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 text-muted-foreground">{conn.packets}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
