"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TASK_CATEGORIES } from "@/lib/categories";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col relative overflow-hidden">
      <main className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-md mx-auto w-full">
        <div className="mb-8 p-4 bg-primary/10 rounded-full inline-block">
          <Zap className="w-12 h-12 text-primary" />
        </div>
        
        <h1 className="text-4xl font-extrabold tracking-tight text-foreground mb-4">
          KerjainAja
        </h1>
        <p className="text-lg text-muted-foreground mb-10 leading-relaxed">
          Punya tugas kecil? Posting dalam 1 menit.<br/>
          Lagi cari uang receh? Temukan yang pas buatmu.
        </p>

        <div className="w-full space-y-4 mb-12">
          <Button 
            size="lg"
            asChild
            className="w-full text-base font-bold gap-2"
          >
            <Link href="/feed">
              Mulai Sekarang <ArrowRight className="w-5 h-5" />
            </Link>
          </Button>
          <Button 
            variant="outline"
            size="lg"
            asChild
            className="w-full text-base font-bold"
          >
            <Link href="/feed">
              Lihat Tugas Tersedia
            </Link>
          </Button>
        </div>

        <Card className="w-full text-left">
          <CardHeader className="pb-3">
            <CardTitle className="text-center text-base">Kenapa KerjainAja?</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="text-primary w-5 h-5 flex-shrink-0" />
              <span className="text-sm text-foreground">Tanpa ribet, langsung chat via WhatsApp.</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle2 className="text-primary w-5 h-5 flex-shrink-0" />
              <span className="text-sm text-foreground">Cepat cair, bayaran langsung disepakati.</span>
            </div>
            <div className="flex items-center gap-3">
              <CheckCircle2 className="text-primary w-5 h-5 flex-shrink-0" />
              <span className="text-sm text-foreground">Sederhana dan ringan, akses super cepat.</span>
            </div>
          </CardContent>
        </Card>

        <div className="w-full mt-12 text-left">
          <h2 className="text-lg font-bold mb-4">Cari Berdasarkan Kategori</h2>
          <div className="flex flex-wrap gap-2">
            {TASK_CATEGORIES.map((cat) => (
              <Link 
                key={cat.value} 
                href={`/feed?category=${cat.value}`}
                className="bg-muted hover:bg-primary hover:text-primary-foreground transition-colors px-3 py-1.5 rounded-full text-xs font-medium"
              >
                {cat.label}
              </Link>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
