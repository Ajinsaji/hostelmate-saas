import { useEffect, useState, useCallback, memo } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";
import { isSaaSBillingEnabled } from "../config/featureFlags";
import { useCurrentHostel, usePendingAdmissions } from "../contexts/HostelContext";
import useIsMobile from "../hooks/useIsMobile";
import DashboardMobile from "./DashboardMobile";
import DashboardDesktop from "./DashboardDesktop";

export const Dashboard = memo(function Dashboard() {
  const navigate = useNavigate();
  const { hostel, switchHostel } = useCurrentHostel();
  const { updatePendingAdmissionsCount } = usePendingAdmissions();
  const isMobile = useIsMobile();

  const [stats, setStats] = useState({
    residents: 0,
    rooms: 0,
    occupancyRate: 0,
    pendingRent: 0,
    todayCollection: 0,
    pendingAdmissions: 0,
    newAdmissionsToday: 0,
    totalBeds: 0,
    occupiedBeds: 0,
  });

  const [pendingCount, setPendingCount] = useState(0);
  const [workspaceData, setWorkspaceData] = useState(null);
  const [hostels, setHostels] = useState([]);
  const [recentPayments, setRecentPayments] = useState([]);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState(null);
  const [subscriptionData, setSubscriptionData] = useState(null);
  const [ownerName, setOwnerName] = useState(() => {
    const user = JSON.parse(localStorage.getItem("ownerUser") || "null");
    return user?.ownerName || "Hostel Owner";
  });
  const [aiSuggestionsOpen, setAiSuggestionsOpen] = useState(false);
  const [attentionMetrics, setAttentionMetrics] = useState({
    payTodayCount: 0,
    payTodayAmount: 0,
    overdueCount: 0,
    overdueAmount: 0,
    pendingAdmissionsCount: 0,
    maintenanceCount: 0,
    loading: true,
  });

  const activeHostelId = hostel?.id || hostel?._id;

  const fetchStats = useCallback(async () => {
    try {
      setStatsLoading(true);
      setStatsError(null);
      const response = await api.get("/api/owner/dashboard");
      if (response.data.success) {
        const s = response.data.stats || {};
        setStats(s);
        const pCount = s.pendingAdmissions ?? 0;
        setPendingCount(pCount);
        updatePendingAdmissionsCount(pCount);

        if (response.data.owner?.ownerName) {
          setOwnerName(response.data.owner.ownerName);
        }

        if (response.data.hostel) {
          const h = response.data.hostel;
          if (!hostel?.name || hostel?.name === "Hostel" || !hostel?.id) {
            switchHostel({
              id: h._id || h.id,
              _id: h._id || h.id,
              name: h.hostelName || h.name || "",
              hostelName: h.hostelName || h.name || "",
              ...h,
            });
          }
        }
      }
    } catch (error) {
      console.warn("Unable to load dashboard stats.", error);
      setStatsError(error?.response?.data?.message || "Unable to load dashboard metrics. Check your connection and retry.");
    } finally {
      setStatsLoading(false);
    }
  }, [hostel, switchHostel, updatePendingAdmissionsCount]);

  const fetchSubscription = useCallback(async () => {
    if (!isSaaSBillingEnabled()) {
      setSubscriptionData(null);
      return;
    }
    try {
      const response = await api.get("/api/owner/subscription/dashboard");
      if (response.data?.success) {
        setSubscriptionData(response.data);
      }
    } catch (err) {
      console.warn("Unable to load subscription status.", err);
    }
  }, []);

  const fetchPendingAdmissionsCount = useCallback(async () => {
    try {
      const response = await api.get("/api/owner/admissions/pending");
      if (response.data && response.data.success) {
        const count = response.data.admissions?.length ?? 0;
        setPendingCount(count);
        updatePendingAdmissionsCount(count);
      }
    } catch (err) {
      console.warn("Could not retrieve pending admissions count", err);
    }
  }, [updatePendingAdmissionsCount]);

  const fetchAttentionMetrics = useCallback(async () => {
    try {
      const [invRes, maintRes, repRes] = await Promise.all([
        api.get("/api/rent-invoices?limit=250").catch(() => ({ data: null })),
        api.get("/api/maintenance").catch(() => ({ data: null })),
        api.get("/api/rent-reports/dashboard").catch(() => ({ data: null })),
      ]);

      const invoices = invRes.data?.invoices || [];
      const maintLogs = Array.isArray(maintRes.data?.logs) ? maintRes.data.logs : [];

      const now = new Date();
      const todayYear = now.getFullYear();
      const todayMonth = now.getMonth();
      const todayDate = now.getDate();
      const startOfToday = new Date(todayYear, todayMonth, todayDate, 0, 0, 0, 0);

      let payTodayAmount = 0;
      let overdueAmount = 0;
      const payTodayResidentIds = new Set();
      const overdueResidentIds = new Set();

      invoices.forEach((inv) => {
        if (inv.paymentStatus === "Cancelled" || inv.paymentStatus === "Paid") return;
        const bal = Number(inv.balanceAmount || 0);
        if (bal <= 0) return;

        // Unique resident key: handles populated residentId object or ObjectId string
        const residentKey = inv.residentId?._id
          ? String(inv.residentId._id)
          : (inv.residentId ? String(inv.residentId) : String(inv._id));

        if (inv.dueDate) {
          const d = new Date(inv.dueDate);
          const isToday =
            d.getFullYear() === todayYear &&
            d.getMonth() === todayMonth &&
            d.getDate() === todayDate;
          const isPast = d < startOfToday;

          if (isToday) {
            payTodayAmount += bal;
            if (residentKey) payTodayResidentIds.add(residentKey);
          } else if (isPast || inv.paymentStatus === "Overdue") {
            overdueAmount += bal;
            if (residentKey) overdueResidentIds.add(residentKey);
          }
        } else if (inv.paymentStatus === "Overdue") {
          overdueAmount += bal;
          if (residentKey) overdueResidentIds.add(residentKey);
        }
      });

      const payTodayResidentCount = payTodayResidentIds.size;
      const overdueResidentCount = overdueResidentIds.size;
      const totalOverdueAmount = repRes.data?.overdueCollection || overdueAmount;

      const openMaintenanceCount = maintLogs.filter(
        (m) => m.status !== "Completed" && m.status !== "Cancelled"
      ).length;

      setAttentionMetrics({
        payTodayCount: payTodayResidentCount,
        payTodayAmount,
        overdueCount: overdueResidentCount,
        overdueAmount: totalOverdueAmount,
        pendingAdmissionsCount: pendingCount,
        maintenanceCount: openMaintenanceCount,
        loading: false,
      });
    } catch (err) {
      console.warn("Failed to load attention metrics:", err);
      setAttentionMetrics((prev) => ({ ...prev, loading: false }));
    }
  }, [pendingCount]);

  const fetchWorkspaceOverview = useCallback(async () => {
    try {
      const response = await api.get("/api/v2/workspaces/overview");
      if (response.data && response.data.success) {
        setWorkspaceData(response.data);
      }
    } catch (err) {
      console.warn("Failed to load workspace overview.", err);
    }
  }, []);

  const fetchHostelsList = useCallback(async () => {
    try {
      const res = await api.get("/api/owner/hostels");
      if (res.data?.success && Array.isArray(res.data.hostels)) {
        setHostels(res.data.hostels);
      }
    } catch (err) {
      console.warn("Failed to load owner hostels list.", err);
    }
  }, []);

  const fetchRecentPayments = useCallback(async () => {
    try {
      const res = await api.get("/api/rent-payments?limit=5");
      const list = res.data?.payments || res.data?.data || [];
      if (Array.isArray(list)) {
        setRecentPayments(list.slice(0, 5));
      }
    } catch (err) {
      console.warn("Failed to load recent payments.", err);
    }
  }, []);

  const handleRefreshAll = useCallback(() => {
    fetchStats();
    fetchSubscription();
    fetchWorkspaceOverview();
    fetchHostelsList();
    fetchRecentPayments();
    fetchPendingAdmissionsCount();
    fetchAttentionMetrics();
  }, [
    fetchStats,
    fetchSubscription,
    fetchWorkspaceOverview,
    fetchHostelsList,
    fetchRecentPayments,
    fetchPendingAdmissionsCount,
    fetchAttentionMetrics,
  ]);

  useEffect(() => {
    const timer = setTimeout(() => {
      handleRefreshAll();
    }, 0);
    return () => clearTimeout(timer);
  }, [activeHostelId, handleRefreshAll]);

  const handleSelectHostel = useCallback(async (targetHostel) => {
    if (!targetHostel) return;
    const targetId = targetHostel._id || targetHostel.id;
    if (!targetId || targetId === activeHostelId) return;
    try {
      await api.post("/api/owner/switch-hostel", { hostelId: targetId }).catch(() => {});
    } finally {
      switchHostel({
        id: targetId,
        _id: targetId,
        name: targetHostel.hostelName || targetHostel.name || "Hostel",
        hostelName: targetHostel.hostelName || targetHostel.name || "Hostel",
        ...targetHostel,
      });
    }
  }, [activeHostelId, switchHostel]);

  const vacantRoomsCount =
    stats?.vacantRooms !== undefined
      ? Math.max(0, Number(stats.vacantRooms) || 0)
      : (stats?.rooms && Number(stats?.occupancyRate) === 0 ? Number(stats.rooms) : 0);

  if (isMobile) {
    return (
      <DashboardMobile
        stats={stats}
        statsLoading={statsLoading}
        statsError={statsError}
        onRetry={handleRefreshAll}
        pendingCount={pendingCount}
        workspaceData={workspaceData}
        hostels={hostels}
        recentPayments={recentPayments}
        subscriptionData={subscriptionData}
        activeHostelId={activeHostelId}
        switchHostel={handleSelectHostel}
        vacantRoomsCount={vacantRoomsCount}
        attentionMetrics={attentionMetrics}
        ownerName={ownerName}
        hostel={hostel}
        navigate={navigate}
      />
    );
  }

  return (
    <DashboardDesktop
      stats={stats}
      statsLoading={statsLoading}
      statsError={statsError}
      onRetry={handleRefreshAll}
      pendingCount={pendingCount}
      workspaceData={workspaceData}
      hostels={hostels}
      recentPayments={recentPayments}
      subscriptionData={subscriptionData}
      activeHostelId={activeHostelId}
      switchHostel={handleSelectHostel}
      vacantRoomsCount={vacantRoomsCount}
      attentionMetrics={attentionMetrics}
      ownerName={ownerName}
      hostel={hostel}
      navigate={navigate}
      aiSuggestionsOpen={aiSuggestionsOpen}
      setAiSuggestionsOpen={setAiSuggestionsOpen}
    />
  );
});

export default Dashboard;
