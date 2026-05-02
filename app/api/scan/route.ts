export const runtime = "nodejs";

import { NextRequest } from "next/server";
import { spawn } from "child_process";

export async function POST(req: NextRequest) {
    const { targets } = await req.json();

    if (!targets || !Array.isArray(targets)) {
        return new Response("Invalid targets", { status: 400 });
    }

    const cleanedTargets = targets.map((t: string) =>
        t.replace(/[^a-zA-Z0-9.-/]/g, "")
    );

    const process = spawn("nmap", ["-sV", ...cleanedTargets]);

    const stream = new ReadableStream({
        start(controller) {
            process.stdout.on("data", (data) => {
                controller.enqueue(data);
            });

            process.stderr.on("data", (data) => {
                controller.enqueue(data);
            });

            process.on("close", () => {
                controller.close();
            });
        },
    });

    return new Response(stream, {
        headers: {
            "Content-Type": "text/plain",
        },
    });
}