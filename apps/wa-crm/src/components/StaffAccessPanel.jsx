import { ShieldCheck } from "lucide-react";
import { getInitials } from "../lib/crmApi";

export default function StaffAccessPanel({
  staffList,
  allowedStaffIds,
  onToggleStaffAccess,
  updatingStaffId,
}) {
  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4 thin-scroll">
      <div className="rounded-2xl border-l-4 border-orange bg-orange/10 p-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-orange" />
          <p className="font-display text-sm font-bold text-navy">
            Kontrol Akses Staff
          </p>
        </div>
        <p className="mt-1 font-body text-xs leading-relaxed text-slate2">
          Pilih staff yang diizinkan masuk dan membalas pesan di WhatsApp CRM.
          Akun dengan role <strong className="text-navy">Super Admin</strong>{" "}
          selalu memiliki akses penuh.
        </p>
      </div>

      <div className="space-y-2.5">
        {staffList.length === 0 ? (
          <p className="rounded-2xl border border-line bg-white p-4 text-center font-body text-xs text-slate2">
            Belum ada data staff aktif.
          </p>
        ) : (
          staffList.map((member) => {
            const isSuperAdmin = member.role === "Super Admin";
            const isAllowed = isSuperAdmin || allowedStaffIds.includes(member.id);
            const busy = updatingStaffId === member.id;

            return (
              <div
                key={member.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-white p-3.5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`grid h-10 w-10 shrink-0 place-items-center rounded-full font-display text-xs font-bold ${
                      isAllowed ? "bg-lime text-navy" : "bg-paper text-slate2"
                    }`}
                  >
                    {getInitials(member.name || member.email)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-bold text-navy">
                      {member.name}
                    </p>
                    <p className="truncate font-body text-[11px] text-slate2">
                      {member.role} · {member.email}
                    </p>
                  </div>
                </div>

                {isSuperAdmin ? (
                  <span className="shrink-0 rounded-full bg-navy px-2.5 py-1 font-body text-[10px] font-bold text-lime">
                    Akses Penuh
                  </span>
                ) : (
                  <label className="relative inline-flex shrink-0 cursor-pointer items-center">
                    <input
                      type="checkbox"
                      disabled={busy}
                      checked={isAllowed}
                      onChange={(e) =>
                        onToggleStaffAccess(member.id, e.target.checked)
                      }
                      className="peer sr-only"
                    />
                    <div className="h-6 w-11 rounded-full bg-line transition-colors peer-checked:bg-lime peer-disabled:opacity-50 after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-navy after:transition-transform peer-checked:after:translate-x-5" />
                  </label>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
