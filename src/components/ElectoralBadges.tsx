import { MapPin, Vote } from "lucide-react";
import type { Leader } from "@/db/schema";
import { formatElectoralArea } from "@/lib/locations";
import { iebcTone, roleStatusTone } from "@/lib/meta";

type AreaLeader = Pick<
  Leader,
  | "currentPositionTitle"
  | "currentRoleStatus"
  | "currentElectoralArea"
  | "vyingSeatLevel"
  | "vyingElectoralArea"
  | "iebcClearanceStatus"
> & {
  officeStatus?: string;
};

/**
 * The two mandatory badges: where the leader leads TODAY vs where they are
 * asking for your vote in 2027. Used on cards and profiles.
 */
export default function ElectoralBadges({
  leader,
  variant = "card",
}: {
  leader: AreaLeader;
  variant?: "card" | "profile";
}) {
  const notVying = leader.vyingSeatLevel === "Not Vying / Unconfirmed";
  const isFormer =
    leader.officeStatus === "former_officeholder" ||
    leader.currentRoleStatus === "Former Officeholder";
  const isNoSeat =
    leader.officeStatus === "no_current_seat" ||
    leader.currentRoleStatus === "No Current Seat";
  const standingLabel = isFormer ? "Background" : isNoSeat ? "Standing" : "Currently";
  const pillLabel = isFormer ? "Former Officeholder" : isNoSeat ? "No Current Seat" : leader.currentRoleStatus;
  const pad = variant === "profile" ? "px-3 py-2.5" : "px-2.5 py-1.5";
  const titleCls = variant === "profile" ? "text-[10px]" : "text-[8px]";
  const bodyCls = variant === "profile" ? "text-xs" : "text-[10px]";

  return (
    <div className={`grid gap-1.5 ${variant === "profile" ? "sm:grid-cols-2" : ""}`}>
      {/* ── CURRENTLY / BACKGROUND / STANDING ── */}
      <div
        className={`rounded-lg border border-slate-200 bg-slate-100/80 ${pad}`}
        title={isFormer ? "Past office held (not currently sitting)" : isNoSeat ? "Holds no current elective office" : "Where this person currently leads"}
      >
        <p className={`flex items-center gap-1 font-black uppercase tracking-[0.14em] text-slate-500 ${titleCls}`}>
          <MapPin className="h-3 w-3" aria-hidden />
          {standingLabel}
        </p>
        <p className={`mt-0.5 flex flex-wrap items-center gap-1.5 font-bold leading-snug text-slate-800 ${bodyCls}`}>
          <span className="line-clamp-2">{leader.currentPositionTitle}</span>
          <span className={`inline-flex items-center whitespace-nowrap rounded-full border px-1.5 py-0.5 text-[8px] font-black uppercase ${roleStatusTone(leader.currentRoleStatus)}`}>
            {pillLabel}
          </span>
        </p>
        <p className="mt-0.5 line-clamp-1 text-[9px] font-semibold text-slate-500">
          {formatElectoralArea(leader.currentElectoralArea)}
        </p>
      </div>

      {/* ── VYING FOR (2027) ── */}
      <div
        className={`rounded-lg border px-2.5 py-1.5 ${pad} ${
          notVying ? "border-slate-200 bg-white" : "border-amber-300 bg-amber-50"
        }`}
        title="Where this person is seeking your vote in 2027"
      >
        <p className={`flex items-center gap-1 font-black uppercase tracking-[0.14em] ${titleCls} ${notVying ? "text-slate-400" : "text-amber-700"}`}>
          <Vote className="h-3 w-3" aria-hidden />
          Vying for (2027)
        </p>
        {notVying ? (
          <p className={`mt-0.5 font-bold leading-snug text-slate-500 ${bodyCls}`}>
            Not vying / unconfirmed
          </p>
        ) : (
          <>
            <p className={`mt-0.5 flex flex-wrap items-center gap-1.5 font-bold leading-snug text-slate-900 ${bodyCls}`}>
              <span className="line-clamp-1">{leader.vyingSeatLevel}</span>
              <span className={`inline-flex items-center whitespace-nowrap rounded-full border px-1.5 py-0.5 text-[8px] font-black uppercase ${iebcTone(leader.iebcClearanceStatus)}`}>
                {leader.iebcClearanceStatus}
              </span>
            </p>
            <p className="mt-0.5 line-clamp-1 text-[9px] font-semibold text-amber-900">
              {formatElectoralArea(leader.vyingElectoralArea)}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
