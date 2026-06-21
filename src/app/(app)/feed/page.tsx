import { Suspense } from "react";
import InfiniteFeed from "@/components/InfiniteFeed";

export default function FeedPage() {
  return (
    <div className="bg-muted/30 min-h-screen">
      <div className="sticky top-0 bg-background/80 backdrop-blur-md border-b z-40 px-4 py-4 flex items-center justify-between">
        <h1 className="text-xl font-black tracking-tight text-foreground">Feed Tugas</h1>
      </div>
      
      <Suspense fallback={<div className="p-4 text-center text-muted-foreground text-sm py-10">Memuat feed...</div>}>
        <InfiniteFeed />
      </Suspense>
    </div>
  );
}
