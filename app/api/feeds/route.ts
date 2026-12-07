import { prisma } from "@/lib/prisma";
import { messages } from "@/lib/messages";
import { FeedCategory } from "@/generated/prisma/enums";
// /api/feeds?after=[id]&since=[time]

export async function GET(request: Request) {
    const url = new URL(request.url);
    const after = url.searchParams.get("after");
    const since = url.searchParams.get("since");
    const categories = url.searchParams.getAll("category").map(c => c as FeedCategory);
    const key = url.searchParams.get("key");

    const bot = key ? await prisma.bot.findUnique({ where: { key } }) : null;
    if (!bot) {
        return Response.json({ error: messages.e401_botKey }, { status: 401 });
    }
    const permissions = bot.permissions.split(",");
    if (!permissions.includes("getFeeds")) {
        return Response.json({ error: messages.e403_bot }, { status: 403 });
    }

    const feeds = await prisma.feed.findMany({
        where: {
            id: after ? { gt: Number(after) } : undefined,
            createdAt: since ? { gte: new Date(since) } : undefined,
            category: categories.length > 0 ? { in: categories } : undefined
        },
        orderBy: {
            createdAt: "asc"
        }
    });

    return new Response(JSON.stringify(feeds));
}
