import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const scan = await prisma.scan.findUnique({
            where: { id },
            include: {
                ports: true,
                alerts: true,
            },
        });

        if (!scan) {
            return NextResponse.json({ error: "Scan not found" }, { status: 404 });
        }

        return NextResponse.json(scan);
    } catch (err) {
        console.error(err);
        return NextResponse.json({ error: "Failed to fetch scan" }, { status: 500 });
    }
}
