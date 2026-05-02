import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const config = {
    api: {
        bodyParser: {
            sizeLimit: '10mb',
        },
    },
};

export async function POST(req: Request) {
    try {
        const body = await req.json();
        console.log("SAVE SCAN BODY:", JSON.stringify(body, null, 2));

        const {
            target,
            scanType,
            status,
            ports,
            alerts,
            riskScore,
        } = body;

        if (!target) {
            return NextResponse.json(
                { error: "Target required" },
                { status: 400 }
            );
        }

        console.log("PRISMA CREATE DATA OBJECT:", JSON.stringify({
            target,
            scanType,
            status,
            riskScore,
            portsCount: (ports || []).length,
            alertsCount: (alerts || []).length,
        }, null, 2));

        const scan = await prisma.scan.create({
            data: {
                target,
                scanType: scanType || "Port Scan",
                status: status || "Completed",
                riskScore: riskScore || 0,

                ports: {
                    create: (ports || []).map((p: any) => ({
                        port: p.port,
                        protocol: p.protocol || "tcp",
                        status: p.status || "open",
                        service: p.service,
                        version: p.version,
                    })),
                },

                alerts: {
                    create: (alerts || []).map((a: any) => ({
                        title: a.title || "Alert",
                        description: a.description || "",
                        severity: a.severity || "low",
                        riskScore: a.riskScore || 0,
                    })),
                },
            },
        });

        return NextResponse.json(scan);
    } catch (err: any) {
        console.error("SAVE ERROR:", err);
        return NextResponse.json(
            { error: "Failed to save scan", details: err.message },
            { status: 500 }
        );
    }
}