'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Toggle } from '@/components/ui/toggle';
import { Progress } from '@/components/ui/progress';
import { Radio } from 'lucide-react';

export function ScanPanel() {
  const [target, setTarget] = useState('');
  const [scanType, setScanType] = useState<'quick' | 'full'>('quick');
  const [isScanning, setIsScanning] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleStartScan = () => {
    if (!target) return;
    setIsScanning(true);
    setProgress(0);
    
    // Simulate scanning progress
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(interval);
          setIsScanning(false);
          return 100;
        }
        return p + Math.random() * 30;
      });
    }, 500);
  };

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Radio className="h-5 w-5 text-[color:var(--cyber-blue)]" />
          Scan Control Panel
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Target Input */}
        <div>
          <label className="text-sm font-medium text-foreground block mb-2">
            Target IP / Domain
          </label>
          <Input
            placeholder="192.168.1.1 or example.com"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            disabled={isScanning}
            className="bg-secondary border-border text-foreground"
          />
        </div>

        {/* Scan Type Toggle */}
        <div>
          <label className="text-sm font-medium text-foreground block mb-2">
            Scan Mode
          </label>
          <div className="flex gap-2">
            <Toggle
              pressed={scanType === 'quick'}
              onPressedChange={() => scanType === 'full' && setScanType('quick')}
              disabled={isScanning}
              className={scanType === 'quick' ? 'bg-[color:var(--cyber-blue)] text-white' : ''}
            >
              Quick Scan
            </Toggle>
            <Toggle
              pressed={scanType === 'full'}
              onPressedChange={() => scanType === 'quick' && setScanType('full')}
              disabled={isScanning}
              className={scanType === 'full' ? 'bg-[color:var(--cyber-blue)] text-white' : ''}
            >
              Full Scan
            </Toggle>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-3 gap-2">
          <Button
            variant="outline"
            disabled={isScanning}
            className="border-border hover:bg-secondary"
          >
            Ping
          </Button>
          <Button
            variant="outline"
            disabled={isScanning}
            className="border-border hover:bg-secondary"
          >
            Nmap Scan
          </Button>
          <Button
            onClick={handleStartScan}
            disabled={!target || isScanning}
            className="col-span-1 bg-[color:var(--cyber-blue)] text-white hover:opacity-90"
          >
            {isScanning ? 'Scanning...' : 'Start'}
          </Button>
        </div>

        {/* Progress */}
        {isScanning && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Scan in progress...</span>
              <span className="text-[color:var(--cyber-blue)] font-medium">{Math.round(progress)}%</span>
            </div>
            <Progress value={Math.min(progress, 100)} className="h-2" />
          </div>
        )}

        {/* Status */}
        <div className="text-xs text-muted-foreground text-center py-2 border-t border-border">
          {isScanning ? (
            <span className="text-[color:var(--cyber-blue)]">Scanning {target}...</span>
          ) : progress === 100 ? (
            <span className="text-[color:var(--safe)]">Scan completed</span>
          ) : (
            <span>Ready for scan</span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
