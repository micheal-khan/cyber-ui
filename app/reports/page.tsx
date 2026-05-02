'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/navbar';
import { Sidebar } from '@/components/sidebar';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DownloadCloud, Eye, Filter, Calendar, Sparkles } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';

const reports = [
  {
    id: 1,
    name: 'Network Vulnerability Assessment',
    target: '192.168.1.0/24',
    date: '2024-04-09',
    severity: 'High',
    findings: 12,
    status: 'Complete',
  },
  {
    id: 2,
    name: 'API Security Audit',
    target: 'api.example.com',
    date: '2024-04-08',
    severity: 'Critical',
    findings: 8,
    status: 'Complete',
  },
  {
    id: 3,
    name: 'Penetration Test Report',
    target: 'example.com',
    date: '2024-04-07',
    severity: 'Medium',
    findings: 15,
    status: 'Complete',
  },
  {
    id: 4,
    name: 'Configuration Review',
    target: '10.0.0.0/8',
    date: '2024-04-06',
    severity: 'High',
    findings: 5,
    status: 'Complete',
  },
];

const findingsData = [
  { month: 'Jan', Critical: 2, High: 5, Medium: 8, Low: 12 },
  { month: 'Feb', Critical: 1, High: 3, Medium: 7, Low: 10 },
  { month: 'Mar', Critical: 3, High: 6, Medium: 9, Low: 14 },
  { month: 'Apr', Critical: 2, High: 4, Medium: 6, Low: 11 },
];

const complianceData = [
  { name: 'OWASP Top 10', score: 75 },
  { name: 'CIS Controls', score: 82 },
  { name: 'NIST Cybersecurity', score: 68 },
  { name: 'PCI DSS', score: 90 },
];

export default function ReportsPage() {
  const [reports, setReports] = useState<any[]>([]);
  const [findingsTrend, setFindingsTrend] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const res = await fetch('/api/get-scans');
        const data = await res.json();
        setReports(data.scans || []);
        setFindingsTrend(data.findingsTrend || []);
      } catch (err) {
        console.error("Failed to fetch reports:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []);
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 bg-background p-6 overflow-auto">
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-3xl font-bold text-foreground">Security Reports</h1>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="border-border text-muted-foreground hover:text-foreground">
                  <Calendar className="h-4 w-4 mr-2" />
                  Date Range
                </Button>
                <Button variant="outline" size="sm" className="border-border text-muted-foreground hover:text-foreground">
                  <Filter className="h-4 w-4 mr-2" />
                  Filter
                </Button>
              </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-card border-border p-6">
                <h3 className="text-lg font-semibold text-foreground mb-4">Findings Trend</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={findingsTrend.length > 0 ? findingsTrend : findingsData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="month" stroke="var(--muted-foreground)" />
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
                    <Bar dataKey="Critical" stackId="a" fill="oklch(0.5 0.2 25)" />
                    <Bar dataKey="High" stackId="a" fill="oklch(0.6 0.15 80)" />
                    <Bar dataKey="Medium" stackId="a" fill="oklch(0.5 0.2 80)" />
                    <Bar dataKey="Low" stackId="a" fill="oklch(0.5 0.2 140)" />
                  </BarChart>
                </ResponsiveContainer>
              </Card>

              <Card className="bg-card border-border p-6">
                <h3 className="text-lg font-semibold text-foreground mb-4">Compliance Score</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={complianceData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis type="number" stroke="var(--muted-foreground)" />
                    <YAxis dataKey="name" type="category" stroke="var(--muted-foreground)" width={120} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--card)',
                        border: '1px solid var(--border)',
                        borderRadius: '0.5rem',
                      }}
                      labelStyle={{ color: 'var(--foreground)' }}
                    />
                    <Bar dataKey="score" fill="oklch(0.5 0.2 265)" />
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            </div>

            {/* Reports List */}
            <Card className="bg-card border-border p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Recent Reports</h3>
              <div className="space-y-3">
                {loading ? (
                  <div className="text-center py-8 text-muted-foreground animate-pulse">Loading reports...</div>
                ) : reports.length > 0 ? (
                  reports.map((report) => (
                    <div key={report.id} className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-secondary/30 transition-colors">
                      <div className="flex-1">
                        <h4 className="font-semibold text-foreground">{report.target}</h4>
                        <p className="text-sm text-muted-foreground">{report.scanType}</p>
                        <div className="flex items-center gap-4 mt-2">
                          <span className="text-xs text-muted-foreground">{report.startTime}</span>
                          <Badge
                            variant="outline"
                            className={
                              report.issues === 0
                                ? 'bg-green-500/20 text-green-400'
                                : report.issues > 5
                                  ? 'bg-red-500/20 text-red-400'
                                  : 'bg-yellow-500/20 text-yellow-400'
                            }
                          >
                            {report.issues === 0 ? 'Low Risk' : report.issues > 5 ? 'High Risk' : 'Medium Risk'}
                          </Badge>
                          <span className="text-xs text-muted-foreground">{report.issues} findings</span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-xs text-[color:var(--cyber-blue)] hover:text-[color:var(--cyber-blue)]/80"
                          onClick={() => router.push(`/reports/${report.id}`)}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </Button>
                        <Button variant="ghost" size="sm" className="text-xs text-[color:var(--cyber-blue)] hover:text-[color:var(--cyber-blue)]/80">
                          <DownloadCloud className="h-4 w-4 mr-1" />
                          Download
                        </Button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-muted-foreground">No reports available.</div>
                )}
              </div>
            </Card>

            {/* AI Audit Section */}
            <Card className="bg-card border-border p-6 border-l-4 border-l-purple-500 shadow-[0_0_20px_-5px_rgba(168,85,247,0.2)]">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="h-5 w-5 text-purple-500" />
                <h3 className="text-lg font-semibold text-foreground">AI Global Security Audit</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Our AI has cross-referenced all recent scans and identified a recurring pattern of <span className="text-foreground font-medium">unencrypted credential transport</span> across multiple development subnets.
                    Recommended immediate rotation of all staging environment keys.
                  </p>
                </div>
                <div className="flex items-center justify-end">
                  <Button variant="outline" className="border-purple-500/20 text-purple-400 hover:bg-purple-500/10">
                    Generate Deep Audit
                  </Button>
                </div>
              </div>
            </Card>

            {/* Export Section */}
            <Card className="bg-card border-border p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Export Reports</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button className="bg-[color:var(--cyber-blue)] text-white hover:bg-[color:var(--cyber-blue)]/90">Export as PDF</Button>
                <Button className="bg-[color:var(--cyber-blue)] text-white hover:bg-[color:var(--cyber-blue)]/90">Export as CSV</Button>
                <Button className="bg-[color:var(--cyber-blue)] text-white hover:bg-[color:var(--cyber-blue)]/90">Export as JSON</Button>
              </div>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}
