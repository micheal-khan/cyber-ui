import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
    try {
        const scans = await prisma.scan.findMany({
            orderBy: { createdAt: "desc" },
            include: {
                ports: true,
                alerts: true,
            },
        });

        const formatted = scans.map((scan) => ({
            id: scan.id,
            target: scan.target || "Unknown Target",
            scanType: scan.scanType,
            status: scan.status,
            progress: scan.status === "Completed" ? 100 : 50,
            startTime: new Date(scan.createdAt).toLocaleDateString(),
            issues: scan.alerts.length,
            riskScore: scan.riskScore,
            severity: scan.alerts.length > 5 ? "Critical" : scan.alerts.length > 2 ? "High" : "Medium",
            findings: scan.alerts.length,
            duration: "2m"
        }));

        // Calculate findings trend
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const currentMonth = months[new Date().getMonth()];

        const findingsTrend = [
            { month: currentMonth, Critical: scans.reduce((acc, s) => acc + s.alerts.filter(a => a.severity === 'Critical').length, 0), High: scans.reduce((acc, s) => acc + s.alerts.filter(a => a.severity === 'High').length, 0), Medium: scans.reduce((acc, s) => acc + s.alerts.filter(a => a.severity === 'Medium' || a.severity === 'low').length, 0), Low: 0 }
        ];

        return NextResponse.json({
            scans: formatted,
            findingsTrend,
            totalScans: scans.length
        });
    } catch (err) {
        console.error(err);
        return NextResponse.json({ error: "Failed" }, { status: 500 });
    }
}