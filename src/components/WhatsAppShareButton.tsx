"use client";

import { Share2 } from "lucide-react";

interface WhatsAppShareButtonProps {
  title: string;
  url: string;
  description?: string;
  label?: string;
  className?: string;
}

export default function WhatsAppShareButton({
  title,
  url,
  description,
  label = "Share on WhatsApp",
  className = "",
}: WhatsAppShareButtonProps) {
  const fullUrl =
    url.startsWith("http")
      ? url
      : `https://www.knowyourleader.co.ke${url.startsWith("/") ? url : `/${url}`}`;

  const message = description
    ? `${title}\n\n${description}\n\n${fullUrl}`
    : `${title}\n\n${fullUrl}`;

  const href = `https://wa.me/?text=${encodeURIComponent(message)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${label}: ${title}`}
      className={`inline-flex items-center gap-2 rounded-lg bg-[#B45309] px-3.5 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#92400E] sm:text-sm ${className}`}
    >
      <Share2 className="h-4 w-4 shrink-0" aria-hidden />
      <span>{label}</span>
    </a>
  );
}
