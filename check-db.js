const { PrismaClient } = require("./generated/prisma");
const prisma = new PrismaClient();

async function main() {
    const scans = await prisma.scan.findMany();
    console.log("Scans count:", scans.length);
    console.log(JSON.stringify(scans, null, 2));
}

main();
