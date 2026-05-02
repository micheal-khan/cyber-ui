'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Navbar } from '@/components/navbar';
import { Sidebar } from '@/components/sidebar';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DownloadCloud, Eye, ShieldAlert, ShieldCheck, Sparkles, AlertTriangle, Activity } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function ReportDetailPage() {
    const params = useParams();
    const [scan, setScan] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [aiAudit, setAiAudit] = useState<any>(null);
    const [loadingAudit, setLoadingAudit] = useState(false);

    useEffect(() => {
        const fetchScan = async () => {
            try {
                const res = await fetch(`/api/get-scan/${params.id}`);
                const data = await res.json();
                if (data.error) {
                    console.error("API Error:", data.error);
                    setScan(null);
                } else {
                    console.log("Fetched Scan Data:", data);
                    setScan(data);
                }
            } catch (err) {
                console.error("Failed to fetch scan details:", err);
            } finally {
                setLoading(false);
            }
        };

        if (params.id) {
            fetchScan();
        }
    }, [params.id]);

    useEffect(() => {
        const generateAudit = async () => {
            if (!scan) return;
            setLoadingAudit(true);
            try {
                const res = await fetch('/api/generate-audit', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ scanData: scan }),
                });
                const auditData = await res.json();
                setAiAudit(auditData);
            } catch (err) {
                console.error("Failed to generate AI audit:", err);
            } finally {
                setLoadingAudit(false);
            }
        };

        if (scan) {
            generateAudit();
        }
    }, [scan]);

    if (loading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="animate-pulse text-[color:var(--cyber-blue)]">Loading Report...</div>
            </div>
        );
    }

    if (!scan) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="text-red-500">Report not found.</div>
            </div>
        );
    }

    // Prepare data for charts
    const severityData = [
        { name: 'Critical', value: scan.alerts?.filter((a: any) => a.severity?.toLowerCase() === 'critical').length || 0 },
        { name: 'High', value: scan.alerts?.filter((a: any) => a.severity?.toLowerCase() === 'high').length || 0 },
        { name: 'Medium', value: scan.alerts?.filter((a: any) => a.severity?.toLowerCase() === 'medium').length || 0 },
        { name: 'Low', value: scan.alerts?.filter((a: any) => a.severity?.toLowerCase() === 'low').length || 0 },
    ].filter(d => d.value > 0);

    const COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e'];

    return (
        <div className="min-h-screen bg-background">
            <Navbar />
            <div className="flex">
                <Sidebar />
                <main className="flex-1 bg-background p-6 overflow-auto">
                    <div className="max-w-6xl mx-auto space-y-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-3xl font-bold text-foreground">{scan.target || "Unknown Target"}</h1>
                                <p className="text-sm text-muted-foreground">Scan ID: {scan.id} • {new Date(scan.createdAt).toLocaleString()}</p>
                            </div>
                            <div className="flex gap-2">
                                <Button variant="outline" size="sm" className="border-border">
                                    <DownloadCloud className="h-4 w-4 mr-2" />
                                    Download PDF
                                </Button>
                                <Badge variant="outline" className="bg-green-500/10 text-green-400 border-green-500/20">
                                    {scan.status}
                                </Badge>
                            </div>
                        </div>

                        {/* Summary Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <Card className="bg-card border-border p-4 flex flex-col items-center justify-center text-center">
                                <ShieldAlert className="h-8 w-8 text-red-500 mb-2" />
                                <p className="text-2xl font-bold text-foreground">{scan.alerts?.length || 0}</p>
                                <p className="text-xs text-muted-foreground uppercase tracking-wider">Total Findings</p>
                            </Card>
                            <Card className="bg-card border-border p-4 flex flex-col items-center justify-center text-center">
                                <Activity className="h-8 w-8 text-[color:var(--cyber-blue)] mb-2" />
                                <p className="text-2xl font-bold text-foreground text-[color:var(--cyber-blue)]">{scan.riskScore}</p>
                                <p className="text-xs text-muted-foreground uppercase tracking-wider">Risk Score</p>
                            </Card>
                            <Card className="bg-card border-border p-4 flex flex-col items-center justify-center text-center">
                                <ShieldCheck className="h-8 w-8 text-green-500 mb-2" />
                                <p className="text-2xl font-bold text-foreground">{scan.ports?.filter((p: any) => p.status === 'open').length || 0}</p>
                                <p className="text-xs text-muted-foreground uppercase tracking-wider">Open Ports</p>
                            </Card>
                            <Card className="bg-card border-border p-4 flex flex-col items-center justify-center text-center">
                                <AlertTriangle className="h-8 w-8 text-yellow-500 mb-2" />
                                <p className="text-2xl font-bold text-foreground">{scan.alerts?.filter((a: any) => ['high', 'critical'].includes(a.severity?.toLowerCase())).length || 0}</p>
                                <p className="text-xs text-muted-foreground uppercase tracking-wider">High Priority</p>
                            </Card>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* Severity Distribution */}
                            <Card className="bg-card border-border p-6">
                                <h3 className="text-lg font-semibold text-foreground mb-4">Severity Distribution</h3>
                                <div className="h-[300px]">
                                    {severityData.length > 0 ? (
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={severityData}
                                                    cx="50%"
                                                    cy="50%"
                                                    innerRadius={60}
                                                    outerRadius={80}
                                                    paddingAngle={5}
                                                    dataKey="value"
                                                >
                                                    {severityData.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                    ))}
                                                </Pie>
                                                <Tooltip
                                                    contentStyle={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)' }}
                                                    itemStyle={{ color: 'var(--foreground)' }}
                                                />
                                                <Legend />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    ) : (
                                        <div className="h-full flex items-center justify-center text-muted-foreground">
                                            No alerts found
                                        </div>
                                    )}
                                </div>
                            </Card>

                            {/* Port Analysis */}
                            <Card className="bg-card border-border p-6">
                                <h3 className="text-lg font-semibold text-foreground mb-4">Port Status</h3>
                                <div className="space-y-4">
                                    {scan.ports?.length > 0 ? (
                                        scan.ports.map((port: any) => (
                                            <div key={port.id} className="flex items-center justify-between p-3 bg-secondary/20 rounded-md">
                                                <div className="flex items-center gap-3">
                                                    <Badge variant="outline" className="bg-[color:var(--cyber-blue)]/10 text-[color:var(--cyber-blue)]">
                                                        {port.port}/{port.protocol}
                                                    </Badge>
                                                    <div className="flex flex-col">
                                                        <span className="text-sm font-medium">{port.service || 'Unknown Service'}</span>
                                                        {port.version && <span className="text-xs text-muted-foreground">{port.version}</span>}
                                                    </div>
                                                </div>
                                                <Badge className="bg-green-500/20 text-green-400 border-none">
                                                    {port.status}
                                                </Badge>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="text-center text-muted-foreground py-8">No ports discovered</div>
                                    )}
                                </div>
                            </Card>
                        </div>

                        {/* Findings List */}
                        <Card className="bg-card border-border p-6">
                            <h3 className="text-lg font-semibold text-foreground mb-4">Detailed Findings</h3>
                            <div className="space-y-4">
                                {scan.alerts?.length > 0 ? (
                                    scan.alerts.map((alert: any) => (
                                        <div key={alert.id} className="p-4 border border-border rounded-lg bg-secondary/10">
                                            <div className="flex items-center justify-between mb-2">
                                                <h4 className="font-semibold text-foreground">{alert.title}</h4>
                                                <Badge
                                                    className={
                                                        alert.severity?.toLowerCase() === 'critical' ? 'bg-red-500 text-white' :
                                                            alert.severity?.toLowerCase() === 'high' ? 'bg-orange-500 text-white' :
                                                                'bg-yellow-500 text-white'
                                                    }
                                                >
                                                    {alert.severity}
                                                </Badge>
                                            </div>
                                            <p className="text-sm text-muted-foreground mb-2">{alert.description}</p>
                                            <div className="flex gap-4 text-xs text-muted-foreground font-mono">
                                                <span>Source: {alert.source || 'Scanner'}</span>
                                                {alert.category && <span>Category: {alert.category}</span>}
                                                <span>•</span>
                                                <span>Score: {alert.riskScore}</span>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center text-muted-foreground py-12">
                                        <ShieldCheck className="h-12 w-12 mx-auto mb-4 opacity-20" />
                                        <p>No vulnerabilities detected during this scan.</p>
                                    </div>
                                )}
                            </div>
                        </Card>

                        {/* AI Audit Section (New) */}
                        <Card className="bg-card border-border p-6 border-l-4 border-l-purple-500 shadow-[0_0_20px_-5px_rgba(168,85,247,0.2)]">
                            <div className="flex items-center gap-2 mb-4">
                                <Sparkles className="h-5 w-5 text-purple-500" />
                                <h3 className="text-lg font-semibold text-foreground">AI Security Intelligence Audit</h3>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {loadingAudit ? (
                                    <div className="col-span-2 py-12 flex flex-col items-center justify-center space-y-4">
                                        <div className="h-8 w-8 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
                                        <p className="text-sm text-muted-foreground animate-pulse">Neural engine is analyzing vulnerabilities...</p>
                                    </div>
                                ) : aiAudit ? (
                                    <>
                                        <div className="space-y-4">
                                            <div className="p-4 bg-purple-500/5 border border-purple-500/10 rounded-lg">
                                                <h4 className="text-sm font-bold text-purple-400 mb-1">Executive Summary</h4>
                                                <p className="text-sm text-muted-foreground leading-relaxed">
                                                    {aiAudit.summary}
                                                </p>
                                            </div>
                                            <div className="p-4 bg-purple-500/5 border border-purple-500/10 rounded-lg">
                                                <h4 className="text-sm font-bold text-purple-400 mb-1">Predictive Risk Analysis</h4>
                                                <p className="text-sm text-muted-foreground leading-relaxed">
                                                    {aiAudit.predictiveRisk}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="space-y-4">
                                            <h4 className="text-sm font-bold text-foreground">AI-Driven Recommendations</h4>
                                            <ul className="space-y-3">
                                                {aiAudit.recommendations?.map((rec: string, index: number) => (
                                                    <li key={index} className="flex items-start gap-3">
                                                        <div className="mt-1 h-1.5 w-1.5 rounded-full bg-purple-500 shrink-0" />
                                                        <p className="text-sm text-muted-foreground">{rec}</p>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </>
                                ) : (
                                    <div className="col-span-2 py-12 text-center text-muted-foreground text-sm">
                                        Failed to generate audit. Please try again later.
                                    </div>
                                )}
                            </div>
                        </Card>

                        {/* Export Section */}
                        <Card className="bg-card border-border p-6">
                            <h3 className="text-lg font-semibold text-foreground mb-4">Export Analysis Report</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <Button className="bg-[color:var(--cyber-blue)] text-white hover:bg-[color:var(--cyber-blue)]/90">
                                    <DownloadCloud className="h-4 w-4 mr-2" />
                                    Export as PDF
                                </Button>
                                <Button className="bg-[color:var(--cyber-blue)] text-white hover:bg-[color:var(--cyber-blue)]/90">
                                    <DownloadCloud className="h-4 w-4 mr-2" />
                                    Export as CSV
                                </Button>
                                <Button className="bg-[color:var(--cyber-blue)] text-white hover:bg-[color:var(--cyber-blue)]/90">
                                    <DownloadCloud className="h-4 w-4 mr-2" />
                                    Export as JSON
                                </Button>
                            </div>
                        </Card>
                    </div>
                </main>
            </div>
        </div>
    );
}
