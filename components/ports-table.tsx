import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Network } from 'lucide-react';

import { useEffect, useState } from 'react';

export function PortsTable() {
  const [ports, setPorts] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/get-latest-scan")
      .then(res => res.json())
      .then(data => {
        if (data.ports) {
          setPorts(data.ports);
        }
      });
  }, []);

  const getRiskFromPort = (port: number) => {
    if ([21, 22, 23, 3306, 3389].includes(port)) return 'high';
    if ([80, 8080].includes(port)) return 'medium';
    return 'low';
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'critical': return 'bg-[color:var(--critical)] text-white';
      case 'high': return 'bg-[color:var(--warning)] text-white';
      case 'medium': return 'bg-[color:var(--warning)]/30 text-[color:var(--warning)]';
      default: return 'bg-[color:var(--safe)]/30 text-[color:var(--safe)]';
    }
  };

  const getStatusColor = (status: string) => {
    return status === 'open' ? 'text-[color:var(--critical)]' : 'text-muted-foreground';
  };

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Network className="h-5 w-5 text-[color:var(--cyber-blue)]" />
          Open Ports
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="border border-border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="border-b border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground">Port</TableHead>
                <TableHead className="text-muted-foreground">Service</TableHead>
                <TableHead className="text-muted-foreground">Status</TableHead>
                <TableHead className="text-muted-foreground">Risk Level</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ports.map((port, idx) => {
                const risk = getRiskFromPort(port.port);
                return (
                  <TableRow
                    key={idx}
                    className="border-b border-border hover:bg-secondary/30 transition-colors"
                  >
                    <TableCell className="font-mono text-foreground font-semibold">
                      {port.port}/{port.protocol}
                    </TableCell>
                    <TableCell className="text-foreground">{port.service}</TableCell>
                    <TableCell className={`font-medium capitalize ${getStatusColor(port.status)}`}>
                      {port.status}
                    </TableCell>
                    <TableCell>
                      <Badge className={`capitalize ${getRiskColor(risk)}`}>
                        {risk}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
