import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
    try {
        const scan = await prisma.scan.findFirst({
            orderBy: { createdAt: "desc" },
            include: {
                ports: true,
                alerts: true,
            },
        });

        if (!scan) {
            return NextResponse.json({ error: "No scans found" }, { status: 404 });
        }

        return NextResponse.json(scan);
    } catch (err) {
        console.error(err);
        return NextResponse.json({ error: "Failed" }, { status: 500 });
    }
}
