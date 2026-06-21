"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Send, Loader2, Image as ImageIcon, X } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { toast } from "sonner";
import { useUser, UserButton, useClerk } from "@clerk/nextjs";
import { formatRupiah } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TASK_CATEGORIES } from "@/lib/categories";

const formSchema = z.object({
  title: z.string().min(5, {
    message: "Judul tugas minimal 5 karakter.",
  }),
  description: z.string().min(10, {
    message: "Deskripsi minimal 10 karakter.",
  }),
  reward: z.string().min(1, {
    message: "Bayaran tidak boleh kosong.",
  }),
  whatsapp: z.string().min(10, {
    message: "Nomor WhatsApp tidak valid (min 10 digit).",
  }).regex(/^[0-9]+$/, {
    message: "Hanya boleh berisi angka.",
  }),
  category: z.string().min(1, { message: "Kategori harus dipilih." }),
});

function PostForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("edit");
  const { user, isLoaded } = useUser();
  const { openSignIn } = useClerk();
  
  const [isLoading, setIsLoading] = useState(false);
  const [thumbnailBase64, setThumbnailBase64] = useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      reward: "",
      whatsapp: "",
      category: "lainnya",
    },
  });

  useEffect(() => {
    if (editId) {
      setIsLoading(true);
      fetch(`/api/tasks/${editId}`)
        .then(res => res.json())
        .then(data => {
          if (data.id) {
            form.reset({
              title: data.title,
              description: data.description || "",
              reward: formatRupiah(data.reward || ""),
              whatsapp: data.whatsapp,
              category: data.category || "lainnya",
            });
            if (data.thumbnailUrl) setThumbnailBase64(data.thumbnailUrl);
          }
        })
        .finally(() => setIsLoading(false));
    } else {
      const draftPost = sessionStorage.getItem("draft_post");
      const draftThumb = sessionStorage.getItem("draft_thumbnail");
      if (draftPost) {
        try {
          form.reset(JSON.parse(draftPost));
        } catch (e) {}
        sessionStorage.removeItem("draft_post");
      }
      if (draftThumb) {
        setThumbnailBase64(draftThumb);
        sessionStorage.removeItem("draft_thumbnail");
      }
    }
  }, [editId, form]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.error("Ukuran gambar maksimal 2MB");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setThumbnailBase64(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!isLoaded || !user) {
      toast("Silakan login untuk menyimpan tugas", { icon: "🔒" });
      sessionStorage.setItem("draft_post", JSON.stringify(values));
      if (thumbnailBase64) sessionStorage.setItem("draft_thumbnail", thumbnailBase64);
      openSignIn({ redirectUrl: window.location.href });
      return;
    }

    setIsLoading(true);

    try {
      const payload = {
        ...values,
        thumbnailUrl: thumbnailBase64,
        authorId: user.id,
        authorName: user.fullName || user.username || "Anonim",
        authorAvatar: user.imageUrl,
      };

      const method = editId ? "PUT" : "POST";
      const url = editId ? `/api/tasks/${editId}` : "/api/tasks";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        toast.success(editId ? "Tugas berhasil diperbarui!" : "Tugas berhasil diposting!");
        router.push("/feed");
        router.refresh();
      } else {
        const errorData = await res.json();
        toast.error(errorData.error || "Gagal menyimpan tugas.");
      }
    } catch (error) {
      console.error(error);
      toast.error("Terjadi kesalahan sistem.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="p-4 max-w-md mx-auto">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          
          <div className="space-y-2">
            <FormLabel className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Thumbnail Gambar</FormLabel>
            {thumbnailBase64 ? (
              <div className="relative w-full aspect-video rounded-lg overflow-hidden border">
                <img src={thumbnailBase64} alt="Thumbnail" className="w-full h-full object-cover" />
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute top-2 right-2 rounded-full w-8 h-8"
                  onClick={() => setThumbnailBase64(null)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center w-full aspect-video border-2 border-dashed border-muted-foreground/25 rounded-lg cursor-pointer hover:bg-muted/10 transition-colors">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <ImageIcon className="w-8 h-8 text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">
                    <span className="font-semibold text-primary">Klik untuk upload</span> atau drag and drop
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">PNG, JPG up to 2MB</p>
                </div>
                <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
              </label>
            )}
          </div>

          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Judul Tugas</FormLabel>
                <FormControl>
                  <Input placeholder="Contoh: Bantu isi kuesioner skripsi" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Deskripsi Singkat</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Jelaskan apa yang harus dilakukan..."
                    className="resize-none min-h-[100px]"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Kategori</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih kategori" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {TASK_CATEGORIES.map((cat) => (
                      <SelectItem key={cat.value} value={cat.value}>
                        {cat.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="reward"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Bayaran</FormLabel>
                <FormControl>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-muted-foreground">Rp</span>
                    <Input 
                      className="pl-9"
                      placeholder="15.000" 
                      {...field}
                      onChange={(e) => {
                        const formatted = formatRupiah(e.target.value);
                        field.onChange(formatted);
                      }}
                    />
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="whatsapp"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Nomor WhatsApp</FormLabel>
                <FormControl>
                  <Input type="tel" placeholder="Contoh: 081234567890" {...field} />
                </FormControl>
                <FormDescription className="text-xs">
                  Nomor ini akan dihubungi oleh pencari tugas.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button
            type="submit"
            disabled={isLoading}
            size="lg"
            className="mt-6 w-full text-base font-bold gap-2"
          >
            {isLoading ? <Loader2 className="animate-spin" size={20} /> : <><Send size={20} /> {editId ? "Simpan Perubahan" : "Posting Tugas"}</>}
          </Button>
        </form>
      </Form>
    </div>
  );
}

export default function PostTaskPage() {
  return (
    <div className="bg-muted/30 min-h-screen pb-24">
      <div className="sticky top-0 bg-background/80 backdrop-blur-md border-b z-40 px-4 py-4 flex items-center justify-between">
        <h1 className="text-xl font-black tracking-tight text-foreground">Posting Tugas</h1>
        <UserButton />
      </div>

      <Suspense fallback={<div className="flex justify-center p-8"><Loader2 className="animate-spin w-8 h-8 text-muted-foreground" /></div>}>
        <PostForm />
      </Suspense>
    </div>
  );
}
