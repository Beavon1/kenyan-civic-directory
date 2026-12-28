import Image from "next/image";
import type { Leader } from "@/db/schema";
import { avatarHue, initialsOf } from "@/lib/meta";
import { renderablePhotoUrl } from "@/lib/media";

const SIZES = {
  md: { box: "h-14 w-14 sm:h-16 sm:w-16", text: "text-lg", px: 64, radius: "rounded-2xl" },
  lg: { box: "h-20 w-20", text: "text-2xl", px: 80, radius: "rounded-2xl" },
} as const;

/**
 * Verified leader photo via next/image, or a monogram inside a Kenyan-flag ring
 * (black / red / green / white) when no verified photo is available.
 */
export default function LeaderPhoto({
  leader,
  size = "md",
  showCredit = false,
}: {
  leader: Pick<
    Leader,
    "slug" | "fullName" | "photoUrl" | "photoVerifiedAt" | "photoStatus" | "photoCredit" | "photoSource"
  >;
  size?: keyof typeof SIZES;
  showCredit?: boolean;
}) {
  const s = SIZES[size];
  const src = renderablePhotoUrl(leader);
  const credit = [leader.photoCredit, leader.photoSource].filter(Boolean).join(" · ");

  return (
    <figure className="flex shrink-0 flex-col items-center gap-1">
      <div
        aria-hidden={src ? undefined : true}
        className={`flex ${s.box} ${s.radius} p-[3px] shadow-sm`}
        style={{
          background:
            "conic-gradient(#0b0b0b 0 25%, #BB0000 25% 50%, #006600 50% 75%, #F5F5F5 75% 100%)",
        }}
      >
        <div className={`relative flex h-full w-full items-center justify-center overflow-hidden rounded-[13px] ${src ? "bg-slate-100" : avatarHue(leader.slug)}`}>
          {src ? (
            <Image
              src={src}
              alt={`Photo of ${leader.fullName}`}
              fill
              sizes={`${s.px}px`}
              className="object-cover"
            />
          ) : (
            <span className={`font-black text-[#F8FAFC] ${s.text}`}>{initialsOf(leader.fullName)}</span>
          )}
        </div>
      </div>
      {showCredit && src && credit && (
        <figcaption className="max-w-[10rem] text-center text-[9px] leading-snug text-slate-500">
          Photo: {credit}
        </figcaption>
      )}
    </figure>
  );
}
