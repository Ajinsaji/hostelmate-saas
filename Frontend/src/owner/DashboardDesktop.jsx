import { memo } from "react";
import {
  Wallet,
  FileText,
  IndianRupee,
  Building2,
  AlertTriangle,
  Receipt,
  UserPlus,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  HardDrive,
  PlusCircle,
  Calendar,
  Wrench,
  Percent,
  Users,
  RefreshCw,
  CheckCircle2,
  MapPin,
} from "lucide-react";
import { useTheme } from "../design-system/ThemeProvider";
import {
  Card,
  DashboardCard,
  MetricCard,
  Button,
  Badge,
  ProgressBar,
  SectionHeader,
  EmptyState,
  ErrorState,
} from "../design-system/components";
import { useCurrentStorage } from "../contexts/HostelContext";
import { deriveBedMetrics } from "./bedMetrics";
import SubscriptionBanner from "../components/SubscriptionBanner";
import WorkspaceActivity from "./WorkspaceActivity";
import WorkspaceInsights from "./WorkspaceInsights";
import TodayTasksWidget from "../components/TodayTasksWidget";

export const DashboardDesktop = memo(function DashboardDesktop({
  stats,
  statsLoading,
  statsError,
  onRetry,
  pendingCount,
  workspaceData,
  hostels = [],
  recentPayments = [],
  subscriptionData,
  activeHostelId,
  switchHostel,
  vacantRoomsCount,
  attentionMetrics,
  ownerName,
  hostel,
  navigate,
  aiSuggestionsOpen,
  setAiSuggestionsOpen,
}) {
  const { colors } = useTheme();
  const { storage } = useCurrentStorage();

  const activeHostelName = hostel?.name || hostel?.hostelName || "";
  const bedMetrics = Array.isArray(stats?.beds) ? deriveBedMetrics(stats.beds) : null;
  const totalBeds = bedMetrics ? bedMetrics.totalBeds : (stats?.totalBeds || 0);
  const occupiedBeds = bedMetrics ? bedMetrics.occupiedBeds : (stats?.occupiedBeds || 0);
  const availableBeds = bedMetrics
    ? bedMetrics.vacantBeds
    : (stats?.vacantBeds !== undefined
        ? Math.max(0, Number(stats.vacantBeds))
        : Math.max(0, Number(stats?.vacancy ?? 0)));
  const occupancyRate = bedMetrics
    ? bedMetrics.occupancyPercentage
    : (stats?.occupancyRate || (totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0));
  const pendingRentAmount = stats?.pendingRent || 0;
  const activeResidentsCount = stats?.residents ?? occupiedBeds ?? 0;
  const effectivePendingCount = attentionMetrics?.pendingAdmissionsCount ?? stats?.pendingAdmissions ?? pendingCount ?? 0;

  // Portfolio hostels: prefer authoritative /api/owner/hostels, fallback to workspaceData.hostels
  const portfolioHostels = hostels.length > 0 ? hostels : (workspaceData?.hostels || []);
  const hasMultipleHostels = portfolioHostels.length > 1;

  // Storage calculation
  const usedMB = workspaceData?.storage?.usedMB || storage?.used || 0;
  const limitMB = workspaceData?.storage?.limitMB || (storage?.limit ? (storage.limit * 1024) : 5120);
  const usedFormatted = typeof usedMB === "number" ? (usedMB < 1024 ? `${usedMB.toFixed(1)} MB` : `${(usedMB / 1024).toFixed(1)} GB`) : `${usedMB}`;
  const limitFormatted = typeof limitMB === "number" ? (limitMB < 1024 ? `${limitMB} MB` : `${(limitMB / 1024).toFixed(0)} GB`) : `${limitMB}`;
  const storagePercent = limitMB > 0 ? Math.min(100, Math.round((usedMB / limitMB) * 100)) : 0;

  return (
    <div className="space-y-6">
      {/* Dynamic Subscription / Free Trial / Expiry Banner */}
      {subscriptionData && (
        <SubscriptionBanner
          status={subscriptionData.status || subscriptionData.subscription?.status}
          daysLeft={subscriptionData.daysRemaining ?? subscriptionData.subscription?.daysRemaining ?? subscriptionData.daysLeft}
          trialEndDate={subscriptionData.trialEndDate ?? subscriptionData.subscription?.trialEndDate ?? subscriptionData.subscription?.expiresAt}
          expiryDate={subscriptionData.endDate ?? subscriptionData.subscription?.endDate ?? subscriptionData.subscription?.expiresAt}
          warningLevel={subscriptionData.warningLevel}
          isTrial={subscriptionData.isTrial ?? subscriptionData.subscription?.isTrial}
        />
      )}

      {/* 1. Executive Header */}
      <div
        className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 rounded-2xl border p-5"
        style={{ background: colors.background.card || "#131C2E", borderColor: colors.border.default || "#202B45" }}
      >
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl font-extrabold text-white tracking-tight m-0">
              Operations Overview
            </h1>
            <Badge variant="success" size="sm">Active Workspace</Badge>
          </div>
          <p className="text-sm text-[#94A3B8] mt-1 m-0">
            Welcome back, <span className="text-white font-semibold">{ownerName || "Hostel Owner"}</span>
            {activeHostelName ? ` • ${activeHostelName}` : ""}
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {hasMultipleHostels && (
            <Button
              variant="secondary"
              size="sm"
              icon={Building2}
              onClick={() => navigate("/owner/hostels")}
            >
              Portfolio ({portfolioHostels.length})
            </Button>
          )}
          <Button
            variant="secondary"
            size="sm"
            icon={RefreshCw}
            onClick={onRetry}
            loading={statsLoading}
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* Error State Banner if stats failed */}
      {statsError && (
        <ErrorState
          title="Could not refresh dashboard metrics"
          description={statsError}
          onRetry={onRetry}
        />
      )}

      {/* Multi-Hostel Portfolio Switcher (Only when owner manages > 1 hostel) */}
      {hasMultipleHostels && (
        <section>
          <SectionHeader
            title="Your Hostel Portfolio"
            subtitle="Switch active property context or open hostel settings"
            action={
              <button
                type="button"
                onClick={() => navigate("/owner/hostels")}
                className="text-xs font-bold text-[#22C55E] hover:text-[#4ADE80] hover:underline flex items-center gap-1 bg-transparent border-0 cursor-pointer"
              >
                Manage All <ArrowRight size={14} />
              </button>
            }
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-3">
            {portfolioHostels.map((h) => {
              const hId = h._id || h.id;
              const isActive = hId === activeHostelId;
              const hName = h.hostelName || h.name || "Hostel";
              return (
                <Card
                  key={hId}
                  hover
                  padding="md"
                  onClick={() => switchHostel(h)}
                  className="transition-all"
                  style={{
                    borderColor: isActive ? "#22C55E" : (colors.border.default || "#202B45"),
                    background: isActive ? "rgba(34, 197, 94, 0.06)" : (colors.background.card || "#131C2E"),
                  }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                        style={{
                          background: isActive ? "rgba(34, 197, 94, 0.16)" : "rgba(255, 255, 255, 0.05)",
                          color: isActive ? "#22C55E" : "#94A3B8",
                        }}
                      >
                        <Building2 size={18} />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-sm font-bold text-white truncate m-0">
                          {hName}
                        </h4>
                        <div className="flex items-center gap-1 text-xs text-[#94A3B8] mt-0.5 truncate">
                          <MapPin size={12} className="shrink-0" />
                          <span className="truncate">{h.city || h.district || h.address || "Location not set"}</span>
                        </div>
                      </div>
                    </div>
                    {isActive ? (
                      <Badge variant="success" size="sm">
                        <span className="inline-flex items-center gap-1">
                          <CheckCircle2 size={11} /> Active
                        </span>
                      </Badge>
                    ) : (
                      <span className="text-[11px] font-semibold text-[#94A3B8] px-2 py-0.5 rounded-md border border-[#202B45]">
                        Switch
                      </span>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        </section>
      )}

      {/* 2. PRIMARY KPI CARDS */}
      <section>
        <SectionHeader title="How is my hostel today?" subtitle="Live operational and financial metrics" />
        {statsLoading && !stats?.rooms && !stats?.totalBeds ? (
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mt-3">
            {[1, 2, 3, 4, 5].map((n) => (
              <div
                key={n}
                className="h-28 rounded-2xl border border-[#202B45] bg-[#131C2E] animate-pulse p-4"
              >
                <div className="h-3 w-24 bg-white/10 rounded mb-3" />
                <div className="h-7 w-20 bg-white/10 rounded mb-2" />
                <div className="h-3 w-28 bg-white/5 rounded" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mt-3">
            <MetricCard
              title="Today's Revenue"
              value={`₹${(stats.todayCollection || 0).toLocaleString()}`}
              icon={IndianRupee}
              trend="Collected Today"
              trendDirection="up"
            />
            <MetricCard
              title="Pending Rent"
              value={`₹${pendingRentAmount.toLocaleString()}`}
              icon={Wallet}
              trend={pendingRentAmount > 0 ? "Awaiting Collection" : "All Dues Cleared"}
              trendDirection={pendingRentAmount > 0 ? "down" : "up"}
            />
            <MetricCard
              title="Occupancy"
              value={`${occupancyRate}%`}
              icon={Percent}
              trend={`${occupiedBeds} / ${totalBeds} Beds`}
              trendDirection="up"
            />
            <MetricCard
              title="Active Residents"
              value={activeResidentsCount.toString()}
              icon={Users}
              trend={`${availableBeds} Beds Available`}
              trendDirection="neutral"
            />
            <MetricCard
              title="Pending Requests"
              value={effectivePendingCount.toString()}
              icon={UserPlus}
              trend={effectivePendingCount > 0 ? `${effectivePendingCount} Awaiting Review` : "All Caught Up"}
              trendDirection={effectivePendingCount > 0 ? "down" : "neutral"}
            />
          </div>
        )}
      </section>

      {/* 3. QUICK ACTIONS */}
      <section>
        <SectionHeader title="Quick Actions" subtitle="Frequently used operational workflows" />
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3 mt-3">
          <Button variant="primary" fullWidth icon={UserPlus} onClick={() => navigate("/residents?action=add")}>
            Add Resident
          </Button>
          <Button variant="secondary" fullWidth icon={Wallet} onClick={() => navigate("/payments?action=collect")}>
            Collect Rent
          </Button>
          <Button variant="secondary" fullWidth icon={UserPlus} onClick={() => navigate("/admissions")}>
            Admissions
          </Button>
          <Button variant="secondary" fullWidth icon={Receipt} onClick={() => navigate("/owner/expense-dashboard?action=add")}>
            Add Expense
          </Button>
          <Button variant="secondary" fullWidth icon={PlusCircle} onClick={() => navigate("/rooms")}>
            Add Room
          </Button>
          <Button variant="secondary" fullWidth icon={FileText} onClick={() => navigate("/reports")}>
            Reports
          </Button>
        </div>
      </section>

      {/* 4. 2-COLUMN OPERATIONAL GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Needs Attention + Today's Tasks */}
        <div className="space-y-6">
          <div>
            <SectionHeader title="Needs Attention" subtitle="Items requiring immediate review" />
            <DashboardCard padding="md" className="mt-3">
              <div className="divide-y" style={{ borderColor: colors.border.default || "#202B45" }}>
                {/* Row 1: Pay Today */}
                <div
                  onClick={() => navigate("/payments")}
                  className="flex items-center justify-between p-3 cursor-pointer hover:bg-white/[0.03] rounded-xl transition min-h-[52px]"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-sky-500/10 text-sky-400 shrink-0">
                      <Calendar size={20} />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">Pay Today</div>
                      <div className="text-xs text-[#94A3B8]">
                        {attentionMetrics?.payTodayCount || 0} residents with rent due today
                        {attentionMetrics?.payTodayAmount > 0 && ` (₹${attentionMetrics.payTodayAmount.toLocaleString()})`}
                      </div>
                    </div>
                  </div>
                  <Badge variant={attentionMetrics?.payTodayCount > 0 ? "warning" : "neutral"} size="sm">
                    {attentionMetrics?.payTodayCount > 0 ? `${attentionMetrics.payTodayCount} Due` : "None"}
                  </Badge>
                </div>

                {/* Row 2: Overdue Payments */}
                <div
                  onClick={() => navigate("/payments?tab=pending")}
                  className="flex items-center justify-between p-3 cursor-pointer hover:bg-white/[0.03] rounded-xl transition min-h-[52px]"
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${(attentionMetrics?.overdueCount > 0 || pendingRentAmount > 0) ? "bg-rose-500/10 text-rose-400" : "bg-emerald-500/10 text-emerald-400"} shrink-0`}>
                      <AlertTriangle size={20} />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">Overdue Payments</div>
                      <div className={`text-xs ${(attentionMetrics?.overdueCount > 0 || pendingRentAmount > 0) ? "text-rose-400" : "text-[#94A3B8]"}`}>
                        {attentionMetrics?.overdueCount > 0
                          ? `${attentionMetrics.overdueCount} residents overdue`
                          : pendingRentAmount > 0
                          ? "Pending overdue"
                          : "0 residents overdue"}
                        {(attentionMetrics?.overdueAmount > 0 || pendingRentAmount > 0) &&
                          ` (₹${(attentionMetrics?.overdueAmount || pendingRentAmount).toLocaleString()})`}
                      </div>
                    </div>
                  </div>
                  <Badge variant={(attentionMetrics?.overdueCount > 0 || pendingRentAmount > 0) ? "danger" : "success"} size="sm">
                    {(attentionMetrics?.overdueCount > 0 || pendingRentAmount > 0) ? "Action" : "Clear"}
                  </Badge>
                </div>

                {/* Row 3: Pending Admissions */}
                <div
                  onClick={() => navigate("/admissions")}
                  className="flex items-center justify-between p-3 cursor-pointer hover:bg-white/[0.03] rounded-xl transition min-h-[52px]"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 shrink-0">
                      <UserPlus size={20} />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">Pending Admissions</div>
                      <div className={`text-xs ${effectivePendingCount > 0 ? "text-amber-400" : "text-[#94A3B8]"}`}>
                        {effectivePendingCount} pending applicant{effectivePendingCount !== 1 ? "s" : ""}
                      </div>
                    </div>
                  </div>
                  <Badge variant={effectivePendingCount > 0 ? "warning" : "neutral"} size="sm">
                    {effectivePendingCount > 0 ? `${effectivePendingCount} Pending` : "None"}
                  </Badge>
                </div>

                {/* Row 4: Maintenance Requests */}
                <div
                  onClick={() => navigate("/rooms")}
                  className="flex items-center justify-between p-3 cursor-pointer hover:bg-white/[0.03] rounded-xl transition min-h-[52px]"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400 shrink-0">
                      <Wrench size={20} />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">Maintenance Requests</div>
                      <div className="text-xs text-[#94A3B8]">
                        {attentionMetrics?.maintenanceCount || 0} open maintenance ticket{attentionMetrics?.maintenanceCount !== 1 ? "s" : ""}
                      </div>
                    </div>
                  </div>
                  <Badge variant={attentionMetrics?.maintenanceCount > 0 ? "warning" : "success"} size="sm">
                    {attentionMetrics?.maintenanceCount > 0 ? `${attentionMetrics.maintenanceCount} Open` : "All Good"}
                  </Badge>
                </div>
              </div>
            </DashboardCard>
          </div>

          {/* Today's Tasks Widget */}
          <TodayTasksWidget />
        </div>

        {/* Right Column: Occupancy, Recent Payments & Storage */}
        <div className="space-y-6">
          <div>
            <SectionHeader title="Occupancy & Capacity" subtitle="Current resident distribution and bed availability" />
            <DashboardCard padding="md" className="mt-3">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-4xl font-extrabold text-white leading-none">
                    {occupancyRate}%
                  </div>
                  <div className="text-sm text-[#94A3B8] mt-1.5">
                    {occupiedBeds} / {totalBeds} beds occupied
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1.5 text-xs sm:text-sm">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-400">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    {occupiedBeds} Occupied
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#94A3B8]">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-500" />
                    {availableBeds} Available
                  </span>
                </div>
              </div>

              <div className="mt-4">
                <ProgressBar value={occupancyRate} max={100} color="primary" height="10px" />
              </div>

              <div className="mt-4 pt-3 border-t flex justify-between items-center" style={{ borderColor: colors.border.default || "#202B45" }}>
                <span className="text-xs sm:text-sm text-[#94A3B8]">
                  {vacantRoomsCount} room{vacantRoomsCount !== 1 ? "s" : ""} currently have vacancies
                </span>
                <button
                  type="button"
                  onClick={() => navigate("/rooms?filter=vacant")}
                  className="text-xs font-bold text-[#22C55E] hover:text-[#4ADE80] hover:underline flex items-center gap-1 bg-transparent border-0 cursor-pointer min-h-[36px]"
                >
                  View Rooms <ArrowRight size={14} />
                </button>
              </div>
            </DashboardCard>
          </div>

          {/* Recent Payments */}
          <div>
            <SectionHeader
              title="Recent Payments"
              subtitle="Latest rent collections recorded"
              action={
                <button
                  type="button"
                  onClick={() => navigate("/payments")}
                  className="text-xs font-bold text-[#22C55E] hover:text-[#4ADE80] hover:underline flex items-center gap-1 bg-transparent border-0 cursor-pointer"
                >
                  View All <ArrowRight size={14} />
                </button>
              }
            />
            <DashboardCard padding="md" className="mt-3">
              {recentPayments.length === 0 ? (
                <EmptyState
                  icon={Wallet}
                  title="No recent payments"
                  description="Recorded rent payments will appear here."
                  action={{ label: "Collect Rent", onClick: () => navigate("/payments?action=collect") }}
                />
              ) : (
                <div className="divide-y" style={{ borderColor: colors.border.default || "#202B45" }}>
                  {recentPayments.map((p) => {
                    const residentName = p.residentId?.name || p.residentName || "Resident";
                    const amount = Number(p.amountPaid ?? p.amount ?? 0);
                    const method = p.paymentMode || p.paymentMethod || "Payment";
                    const dateStr = p.paymentDate || p.createdAt;
                    return (
                      <div key={p._id || p.id} className="py-2.5 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-white truncate">{residentName}</div>
                          <div className="text-xs text-[#94A3B8] flex items-center gap-2 mt-0.5">
                            <span>{method}</span>
                            {dateStr && (
                              <>
                                <span>•</span>
                                <span>{new Date(dateStr).toLocaleDateString()}</span>
                              </>
                            )}
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-sm font-bold text-[#22C55E]">
                            +₹{amount.toLocaleString()}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </DashboardCard>
          </div>

          {/* Cloud Storage Widget */}
          <div>
            <SectionHeader title="Cloud Storage" />
            <DashboardCard padding="md" className="mt-3">
              <div className="flex justify-between items-center mb-3">
                <div className="flex items-center gap-2">
                  <HardDrive size={18} className="text-[#22C55E]" />
                  <span className="text-sm font-bold text-white">Drive Storage</span>
                </div>
                <Badge variant="success" size="sm">Active</Badge>
              </div>
              <ProgressBar value={storagePercent} max={100} showLabel label={`${usedFormatted} / ${limitFormatted} Used`} color="primary" height="8px" />
              <div className="mt-3 pt-3 border-t flex justify-between items-center" style={{ borderColor: colors.border.default || "#202B45" }}>
                <span className="text-xs text-[#94A3B8]">Encrypted sync</span>
                <button
                  type="button"
                  onClick={() => navigate("/owner/storage-center")}
                  className="text-xs font-bold text-[#22C55E] hover:text-[#4ADE80] hover:underline flex items-center gap-1 bg-transparent border-0 cursor-pointer min-h-[36px]"
                >
                  Manage <ArrowRight size={14} />
                </button>
              </div>
            </DashboardCard>
          </div>
        </div>
      </div>

      {/* 5. BELOW THE FOLD (AI Insights & Activity) */}
      <div className="pt-6 border-t space-y-6" style={{ borderColor: colors.border.default || "#202B45" }}>
        <DashboardCard padding="md">
          <div
            onClick={() => setAiSuggestionsOpen(!aiSuggestionsOpen)}
            className="flex justify-between items-center cursor-pointer min-h-[44px]"
          >
            <h3 className="text-base font-bold text-white m-0">
              AI Insights & Recommendations
            </h3>
            {aiSuggestionsOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </div>

          {aiSuggestionsOpen && (
            <div className="pt-4 mt-3 border-t" style={{ borderColor: colors.border.default || "#202B45" }}>
              <WorkspaceInsights />
            </div>
          )}
        </DashboardCard>

        <div className="space-y-3">
          <SectionHeader title="Recent Activity" subtitle="Real-time log of administrative and operational updates" />
          <WorkspaceActivity />
        </div>
      </div>
    </div>
  );
});

export default DashboardDesktop;
