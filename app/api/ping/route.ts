export const runtime = "nodejs";

import { NextRequest } from "next/server";
import { spawn } from "child_process";

export async function POST(req: NextRequest) {
    const { targets } = await req.json();

    if (!targets || !Array.isArray(targets)) {
        return new Response("Invalid targets", { status: 400 });
    }

    const cleanedTargets = targets.map((t: string) =>
        t.replace(/[^a-zA-Z0-9.-]/g, "")
    );

    const stream = new ReadableStream({
        async start(controller) {
            for (const target of cleanedTargets) {
                controller.enqueue(
                    new TextEncoder().encode(`\n--- Pinging ${target} ---\n`)
                );

                const ping = spawn("ping", ["-n", "4", target]); // Windows

                ping.stdout.on("data", (data) => {
                    controller.enqueue(data);
                });

                ping.stderr.on("data", (data) => {
                    controller.enqueue(data);
                });

                await new Promise((resolve) => {
                    ping.on("close", resolve);
                });
            }

            controller.close();
        },
    });

    return new Response(stream, {
        headers: {
            "Content-Type": "text/plain",
        },
    });
}