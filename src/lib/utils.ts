import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatRupiah(value: string | number | null | undefined): string {
  if (!value) return "0";
  const numberString = value.toString().replace(/\D/g, '');
  if (!numberString) return "0";
  return numberString.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}
