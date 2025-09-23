"use client";

import { useRouter, useParams } from "next/navigation";
import React, { useEffect, useRef } from "react";
import { Toaster, toast } from "react-hot-toast";

export default function Page() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const postId = Number(id);

  const titleRef = useRef<HTMLInputElement>(null);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const load = async () => {
      const res = await fetch("/api/blog", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      const post = data.posts?.find((p: any) => p.id === postId);
      if (post) {
        if (titleRef.current) titleRef.current.value = post.title ?? "";
        if (descriptionRef.current) descriptionRef.current.value = post.description ?? "";
      }
    };
    if (Number.isInteger(postId) && postId > 0) load();
  }, [postId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      toast.loading("編集中です・・・", { id: "edit" });
      const res = await fetch("/api/blog", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: postId,
          title: titleRef.current?.value,
          description: descriptionRef.current?.value,
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      toast.success("編集に成功しました！", { id: "edit" });
      router.push("/");
      router.refresh();
    } catch (err) {
      console.error(err);
      toast.error("編集に失敗しました", { id: "edit" });
    }
  };

  const handleDelete = async () => {
    try {
      toast.loading("削除中です・・・", { id: "del" });
      const res = await fetch("/api/blog", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: postId }),
      });
      if (!res.ok) throw new Error(String(res.status));
      toast.success("削除しました", { id: "del" });
      router.push("/");
      router.refresh();
    } catch (e) {
      console.error(e);
      toast.error("削除に失敗しました", { id: "del" });
    }
  };

  return (
    <>
      <Toaster position="top-center" />
      <div className="w-full m-auto flex my-4">
        <div className="flex flex-col justify-center items-center m-auto">
          <p className="text-2xl text-slate-200 font-bold p-3">ブログの編集 🚀</p>
          <form onSubmit={handleSubmit} className="w-full max-w-xl">
            <input
              ref={titleRef}
              placeholder="タイトルを入力"
              type="text"
              className="rounded-md px-4 w-full py-2 my-2"
            />
            <textarea
              ref={descriptionRef}
              placeholder="記事詳細を入力"
              className="rounded-md px-4 py-2 w-full my-2"
            />
            <div className="flex items-center">
              <button
                type="submit"
                className="font-semibold px-4 py-2 shadow-xl bg-slate-200 rounded-lg hover:bg-slate-100"
              >
                更新
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="ml-2 font-semibold px-4 py-2 shadow-xl bg-red-400 rounded-lg hover:bg-red-300"
              >
                削除
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}


