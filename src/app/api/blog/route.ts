// src/app/api/blog/route.ts
import { NextResponse } from "next/server";
import { Prisma, PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function withPrisma<T>(fn: () => Promise<T>) {
    await prisma.$connect();
    try {
        return await fn();
    } finally {
        await prisma.$disconnect();
    }
}

// 一覧
export async function GET() {
    try {
        const posts = await withPrisma(() =>
            prisma.post.findMany({ orderBy: { id: "desc" } })
        );
        return NextResponse.json({ message: "Success", posts }, { status: 200 });
    } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        return NextResponse.json({ message: "Error", error: message }, { status: 500 });
    }
}

// 作成
export async function POST(req: Request) {
    try {
        const { title, description } = await req.json();
        if (!title?.trim() || !description?.trim()) {
            return NextResponse.json({ message: "title/description は必須です" }, { status: 400 });
        }
        const post = await withPrisma(() =>
            prisma.post.create({ data: { title, description } })
        );
        return NextResponse.json({ message: "Success", post }, { status: 201 });
    } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        return NextResponse.json({ message: "Error", error: message }, { status: 500 });
    }
}

// 更新（/api/blog に PUT。Body: { id, title, description }）
export async function PUT(req: Request) {
    try {
        const { id, title, description } = await req.json();
        const postId = Number(id);
        if (!Number.isInteger(postId) || postId <= 0) {
            return NextResponse.json({ message: "id が不正です" }, { status: 400 });
        }
        if (!title?.trim() || !description?.trim()) {
            return NextResponse.json({ message: "title/description は必須です" }, { status: 400 });
        }

        const post = await withPrisma(() =>
            prisma.post.update({ where: { id: postId }, data: { title, description } })
        );
        return NextResponse.json({ message: "Success", post }, { status: 200 });
    } catch (err) {
        if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
            return NextResponse.json({ message: "Not Found" }, { status: 404 });
        }
        const message = err instanceof Error ? err.message : String(err);
        return NextResponse.json({ message: "Error", error: message }, { status: 500 });
    }
}

// 削除（/api/blog に DELETE。Body: { id }）
export async function DELETE(req: Request) {
    try {
        const { id } = await req.json();
        const postId = Number(id);
        if (!Number.isInteger(postId) || postId <= 0) {
            return NextResponse.json({ message: "id が不正です" }, { status: 400 });
        }

        const deleted = await withPrisma(() =>
            prisma.post.delete({ where: { id: postId } })
        );
        return NextResponse.json({ message: "Deleted", id: deleted.id }, { status: 200 });
    } catch (err) {
        if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
            return NextResponse.json({ message: "Not Found" }, { status: 404 });
        }
        const message = err instanceof Error ? err.message : String(err);
        return NextResponse.json({ message: "Error", error: message }, { status: 500 });
    }
}
