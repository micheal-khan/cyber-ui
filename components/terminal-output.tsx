'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Terminal } from 'lucide-react';
import { useEffect, useState } from 'react';

const mockLogs = [
  '$ nmap scan initiated',
  '> Pinging target host...',
  '> 192.168.1.100 is up (2.45 ms)',
  '> Scanning ports 1-65535...',
  '> Port 22/tcp   open   ssh',
  '> Port 80/tcp   open   http',
  '> Port 443/tcp  open   https',
  '> Port 3306/tcp open   mysql',
  '> Port 5432/tcp open   postgres',
  '> Vulnerability scan starting...',
  '[!] Potential SSL vulnerability detected on port 443',
  '[*] HTTP Headers analysis in progress',
  '[!] Missing security headers: X-Frame-Options, CSP',
  '> Service enumeration complete',
  '$ Scan completed in 3.24 seconds',
];

export function TerminalOutput() {
  const [displayedLogs, setDisplayedLogs] = useState<string[]>([]);

  useEffect(() => {
    setDisplayedLogs([]);
    let index = 0;
    const interval = setInterval(() => {
      if (index < mockLogs.length) {
        setDisplayedLogs((prev) => [...prev, mockLogs[index]]);
        index++;
      } else {
        clearInterval(interval);
      }
    }, 150);

    return () => clearInterval(interval);
  }, []);

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Terminal className="h-5 w-5 text-[color:var(--cyber-blue)]" />
          Live Scan Output
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="bg-[color:var(--secondary)] border border-border rounded-lg p-4 font-mono text-sm text-[color:var(--cyber-blue)] min-h-96">
          <ScrollArea className="h-96">
            <div className="space-y-1 pr-4">
              {displayedLogs.length === 0 ? (
                <div className="text-muted-foreground">Ready for scan output...</div>
              ) : (
                displayedLogs.map((log, idx) => {
                  const isError = log.includes('[!]');
                  const isCommand = log.startsWith('$') || log.startsWith('>');
                  const isVulnerability = log.includes('vulnerability') || log.includes('Vulnerability');

                  return (
                    <div
                      key={idx}
                      className={`${
                        isVulnerability
                          ? 'text-[color:var(--critical)]'
                          : isError
                          ? 'text-[color:var(--warning)]'
                          : isCommand
                          ? 'text-[color:var(--safe)]'
                          : 'text-[color:var(--cyber-blue)]'
                      }`}
                    >
                      {log}
                    </div>
                  );
                })
              )}
              {displayedLogs.length > 0 && displayedLogs.length === mockLogs.length && (
                <div className="text-[color:var(--safe)] mt-2">
                  ✓ Scan completed
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
      </CardContent>
    </Card>
  );
}
