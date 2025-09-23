import { NextResponse } from "next/server";
import { PrismaClient, Prisma } from "@prisma/client";

const prisma = new PrismaClient();

//ブログの詳細記事取得API
export const GET = async (req: Request) => {
    try {
        const idStr = new URL(req.url).pathname.split("/").pop();
        const id: number = Number(idStr);
        if (!Number.isInteger(id)) {
            return NextResponse.json(
                { message: "Error", error: "Invalid id"},
                { status: 400 }
            );
        }

        const post = await prisma.post.findUnique({ where: { id }});
        if (!post) return NextResponse.json({ message: "Not Found" }, { status:404 });

        return NextResponse.json({ message: "Success", post }, {status: 200 });
    } catch (err) {
        const message = err instanceof Error ? err.message : JSON.stringify(err);
        return NextResponse.json({ message: "Error", error: message }, { status: 500 });
    } finally {
        await prisma.$disconnect();
    }
};

//ブログの記事編集API
export const PUT = async (req: Request) => {
    try {
        const idStr = new URL(req.url).pathname.split("/").pop();
        const id: number = Number(idStr);

        if (!Number.isInteger(id)) {
            return NextResponse.json(
                { message: "Error", error: "Invalid id" },
                { status: 400 }
            );
        }

        const { title, description } = await req.json();

        const post = await prisma.post.update({
            data: { title, description },
            where: { id },
        });

        return NextResponse.json({ message: "Success", post }, {status: 200 });
    } catch (err) {
        const message = err instanceof Error ? err.message : JSON.stringify(err);
        return NextResponse.json({ message: "Error", error: message }, { status: 500 });
    } finally {
        await prisma.$disconnect();
    }
};

//削除用API
export const DELETE = async (req: Request) => {
    try {
        const idStr = new URL(req.url).pathname.split("/").pop();
        const id: number = Number(idStr);

        if (!Number.isInteger(id)) {
            return NextResponse.json(
                { message: "Error", error: "Invalid id" },
                { status: 400 }
            );
        }
        const post = await prisma.post.delete({ where: { id }});

        return NextResponse.json({ message: "Success", post }, {status: 200 });
    } catch (err) {
        if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
            return NextResponse.json({ message: "Not Found"}, { status: 404});
        }
        const message = err instanceof Error ? err.message : JSON.stringify(err);
        return NextResponse.json({ message: "Error", error: message }, { status: 500 });
    } finally {
        await prisma.$disconnect();
    }
};