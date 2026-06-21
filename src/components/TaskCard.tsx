"use client";

import Link from "next/link";
import { Banknote, MoreHorizontal } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { getCategoryLabel } from "@/lib/categories";

interface Task {
  id: string;
  title: string;
  reward: string;
  thumbnailUrl?: string | null;
  authorName?: string | null;
  authorAvatar?: string | null;
  category?: string | null;
  createdAt: string;
}

export default function TaskCard({ task }: { task: Task }) {
  const timeAgo = formatDistanceToNow(new Date(task.createdAt), {
    addSuffix: true,
    locale: localeId,
  });

  return (
    <Link href={`/task/${task.id}`} className="block border-b border-border py-4 px-1 hover:bg-muted/10 transition-colors">
      <div className="flex gap-3">
        {/* Left Column: Avatar */}
        <div className="flex flex-col items-center flex-shrink-0">
          <Avatar className="w-10 h-10 border border-border">
            {task.authorAvatar ? (
              <AvatarImage src={task.authorAvatar} alt={task.authorName || "User"} />
            ) : null}
            <AvatarFallback className="bg-muted text-muted-foreground text-xs">
              {task.authorName ? task.authorName.charAt(0).toUpperCase() : "U"}
            </AvatarFallback>
          </Avatar>
        </div>

        {/* Right Column: Content */}
        <div className="flex flex-col flex-grow min-w-0">
          {/* Header */}
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2 overflow-hidden">
              <span className="font-semibold text-sm truncate text-foreground">
                {task.authorName || "Anonim"}
              </span>
              <span className="text-muted-foreground text-xs whitespace-nowrap">
                {timeAgo}
              </span>
            </div>
            <MoreHorizontal className="w-4 h-4 text-muted-foreground flex-shrink-0" />
          </div>

          {/* Title */}
          <h3 className="text-base font-medium leading-snug text-foreground mb-2 break-words">
            {task.title}
          </h3>

          {/* Category Badge */}
          {task.category && (
            <Badge variant="outline" className="mb-3 w-fit font-normal text-xs text-muted-foreground border-border bg-transparent">
              {getCategoryLabel(task.category)}
            </Badge>
          )}

          {/* Thumbnail */}
          {task.thumbnailUrl && (
            <div className="w-full aspect-video rounded-xl border border-border overflow-hidden mb-3 bg-muted/20">
              <img src={task.thumbnailUrl} alt={task.title} className="w-full h-full object-cover" />
            </div>
          )}

          {/* Footer (Reward) */}
          <div className="flex items-center mt-1">
            <Badge variant="secondary" className="flex items-center gap-1.5 font-semibold bg-primary text-primary-foreground hover:bg-primary/90">
              <Banknote className="w-3.5 h-3.5" />
              <span>Rp {task.reward}</span>
            </Badge>
          </div>
        </div>
      </div>
    </Link>
  );
}
