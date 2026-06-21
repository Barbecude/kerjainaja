"use client";

import { useEffect, useState, useCallback } from "react";
import { useInView } from "react-intersection-observer";
import { useSearchParams, useRouter } from "next/navigation";
import TaskCard from "./TaskCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TASK_CATEGORIES } from "@/lib/categories";

interface Task {
  id: string;
  title: string;
  reward: string;
  thumbnailUrl?: string | null;
  authorName?: string | null;
  authorAvatar?: string | null;
  createdAt: string;
}

function TaskCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <CardContent className="p-4 sm:p-5">
        <div className="flex gap-4">
          <div className="flex flex-col items-center flex-shrink-0">
            <Skeleton className="w-10 h-10 rounded-full" />
          </div>
          <div className="flex flex-col flex-grow min-w-0">
            <div className="flex items-center justify-between mb-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-4" />
            </div>
            <Skeleton className="h-5 w-full mb-2" />
            <Skeleton className="h-5 w-3/4 mb-3" />
            <Skeleton className="w-full aspect-video rounded-xl mb-3" />
            <div className="flex items-center justify-between mt-1">
              <Skeleton className="h-8 w-24 rounded-md" />
              <Skeleton className="h-9 w-24 rounded-full" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function InfiniteFeed() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialCategory = searchParams.get("category") || "all";
  
  const [tasks, setTasks] = useState<Task[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [category, setCategory] = useState(initialCategory);
  const [isFetching, setIsFetching] = useState(false);
  const { ref, inView } = useInView();

  const fetchTasks = useCallback(async (pageNumber: number, currentCategory: string, isReset: boolean = false) => {
    if (isFetching) return;
    setIsFetching(true);
    try {
      const categoryParam = currentCategory !== "all" ? `&category=${currentCategory}` : "";
      const res = await fetch(`/api/tasks?page=${pageNumber}${categoryParam}`);
      const data = await res.json();
      
      if (!res.ok || !data.tasks) {
        console.error("API error:", data.error || "Unknown error");
        setHasMore(false);
        setIsFetching(false);
        return;
      }
      
      if (data.tasks.length === 0) {
        setHasMore(false);
      } else {
        setTasks((prev) => {
          if (isReset) return data.tasks;
          const newTasks = data.tasks.filter(
            (newTask: Task) => !prev.some((t) => t.id === newTask.id)
          );
          return [...prev, ...newTasks];
        });
      }
    } catch (error) {
      console.error("Failed to fetch tasks", error);
      setHasMore(false);
    } finally {
      setIsFetching(false);
    }
  }, []);

  useEffect(() => {
    setPage(1);
    setHasMore(true);
    setTasks([]);
    fetchTasks(1, category, true);
  }, [category, fetchTasks]);

  useEffect(() => {
    if (inView && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchTasks(nextPage, category, false);
    }
  }, [inView, hasMore]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleCategoryChange = (val: string) => {
    setCategory(val);
    router.push(val === "all" ? "/feed" : `/feed?category=${val}`);
  };

  return (
    <div className="flex flex-col gap-4 pb-20 pt-4 px-4 max-w-md mx-auto">
      <div className="bg-background rounded-lg border shadow-sm p-3 mb-2 flex items-center justify-between gap-3 sticky top-[72px] z-30">
        <span className="text-sm font-semibold whitespace-nowrap">Filter:</span>
        <Select value={category} onValueChange={handleCategoryChange}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Semua Kategori" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Kategori</SelectItem>
            {TASK_CATEGORIES.map((cat) => (
              <SelectItem key={cat.value} value={cat.value}>
                {cat.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {tasks.map((task) => (
        <TaskCard key={task.id} task={task} />
      ))}
      
      {hasMore && (
        <div ref={ref} className="flex flex-col gap-4 py-4">
          <TaskCardSkeleton />
          <TaskCardSkeleton />
        </div>
      )}

      {!hasMore && tasks.length > 0 && (
        <div className="text-center py-6 text-muted-foreground text-sm">
          Semua tugas telah dimuat. Coba lagi nanti!
        </div>
      )}
      
      {!hasMore && tasks.length === 0 && (
        <div className="text-center py-10 flex flex-col items-center justify-center text-muted-foreground">
          <div className="text-4xl mb-4">📭</div>
          <p className="font-medium text-foreground">Belum ada tugas</p>
          <p className="text-sm mt-1">Jadilah yang pertama memposting tugas!</p>
        </div>
      )}
    </div>
  );
}
