import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
    try {
        const alerts = await prisma.alert.findMany({
            orderBy: { createdAt: "desc" },
            include: {
                scan: true, // optional (for target info)
            },
        });

        const formatted = alerts.map((a) => ({
            id: a.id,
            title: a.title || "Alert",
            description: a.description || "",
            severity: a.severity || "Low",
            category: a.category || "General",
            source: a.scan?.target || "Unknown",
            timestamp: new Date(a.createdAt).toLocaleString(),
        }));

        return NextResponse.json(formatted);
    } catch (err) {
        console.error(err);
        return NextResponse.json(
            { error: "Failed to fetch alerts" },
            { status: 500 }
        );
    }
}