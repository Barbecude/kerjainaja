import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Banknote, User } from "lucide-react";
import { db } from "@/db";
import { tasks } from "@/db/schema";
import { eq } from "drizzle-orm";
import { formatDistanceToNow } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { getCategoryLabel } from "@/lib/categories";
import { Badge } from "@/components/ui/badge";
import { ImageViewer } from "@/components/ImageViewer";
import { formatRupiah } from "@/lib/utils";

export default async function TaskDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const taskId = resolvedParams.id;

  const result = await db
    .select()
    .from(tasks)
    .where(eq(tasks.id, taskId))
    .limit(1);

  if (result.length === 0) {
    notFound();
  }

  const task = result[0];

  const timeAgo = formatDistanceToNow(new Date(task.createdAt), {
    addSuffix: true,
    locale: localeId,
  });

  const encodedMessage = encodeURIComponent(
    `Halo, saya tertarik mengerjakan tugas "${task.title}", boleh dijelaskan lebih lanjut?`
  );
  
  // Format WhatsApp Number (clean up to start with 62)
  let waNumber = task.whatsapp.replace(/\D/g, "");
  if (waNumber.startsWith("0")) {
    waNumber = "62" + waNumber.substring(1);
  }

  return (
    <div className="bg-muted/30 min-h-screen pb-24">
      <div className="sticky top-0 bg-background/80 backdrop-blur-md border-b z-40 px-4 py-4 flex items-center gap-3">
        <Link href="/feed" className="p-2 -ml-2 text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft size={24} />
        </Link>
        <h1 className="text-lg font-bold tracking-tight text-foreground">Detail Tugas</h1>
      </div>

      {task.thumbnailUrl && (
        <div className="max-w-md mx-auto">
          <ImageViewer 
            src={task.thumbnailUrl} 
            alt={task.title} 
            className="w-full aspect-video relative border-b bg-muted/20"
          />
        </div>
      )}

      <div className="p-4 max-w-md mx-auto space-y-6">
        {/* User Info */}
        <div className="flex items-center gap-3 border-b border-border pb-4">
          <Avatar className="h-10 w-10 border border-border">
            {task.authorAvatar ? (
              <AvatarImage src={task.authorAvatar} alt={task.authorName || "Pemberi Tugas"} />
            ) : null}
            <AvatarFallback className="bg-muted text-muted-foreground font-bold">
              <User className="w-4 h-4" />
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="font-semibold text-foreground leading-tight">{task.authorName || "Anonim"}</span>
            <span className="text-xs text-muted-foreground">{timeAgo}</span>
          </div>
        </div>

        {/* Title and Category */}
        <div className="pt-2">
          <h2 className="text-xl font-bold text-foreground leading-snug mb-3">
            {task.title}
          </h2>
          {task.category && (
            <Badge variant="outline" className="font-normal text-xs text-muted-foreground border-border bg-transparent mb-4">
              {getCategoryLabel(task.category)}
            </Badge>
          )}
        </div>

        {/* Description */}
        <div className="text-foreground leading-relaxed whitespace-pre-wrap text-sm border-b border-border pb-6">
          {task.description || "Tidak ada deskripsi detail."}
        </div>

        {/* Reward */}
        <div className="flex items-center justify-between py-2 border-b border-border">
          <span className="font-semibold text-foreground text-sm">Bayaran</span>
          <div className="flex items-center gap-1.5 font-bold text-base text-primary">
            <Banknote className="w-5 h-5" />
            <span>Rp {formatRupiah(task.reward)}</span>
          </div>
        </div>

        <Button
          asChild
          size="lg"
          className="fixed bottom-20 left-4 right-4 max-w-md mx-auto py-4 px-6 gap-2 text-lg z-50 bg-[#25D366] hover:bg-[#20bd5a] text-white"
        >
          <a
            href={`https://wa.me/${waNumber}?text=${encodedMessage}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" /><path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" /></svg>
            Hubungi via WhatsApp
          </a>
        </Button>
      </div>
    </div>
  );
}
