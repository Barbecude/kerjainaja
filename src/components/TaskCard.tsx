"use client";

import { useRouter } from "next/navigation";
import { Banknote, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { getCategoryLabel } from "@/lib/categories";
import { formatRupiah } from "@/lib/utils";
import { useUser } from "@clerk/nextjs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface Task {
  id: string;
  title: string;
  reward: string;
  thumbnailUrl?: string | null;
  authorId?: string | null;
  authorName?: string | null;
  authorAvatar?: string | null;
  category?: string | null;
  createdAt: string;
}

export default function TaskCard({ task }: { task: Task }) {
  const router = useRouter();
  const { user } = useUser();
  const [isDeleting, setIsDeleting] = useState(false);
  const [isImageFullscreen, setIsImageFullscreen] = useState(false);

  const timeAgo = formatDistanceToNow(new Date(task.createdAt), {
    addSuffix: true,
    locale: localeId,
  });

  const isOwner = user?.id === task.authorId;

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Apakah Anda yakin ingin menghapus tugas ini?")) return;
    
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/tasks/${task.id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Tugas berhasil dihapus!");
        window.location.reload();
      } else {
        toast.error("Gagal menghapus tugas.");
        setIsDeleting(false);
      }
    } catch (err) {
      toast.error("Terjadi kesalahan.");
      setIsDeleting(false);
    }
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    router.push(`/post?edit=${task.id}`);
  };

  return (
    <>
    <div 
      onClick={() => router.push(`/task/${task.id}`)} 
      className={`overflow-hidden border-b border-border transition-all hover:bg-muted/10 cursor-pointer block w-full text-left ${isDeleting ? "opacity-50 pointer-events-none" : ""}`}
    >
      <CardContent className="p-4 sm:p-5">
        <div className="flex gap-4">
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
              <span className="text-xs text-muted-foreground truncate">
                {task.authorName || "Anonim"}
              </span>
              <span className="text-muted-foreground text-xs whitespace-nowrap">
                &bull; {timeAgo}
              </span>
            </div>
            
            {isOwner && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                  <Button variant="ghost" size="icon" className="w-6 h-6 h-fit text-muted-foreground">
                    <MoreHorizontal className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={handleEdit} className="cursor-pointer">
                    <Pencil className="w-4 h-4 mr-2" /> Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleDelete} className="text-destructive focus:text-destructive cursor-pointer">
                    <Trash2 className="w-4 h-4 mr-2" /> Hapus
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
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
            <div 
              className="w-full aspect-video rounded-xl border border-border overflow-hidden mb-3 bg-muted/20 cursor-zoom-in"
              onClick={(e) => {
                e.stopPropagation();
                setIsImageFullscreen(true);
              }}
            >
              <img src={task.thumbnailUrl} alt={task.title} className="w-full h-full object-cover transition-transform hover:scale-105 duration-300" />
            </div>
          )}

          {/* Footer (Reward & Kerjakan) */}
          <div className="flex items-center justify-between mt-1">
            <div className="flex items-center gap-2">
              <div className="bg-primary/10 p-1.5 rounded-md text-primary">
                <Banknote className="w-4 h-4" />
              </div>
              <span className="text-sm font-bold tracking-tight text-foreground">
                Rp {formatRupiah(task.reward)}
              </span>
            </div>
            <Button size="sm" className="font-bold px-5 rounded-full shadow-sm">
              Kerjakan
            </Button>
          </div>
        </div>
      </div>
      </CardContent>
    </div>

    {/* Fullscreen Image Overlay */}
    {isImageFullscreen && task.thumbnailUrl && (
      <div 
        className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4 cursor-zoom-out"
        onClick={(e) => {
          e.stopPropagation();
          setIsImageFullscreen(false);
        }}
      >
        <img src={task.thumbnailUrl} alt={task.title} className="max-w-full max-h-full object-contain" />
      </div>
    )}
    </>
  );
}
