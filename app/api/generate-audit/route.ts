import { NextResponse } from "next/server";

export async function POST(req: Request) {
    try {
        const { scanData } = await req.json();

        if (!scanData) {
            return NextResponse.json({ error: "Missing scan data" }, { status: 400 });
        }

        const apiKey = process.env.OPENROUTER_API_KEY;
        if (!apiKey) {
            return NextResponse.json({ error: "API key not configured" }, { status: 500 });
        }

        const prompt = `
            You are a senior cybersecurity auditor. Analyze the following scan results and provide a structured security audit.
            Target: ${scanData.target}
            Scan Type: ${scanData.scanType}
            Open Ports: ${JSON.stringify(scanData.ports)}
            Alerts/Findings: ${JSON.stringify(scanData.alerts)}

            Provide the response in the following JSON format:
            {
                "summary": "Full executive summary of the risks found.",
                "predictiveRisk": "Likelihood and potential impact of future attacks (as string).",
                "recommendations": ["Recommendation 1", "Recommendation 2", "Recommendation 3"]
            }
        `;

        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${apiKey}`,
                "Content-Type": "application/json",
                "HTTP-Referer": "https://cyber-ui.com", // Optional, for OpenRouter rankings
                "X-Title": "Cyber UI Auditor",
            },
            body: JSON.stringify({
                model: "google/gemini-2.0-flash-001",
                messages: [
                    { role: "system", content: "You are a cybersecurity expert. Response must be valid JSON." },
                    { role: "user", content: prompt }
                ],
                response_format: { type: "json_object" }
            }),
        });

        const data = await response.json();

        if (!data.choices?.[0]?.message?.content) {
            console.error("Invalid OpenRouter response:", data);
            throw new Error("No content in AI response");
        }

        let content = data.choices[0].message.content;

        // Remove markdown formatting if present
        content = content.replace(/```json\n?/, "").replace(/\n?```/, "");

        const audit = JSON.parse(content.trim());

        return NextResponse.json(audit);
    } catch (err) {
        console.error("AI Audit Generation Error:", err);
        return NextResponse.json({ error: "Failed to generate AI audit" }, { status: 500 });
    }
}
