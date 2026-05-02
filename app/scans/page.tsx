"use client";

import { useEffect, useState } from "react";
import { Navbar } from '@/components/navbar';
import { Sidebar } from '@/components/sidebar';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, CheckCircle, AlertCircle, Zap } from 'lucide-react';
import { useRouter } from "next/navigation";

export default function ScansPage() {
  const [scans, setScans] = useState<any[]>([]);
  const router = useRouter();

  useEffect(() => {
    const fetchScans = async () => {
      try {
        const res = await fetch("/api/get-scans");
        const data = await res.json();

        if (data.scans && Array.isArray(data.scans)) {
          setScans(data.scans);
        } else if (Array.isArray(data)) {
          setScans(data);
        } else {
          setScans([]);
        }
      } catch (err) {
        console.error("Failed to fetch scans:", err);
        setScans([]);
      }
    };

    fetchScans();
  }, []);

  const getColor = (issues: number) => {
    if (issues === 0) return "text-green-500";
    if (issues <= 3) return "text-yellow-500";
    return "text-red-500";
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 bg-background p-6 overflow-auto">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-3xl font-bold text-foreground">Scan History</h1>
              <Button
                onClick={() => router.push("/start-scan")}
                className="bg-[color:var(--cyber-blue)] text-white hover:bg-[color:var(--cyber-blue)]/90"
              >
                New Scan
              </Button>
            </div>

            <div className="grid gap-4">
              {scans.map((scan) => {
                const color = getColor(scan.issues);

                return (
                  <Card
                    key={scan.id}
                    className="bg-card border-border p-6 hover:border-[color:var(--cyber-blue)]/50 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-foreground">{scan.target}</h3>
                        <p className="text-sm text-muted-foreground">{scan.scanType}</p>
                      </div>
                      <Badge
                        variant="outline"
                        className={
                          scan.status === 'Completed'
                            ? 'bg-green-500/20 text-green-400'
                            : 'bg-yellow-500/20 text-yellow-400'
                        }
                      >
                        {scan.status}
                      </Badge>
                    </div>

                    <div className="space-y-3">
                      {/* Progress */}
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs text-muted-foreground">Progress</span>
                          <span className="text-xs text-muted-foreground">{scan.progress}%</span>
                        </div>
                        <div className="w-full bg-secondary rounded-full h-2">
                          <div
                            className="bg-[color:var(--cyber-blue)] h-2 rounded-full transition-all"
                            style={{ width: `${scan.progress}%` }}
                          />
                        </div>
                      </div>

                      {/* Stats */}
                      <div className="grid grid-cols-4 gap-4">
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="text-xs text-muted-foreground">Start Time</p>
                            <p className="text-sm font-medium text-foreground">{scan.startTime}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <Zap className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="text-xs text-muted-foreground">Duration</p>
                            <p className="text-sm font-medium text-foreground">{scan.duration}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <AlertCircle className={`h-4 w-4 ${color}`} />
                          <div>
                            <p className="text-xs text-muted-foreground">Issues Found</p>
                            <p className={`text-sm font-medium ${color}`}>{scan.issues}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="text-xs text-muted-foreground">Action</p>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-xs h-6 p-0 text-[color:var(--cyber-blue)] hover:text-[color:var(--cyber-blue)]/80"
                              onClick={() => router.push(`/reports/${scan.id}`)}
                            >
                              View Report
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}