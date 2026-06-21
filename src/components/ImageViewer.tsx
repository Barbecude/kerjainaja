"use client";

import { useState } from "react";

export function ImageViewer({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const [isFullscreen, setIsFullscreen] = useState(false);

  return (
    <>
      <div 
        className={`cursor-zoom-in ${className}`}
        onClick={() => setIsFullscreen(true)}
      >
        <img src={src} alt={alt} className="w-full h-full object-cover" />
      </div>

      {isFullscreen && (
        <div 
          className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4 cursor-zoom-out"
          onClick={() => setIsFullscreen(false)}
        >
          <img src={src} alt={alt} className="max-w-full max-h-full object-contain" />
        </div>
      )}
    </>
  );
}
