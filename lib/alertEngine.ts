import { PortResult } from "./nmapParser";

export type Alert = {
    message: string;
    severity: "low" | "medium" | "high" | "critical";
};

export const generateAlerts = (ports: PortResult[]): Alert[] => {
    const alerts: Alert[] = [];

    for (const p of ports) {
        if (p.port === 21) {
            alerts.push({
                message: "FTP (21) is open — insecure protocol",
                severity: "high",
            });
        }

        if (p.port === 22) {
            alerts.push({
                message: "SSH (22) exposed — brute force risk",
                severity: "medium",
            });
        }

        if (p.port === 3389) {
            alerts.push({
                message: "RDP (3389) exposed — critical risk",
                severity: "critical",
            });
        }

        if (p.port === 80) {
            alerts.push({
                message: "HTTP (80) open — no encryption",
                severity: "medium",
            });
        }

        if (p.port === 443 && p.state === "open") {
            alerts.push({
                message: "HTTPS detected — secure channel",
                severity: "low",
            });
        }
    }

    if (ports.length > 10) {
        alerts.push({
            message: "Too many open ports — large attack surface",
            severity: "high",
        });
    }

    return alerts;
};