export type PortResult = {
    port: number;
    protocol: string;
    state: string;
    service: string;
    version: string;
};

export const parseNmapOutput = (output: string): PortResult[] => {
    const lines = output.split("\n");
    const results: PortResult[] = [];

    for (const line of lines) {
        if (!line.includes("/tcp") && !line.includes("/udp")) continue;

        const parts = line.trim().split(/\s+/);

        if (parts.length < 3) continue;

        const [portProto, state, service, ...rest] = parts;

        const [port, protocol] = portProto.split("/");

        const portNum = Number(port);
        if (isNaN(portNum)) continue;

        results.push({
            port: portNum,
            protocol,
            state,
            service,
            version: rest.join(" "),
        });
    }

    return results;
};