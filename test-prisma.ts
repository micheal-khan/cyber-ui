import { prisma } from "./lib/prisma";

async function test() {
    try {
        const scan = await prisma.scan.create({
            data: {
                target: "test-save",
                scanType: "Test",
                status: "Completed",
                riskScore: 50,
            }
        });
        console.log("SUCCESS:", scan.id);
    } catch (err) {
        console.error("FAILURE:", err);
    }
}

test();
