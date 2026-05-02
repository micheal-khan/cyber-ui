'use client';

import { useEffect, useRef, useState } from 'react';
import { Navbar } from '@/components/navbar';
import { Sidebar } from '@/components/sidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { AlertCircle, Zap, Settings, Clock, Target, Cpu } from 'lucide-react';
import { parseTargets } from '@/lib/parseTargets';
import { parseNmapOutput, PortResult } from '@/lib/nmapParser';
import { Alert, generateAlerts } from '@/lib/alertEngine';

export default function StartScan() {
    const [targets, setTargets] = useState('');
    const [scanType, setScanType] = useState('comprehensive');
    const [timing, setTiming] = useState('normal');
    const [selectedOptions, setSelectedOptions] = useState({
        portScan: true,
        versionDetection: true,
        osDetection: true,
        vulnScan: false,
        scriptScan: false,
        aggressiveScan: false,
    });
    const [schedule, setSchedule] = useState('immediate');
    const [isScanning, setIsScanning] = useState(false);
    const [output, setOutput] = useState("");
    const [error, setError] = useState("");
    const [ports, setPorts] = useState<PortResult[]>([]);
    const [alerts, setAlerts] = useState<Alert[]>([]);


    const terminalRef = useRef<HTMLPreElement>(null);
    useEffect(() => {
        terminalRef.current?.scrollTo({
            top: terminalRef.current.scrollHeight,
        });
    }, [output]);



    type ScanOption = keyof typeof selectedOptions;

    const handleOptionToggle = (option: ScanOption) => {
        setSelectedOptions(prev => ({
            ...prev,
            [option]: !prev[option]
        }));
    };


    const parsedTargets = parseTargets(targets);
    const streamRequest = async (url: string) => {
        const validTargets = parsedTargets.filter(t => t.type !== "invalid");

        if (validTargets.length === 0) {
            alert("No valid targets");
            return;
        }

        const targetList = validTargets.map(t => t.normalized);

        setIsScanning(true);
        setOutput("");
        setError("");

        let fullOutput = ""; // ✅ store full output

        try {
            const res = await fetch(url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ targets: targetList }),
            });

            if (!res.body) throw new Error("No stream");

            const reader = res.body.getReader();
            const decoder = new TextDecoder();

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value);
                fullOutput += chunk;

                setOutput(prev => prev + chunk);
            }

            // ✅ AFTER scan completes
            const parsed = parseNmapOutput(fullOutput);
            const generatedAlerts = generateAlerts(parsed);
            const riskScore = calculateRisk(parsed);

            setPorts(parsed);
            setAlerts(generatedAlerts);

            // ✅ FIX PORTS (state → status)
            const fixedPorts = parsed.map(p => ({
                port: p.port,
                protocol: p.protocol,
                status: p.state, // ✅ CRITICAL FIX
                service: p.service,
                version: p.version,
            }));

            // ✅ FIX ALERTS (match schema)
            const fixedAlerts = generatedAlerts.map(a => ({
                title: a.message || "Alert",
                description: a.message,
                severity: a.severity || "low",
            }));

            console.log("Saving scan with data:", {
                target: targetList.join(","),
                scanType: "Full",
                status: "Completed",
                ports: fixedPorts,
                alerts: fixedAlerts,
                riskScore,
            });

            // ✅ SAVE
            const saveRes = await fetch("/api/save-scan", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    target: targetList.join(","),
                    scanType: "Full",
                    status: "Completed",
                    ports: fixedPorts,
                    alerts: fixedAlerts,
                    riskScore,
                }),
            });

            if (!saveRes.ok) {
                const errorData = await saveRes.json();
                console.error("Save failed:", errorData);
                setError(`Failed to save scan: ${errorData.details || errorData.error}`);
            } else {
                console.log("Scan saved successfully");
                setOutput(prev => prev + "\n[SYSTEM] Scan saved to database successfully.\n");
            }

        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsScanning(false);
        }
    };

    const calculateRisk = (ports: PortResult[]) => {
        let score = 0;

        for (const p of ports) {
            if (p.port === 22) score += 20;
            if (p.port === 21) score += 25;
            if (p.port === 3389) score += 30;
            if (p.port === 80) score += 10;
            if (p.port === 443) score += 5;
        }

        return Math.min(score, 100);
    };

    const scanTypeDescriptions = {
        quick: 'Scan common ports and basic service detection',
        standard: 'Comprehensive port scan with version detection',
        comprehensive: 'Full scan with OS detection, version detection, and vulnerability checks',
        custom: 'Define your own scan parameters'
    };

    return (
        <div className="min-h-screen bg-background">
            <Navbar />
            <div className="flex">
                <Sidebar />
                <main className="flex-1 bg-background p-6 overflow-auto">
                    <div className="max-w-6xl mx-auto space-y-6">
                        {/* Header */}
                        <div>
                            <h1 className="text-3xl font-bold text-foreground mb-2">Start New Scan</h1>
                            <p className="text-muted-foreground">Configure and launch security scans on your targets</p>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* Main Configuration */}
                            <div className="lg:col-span-2 space-y-6">
                                {/* Target Selection */}
                                <Card className="border-border bg-card">
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <Target className="h-5 w-5 text-[color:var(--cyber-blue)]" />
                                            Target Selection
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div>
                                            <label className="text-sm font-medium text-foreground block mb-2">
                                                Target Hosts (one per line or comma-separated)
                                            </label>
                                            <textarea
                                                placeholder="192.168.1.1&#10;example.com&#10;10.0.0.0/24"
                                                value={targets}
                                                onChange={(e) => setTargets(e.target.value)}
                                                disabled={isScanning}
                                                className="w-full h-32 px-3 py-2 bg-secondary border border-border rounded-lg text-foreground placeholder-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-[color:var(--cyber-blue)]"
                                            />
                                            <div className="mt-3 space-y-1">
                                                {parsedTargets.map((t, i) => (
                                                    <div key={i} className="flex items-center gap-2 text-xs">
                                                        <span className="text-muted-foreground">{t.raw}</span>
                                                        →
                                                        <span className="font-medium">{t.normalized}</span>

                                                        <span
                                                            className={`px-2 py-0.5 rounded text-xs ${t.type === "invalid"
                                                                ? "bg-red-500/20 text-red-400"
                                                                : t.type === "ip"
                                                                    ? "bg-blue-500/20 text-blue-400"
                                                                    : t.type === "cidr"
                                                                        ? "bg-purple-500/20 text-purple-400"
                                                                        : "bg-green-500/20 text-green-400"
                                                                }`}
                                                        >
                                                            {t.type}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                            <p className="text-xs text-muted-foreground mt-2">
                                                Supports: IPs, domains, ranges (CIDR), or single hosts
                                            </p>
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* Scan Type Selection */}
                                <Card className="border-border bg-card">
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <Zap className="h-5 w-5 text-[color:var(--cyber-blue)]" />
                                            Scan Type
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="space-y-3">
                                            {(['quick', 'standard', 'comprehensive', 'custom'] as const).map((type) => (
                                                <div key={type} className="flex items-start gap-3 p-3 border border-border rounded-lg cursor-pointer hover:bg-secondary transition-colors" onClick={() => setScanType(type)}>
                                                    <input
                                                        type="radio"
                                                        id={type}
                                                        name="scanType"
                                                        value={type}
                                                        checked={scanType === type}
                                                        onChange={() => setScanType(type)}
                                                        className="mt-1 accent-[color:var(--cyber-blue)]"
                                                    />
                                                    <div className="flex-1">
                                                        <label htmlFor={type} className="text-sm font-medium text-foreground capitalize cursor-pointer">
                                                            {type} Scan
                                                        </label>
                                                        <p className="text-xs text-muted-foreground mt-1">
                                                            {scanTypeDescriptions[type as keyof typeof scanTypeDescriptions]}
                                                        </p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* Scan Options */}
                                <Card className="border-border bg-card">
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <Settings className="h-5 w-5 text-[color:var(--cyber-blue)]" />
                                            Scan Options
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                        {[
                                            { key: 'portScan', label: 'Port Scanning', desc: 'Scan for open ports' },
                                            { key: 'versionDetection', label: 'Version Detection', desc: 'Detect service versions' },
                                            { key: 'osDetection', label: 'OS Detection', desc: 'Identify operating systems' },
                                            { key: 'vulnScan', label: 'Vulnerability Scanning', desc: 'Check for known vulnerabilities' },
                                            { key: 'scriptScan', label: 'Script Scanning', desc: 'Run NSE scripts' },
                                            { key: 'aggressiveScan', label: 'Aggressive Scan', desc: 'Enable all detection options' },
                                        ].map((option) => (
                                            <div key={option.key} className="flex items-start gap-3 p-3 border border-border rounded-lg hover:bg-secondary transition-colors">
                                                <input
                                                    type="checkbox"
                                                    id={option.key}
                                                    checked={selectedOptions[option.key as keyof typeof selectedOptions]}
                                                    onChange={() => handleOptionToggle(option.key as ScanOption)}
                                                    disabled={isScanning}
                                                    className="mt-1 w-4 h-4 accent-[color:var(--cyber-blue)] cursor-pointer"
                                                />
                                                <div className="flex-1">
                                                    <label htmlFor={option.key} className="text-sm font-medium text-foreground cursor-pointer">
                                                        {option.label}
                                                    </label>
                                                    <p className="text-xs text-muted-foreground">{option.desc}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </CardContent>
                                </Card>

                                {/* Timing Profile */}
                                <Card className="border-border bg-card">
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <Clock className="h-5 w-5 text-[color:var(--cyber-blue)]" />
                                            Timing Profile
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                        {[
                                            { value: 'paranoid', label: 'Paranoid', desc: 'Very slow, avoids detection' },
                                            { value: 'sneaky', label: 'Sneaky', desc: 'Slow, difficult to detect' },
                                            { value: 'polite', label: 'Polite', desc: 'Minimal network impact' },
                                            { value: 'normal', label: 'Normal (Default)', desc: 'Standard speed' },
                                            { value: 'aggressive', label: 'Aggressive', desc: 'Fast scanning' },
                                            { value: 'insane', label: 'Insane', desc: 'Fastest scanning possible' },
                                        ].map((profile) => (
                                            <div key={profile.value} className="flex items-start gap-3 p-3 border border-border rounded-lg cursor-pointer hover:bg-secondary transition-colors" onClick={() => setTiming(profile.value)}>
                                                <input
                                                    type="radio"
                                                    id={profile.value}
                                                    name="timing"
                                                    value={profile.value}
                                                    checked={timing === profile.value}
                                                    onChange={() => setTiming(profile.value)}
                                                    className="mt-1 accent-[color:var(--cyber-blue)]"
                                                />
                                                <div className="flex-1">
                                                    <label htmlFor={profile.value} className="text-sm font-medium text-foreground capitalize cursor-pointer">
                                                        {profile.label}
                                                    </label>
                                                    <p className="text-xs text-muted-foreground">{profile.desc}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </CardContent>
                                </Card>
                            </div>

                            {/* Sidebar Info & Schedule */}
                            <div className="space-y-6">
                                {/* Summary */}
                                <Card className="border-border bg-card">
                                    <CardHeader>
                                        <CardTitle className="text-lg">Scan Summary</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                        <div>
                                            <p className="text-xs text-muted-foreground mb-1">Scan Type</p>
                                            <Badge className="bg-[color:var(--cyber-blue)] text-white capitalize">{scanType}</Badge>
                                        </div>
                                        <div>
                                            <p className="text-xs text-muted-foreground mb-1">Timing</p>
                                            <Badge variant="outline" className="capitalize">{timing}</Badge>
                                        </div>
                                        <div>
                                            <p className="text-xs text-muted-foreground mb-2">Selected Options</p>
                                            <div className="space-y-1">
                                                {Object.entries(selectedOptions).map(([key, value]) => (
                                                    value && (
                                                        <div key={key} className="text-xs text-foreground flex items-center gap-2">
                                                            <div className="w-2 h-2 rounded-full bg-[color:var(--cyber-blue)]" />
                                                            {key.replace(/([A-Z])/g, ' $1').trim()}
                                                        </div>
                                                    )
                                                ))}
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* Scheduling */}
                                <Card className="border-border bg-card">
                                    <CardHeader>
                                        <CardTitle className="text-lg">Schedule</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                        <div className="space-y-2">
                                            {[
                                                { value: 'immediate', label: 'Start Immediately' },
                                                { value: 'scheduled', label: 'Schedule for Later' },
                                                { value: 'recurring', label: 'Recurring Scan' },
                                            ].map((option) => (
                                                <div key={option.value} className="flex items-center gap-2">
                                                    <input
                                                        type="radio"
                                                        id={`schedule-${option.value}`}
                                                        name="schedule"
                                                        value={option.value}
                                                        checked={schedule === option.value}
                                                        onChange={() => setSchedule(option.value)}
                                                        className="accent-[color:var(--cyber-blue)]"
                                                    />
                                                    <label htmlFor={`schedule-${option.value}`} className="text-sm cursor-pointer">
                                                        {option.label}
                                                    </label>
                                                </div>
                                            ))}
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* Warnings */}
                                <Card className="border-[color:var(--warning)] bg-card">
                                    <CardHeader>
                                        <CardTitle className="text-base flex items-center gap-2">
                                            <AlertCircle className="h-5 w-5 text-[color:var(--warning)]" />
                                            Important
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-xs text-muted-foreground">
                                            Ensure you have authorization to scan the target systems. Unauthorized scanning may be illegal. Always follow responsible disclosure practices.
                                        </p>
                                    </CardContent>
                                </Card>

                                <Card className="border-border bg-card">
                                    <CardHeader>
                                        <CardTitle>Scan Output</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <pre
                                            ref={terminalRef}
                                            className="bg-black text-green-400 p-4 rounded-lg text-xs overflow-auto max-h-96"
                                        >
                                            {output || "Waiting for scan..."}
                                        </pre>

                                        {error && (
                                            <p className="text-red-500 mt-2 text-sm">{error}</p>
                                        )}
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader>
                                        <CardTitle>Open Ports</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        {ports.length === 0 ? (
                                            <p className="text-sm text-muted-foreground">No ports yet</p>
                                        ) : (
                                            <table className="w-full text-sm">
                                                <thead>
                                                    <tr className="text-left border-b">
                                                        <th>Port</th>
                                                        <th>Protocol</th>
                                                        <th>Status</th>
                                                        <th>Service</th>
                                                        <th>Version</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {ports.map((p, i) => (
                                                        <tr key={i} className="border-b">
                                                            <td>{p.port}</td>
                                                            <td>{p.protocol}</td>
                                                            <td className="text-green-400">{p.state}</td>
                                                            <td>{p.service}</td>
                                                            <td>{p.version}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        )}
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader>
                                        <CardTitle>Risk Score</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-3xl font-bold text-red-500">
                                            {calculateRisk(ports)}
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card>
                                    <CardHeader>
                                        <CardTitle>Alerts</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        {alerts.length === 0 ? (
                                            <p>No alerts</p>
                                        ) : (
                                            alerts.map((a, i) => (
                                                <div key={i}>{a.message}</div>
                                            ))
                                        )}
                                    </CardContent>
                                </Card>

                                {/* Action Buttons */}
                                <div className="space-y-2">
                                    <Button
                                        onClick={() => streamRequest("/api/ping")}
                                        disabled={isScanning || !targets.trim()}
                                        className="w-full"
                                        variant="destructive"
                                    >
                                        Ping Target
                                    </Button>
                                    <Button
                                        onClick={() => streamRequest("/api/scan")}
                                        disabled={isScanning || !targets.trim()}
                                        className="w-full bg-[color:var(--cyber-blue)] text-white hover:opacity-90 font-medium"
                                    >
                                        {isScanning ? 'Starting Scan...' : 'Start Scan'}
                                    </Button>
                                    <Button
                                        variant="outline"
                                        className="w-full border-border hover:bg-secondary"
                                    >
                                        Save Configuration
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}
