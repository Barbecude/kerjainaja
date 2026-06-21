"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { Home, PlusCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export default function BottomNav() {
  const pathname = usePathname();

  const links = [
    { href: "/feed", icon: Home, label: "Feed" },
    { href: "/post", icon: PlusCircle, label: "Posting" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-background border-t pb-safe z-50">
      <div className="max-w-md mx-auto flex justify-around items-center h-16 px-2">
        {links.map((link) => {
          const isActive = pathname === link.href;
          const Icon = link.icon;
          return (
            <Button
              key={link.href}
              variant="ghost"
              asChild
              className={cn(
                "flex-1 h-full rounded-none flex-col gap-1 transition-colors",
                isActive ? "text-primary" : "text-muted-foreground"
              )}
            >
              <Link href={link.href}>
                <Icon size={24} className={cn("transition-transform", isActive && "scale-110")} />
                <span className="text-xs">{link.label}</span>
              </Link>
            </Button>
          );
        })}
      </div>
    </nav>
  );
}
