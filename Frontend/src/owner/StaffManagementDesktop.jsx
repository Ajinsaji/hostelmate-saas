import { memo } from "react";
import { PageContainer } from "../design-system/layouts/PageContainer";
import { Card } from "../design-system/components/Card";
import { StatusPill } from "../design-system/components/StatusPill";
import { EmptyState } from "../design-system/components/EmptyState";
import {
  Plus,
  Users,
  ShieldCheck,
  ChefHat,
  Calculator,
  UserCheck,
  UserX,
} from "lucide-react";

export const StaffManagementDesktop = memo(function StaffManagementDesktop({
  totalStaff,
  wardensCount,
  cooksCount,
  accountantsCount,
  activeCount,
  inactiveCount,
  filteredStaff,
  setIsAddModalOpen,
  setEditingStaff,
  toggleStatus,
  resetPassword,
  deleteStaff,
}) {
  return (
    <PageContainer
      title="Staff Directory"
      subtitle={`${totalStaff} staff member${totalStaff !== 1 ? "s" : ""} across all operational roles`}
      action={
        <button
          type="button"
          onClick={() => {
            if (setEditingStaff) setEditingStaff(null);
            setIsAddModalOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold shadow-lg transition hover:brightness-110 active:scale-95 cursor-pointer"
          style={{
            background: "#22C55E",
            color: "#FFFFFF",
            boxShadow: "0 4px 14px rgba(34, 197, 94, 0.35)",
            minHeight: "44px",
          }}
        >
          <Plus size={18} strokeWidth={2.5} />
          <span>Add Staff</span>
        </button>
      }
    >
      {/* Overview Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
        <Card className="p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Total Staff</span>
            <Users size={16} className="text-emerald-400" />
          </div>
          <p className="text-2xl font-bold mt-2 text-white">{totalStaff}</p>
        </Card>

        <Card className="p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Wardens</span>
            <ShieldCheck size={16} className="text-blue-400" />
          </div>
          <p className="text-2xl font-bold mt-2 text-blue-400">{wardensCount}</p>
        </Card>

        <Card className="p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Cooks</span>
            <ChefHat size={16} className="text-amber-400" />
          </div>
          <p className="text-2xl font-bold mt-2 text-amber-400">{cooksCount}</p>
        </Card>

        <Card className="p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Accountants</span>
            <Calculator size={16} className="text-purple-400" />
          </div>
          <p className="text-2xl font-bold mt-2 text-purple-400">{accountantsCount}</p>
        </Card>

        <Card className="p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Active</span>
            <UserCheck size={16} className="text-emerald-400" />
          </div>
          <p className="text-2xl font-bold mt-2 text-emerald-400">{activeCount}</p>
        </Card>

        <Card className="p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Inactive</span>
            <UserX size={16} className="text-rose-400" />
          </div>
          <p className="text-2xl font-bold mt-2 text-rose-400">{inactiveCount}</p>
        </Card>
      </div>

      {/* Staff Roster Grid */}
      {filteredStaff.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No staff members found"
          description="Add wardens, cooks, or accountants to delegate daily hostel operations."
          action={{
            label: "Add Staff",
            onClick: () => {
              if (setEditingStaff) setEditingStaff(null);
              setIsAddModalOpen(true);
            },
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredStaff.map((s) => (
            <Card key={s._id} className="p-4 space-y-3">
              <div className="flex justify-between items-start gap-2">
                <div className="min-w-0">
                  <h4 className="font-bold text-white text-base truncate">{s.fullName}</h4>
                  <p className="text-xs text-[#94A3B8] mt-0.5">
                    {s.employeeCode ? `${s.employeeCode} • ` : ""}
                    {s.userId?.role || s.designation || s.role || "Staff Member"} • {s.userId?.phone || s.phone || "No phone"}
                  </p>
                  {s.userId?.email && (
                    <p className="text-[11px] text-[#64748B] truncate mt-0.5">{s.userId.email}</p>
                  )}
                </div>
                <StatusPill status={s.employmentStatus} />
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#202B45]">
                <button
                  type="button"
                  onClick={() => {
                    if (setEditingStaff) setEditingStaff(s);
                    setIsAddModalOpen(true);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-400 text-xs font-semibold hover:bg-blue-500/20 transition-colors cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => toggleStatus(s)}
                  className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-[#22C55E] text-xs font-semibold hover:bg-emerald-500/20 transition-colors cursor-pointer"
                >
                  Toggle Status
                </button>
                <button
                  type="button"
                  onClick={() => resetPassword(s)}
                  className="px-2.5 py-1 rounded-lg bg-white/5 text-[#94A3B8] hover:text-white text-xs font-semibold hover:bg-white/10 transition-colors cursor-pointer"
                >
                  Reset Password
                </button>
                <button
                  type="button"
                  onClick={() => deleteStaff(s._id)}
                  className="px-2.5 py-1 rounded-lg bg-rose-500/10 text-[#EF4444] text-xs font-semibold hover:bg-rose-500/20 transition-colors cursor-pointer ml-auto"
                >
                  Delete
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </PageContainer>
  );
});

export default StaffManagementDesktop;
