export type ParsedTarget = {
    raw: string;
    normalized: string;
    type: "domain" | "ip" | "cidr" | "invalid";
};

export const parseTargets = (input: string): ParsedTarget[] => {
    const targets = input
        .split(/[\n,]+/)
        .map(t => t.trim())
        .filter(Boolean);

    return targets.map((target) => {
        let normalized = target;

        try {
            if (target.startsWith("http")) {
                const url = new URL(target);
                normalized = url.hostname;
            }
        } catch { }

        const ipRegex =
            /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/;

        const cidrRegex =
            /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}\/([0-9]|[1-2][0-9]|3[0-2])$/;

        const domainRegex = /^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

        let type: ParsedTarget["type"] = "invalid";

        if (cidrRegex.test(normalized)) type = "cidr";
        else if (ipRegex.test(normalized)) type = "ip";
        else if (domainRegex.test(normalized)) type = "domain";

        return { raw: target, normalized, type };
    });
};