import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { tasks } from "@/db/schema";
import { desc, eq } from "drizzle-orm";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get("page") || "1");
  const category = searchParams.get("category");
  const limit = 10;
  const offset = (page - 1) * limit;

  try {
    let whereClause = eq(tasks.isActive, true);
    // @ts-ignore
    if (category && category !== "all") {
      const { and } = await import("drizzle-orm");
      whereClause = and(eq(tasks.isActive, true), eq(tasks.category, category)) as any;
    }

    const fetchedTasks = await db
      .select({
        id: tasks.id,
        title: tasks.title,
        reward: tasks.reward,
        thumbnailUrl: tasks.thumbnailUrl,
        authorId: tasks.authorId,
        authorName: tasks.authorName,
        authorAvatar: tasks.authorAvatar,
        category: tasks.category,
        createdAt: tasks.createdAt,
      })
      .from(tasks)
      .where(whereClause)
      .orderBy(desc(tasks.createdAt))
      .limit(limit)
      .offset(offset);

    return NextResponse.json({ tasks: fetchedTasks });
  } catch (error) {
    console.error("Failed to fetch tasks", error);
    return NextResponse.json({ error: "Failed to fetch tasks" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { title, description, reward, whatsapp, thumbnailUrl, authorId, authorName, authorAvatar, category } = body;

    if (!title || !reward || !whatsapp) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const newTask = await db.insert(tasks).values({
      title,
      description,
      reward,
      whatsapp,
      thumbnailUrl,
      authorId,
      authorName,
      authorAvatar,
      category: category || "lainnya",
    }).returning();

    return NextResponse.json(newTask[0], { status: 201 });
  } catch (error) {
    console.error("Failed to create task", error);
    return NextResponse.json({ error: "Failed to create task" }, { status: 500 });
  }
}
