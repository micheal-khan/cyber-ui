import { prisma } from "./lib/prisma";

async function check() {
    const scan = await prisma.scan.findUnique({
        where: { id: "cmo5wfi4l0005ecuqud12mqtw" },
        include: { ports: true, alerts: true }
    });
    console.log("SCAN RESULT:", JSON.stringify(scan, null, 2));
}

check();
