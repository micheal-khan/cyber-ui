import { Navbar } from '@/components/navbar';
import { Sidebar } from '@/components/sidebar';
import { MetricsCards } from '@/components/metrics-cards';
import { ScanPanel } from '@/components/scan-panel';
import { TerminalOutput } from '@/components/terminal-output';
import { PortsTable } from '@/components/ports-table';
import { AlertsPanel } from '@/components/alerts-panel';

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 bg-background p-6 overflow-auto">
          <div className="space-y-6">
            {/* Metrics */}
            <MetricsCards />

            {/* Scan Control & Output */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ScanPanel />
              <TerminalOutput />
            </div>

            {/* Ports & Alerts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <PortsTable />
              </div>
              <AlertsPanel />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
