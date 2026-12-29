import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Building2,
  MapPin,
  Phone,
  Mail,
  CheckCircle2,
  ArrowRightLeft,
  Settings,
  ShieldCheck,
  Eye,
} from "lucide-react";

import { api } from "../services/api";
import { useCurrentHostel } from "../contexts/HostelContext";
import {
  PageHeader,
  StatCard,
  DataTable,
  SearchFilterBar,
  SideDrawer,
  StatusBadge,
  Button,
  LoadingState,
  EmptyState,
} from "../design-system/components";

export default function HostelManagement() {
  const navigate = useNavigate();
  const { hostel, activeHostelId, switchHostel } = useCurrentHostel();

  const [hostels, setHostels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [switchingId, setSwitchingId] = useState(null);

  // Drawer state for hostel overview
  const [selectedHostel, setSelectedHostel] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const fetchHostels = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get("/api/owner/hostels");
      if (res.data?.success && Array.isArray(res.data.hostels)) {
        setHostels(res.data.hostels);
      } else if (Array.isArray(res.data)) {
        setHostels(res.data);
      } else {
        setHostels([]);
      }
    } catch (err) {
      if (err?.message === "STALE_PROPERTY_CONTEXT") return;
      console.error("Failed to load authorized hostels:", err);
      setError("Unable to retrieve authorized properties. Please verify your connection.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchHostels();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchHostels]);

  // Handle switching active hostel operational context
  const handleSwitchContext = async (targetHostel) => {
    const targetId = targetHostel._id || targetHostel.id;
    if (!targetId || targetId === activeHostelId || switchingId) return;

    try {
      setSwitchingId(targetId);
      // Dispatch server switch endpoint if available
      try {
        await api.post("/api/owner/switch-hostel", { hostelId: targetId });
      } catch (err) {
        // Continue with client context switch if backend switch succeeds or is handled via context
        console.warn("Backend switch-hostel endpoint note:", err?.message);
      }

      // Update client context, local storage, and broadcast
      switchHostel({
        id: targetId,
        _id: targetId,
        name: targetHostel.hostelName || targetHostel.name || "Hostel",
        hostelName: targetHostel.hostelName || targetHostel.name || "Hostel",
        ...targetHostel,
      });

      toast.success(`Switched active context to ${targetHostel.hostelName || targetHostel.name || "selected hostel"}`);
    } catch {
      toast.error("Failed to switch hostel context.");
    } finally {
      setSwitchingId(null);
    }
  };

  const handleOpenOverview = (h) => {
    setSelectedHostel(h);
    setDrawerOpen(true);
  };

  // Filtered hostels
  const filteredHostels = useMemo(() => {
    return hostels.filter((h) => {
      const term = search.trim().toLowerCase();
      const name = (h.hostelName || h.name || "").toLowerCase();
      const address = (h.address || "").toLowerCase();
      const city = (h.city || h.district || "").toLowerCase();
      const phone = (h.phone || "").toLowerCase();

      const matchesSearch = !term || name.includes(term) || address.includes(term) || city.includes(term) || phone.includes(term);

      const isActive = (h._id || h.id) === activeHostelId;
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && isActive) ||
        (statusFilter === "inactive" && !isActive);

      return matchesSearch && matchesStatus;
    });
  }, [hostels, search, statusFilter, activeHostelId]);

  // Operational metrics
  const totalHostels = hostels.length;
  const currentHostelObj = hostels.find((h) => (h._id || h.id) === activeHostelId) || hostel;
  const totalCapacity = hostels.reduce((acc, h) => acc + (Number(h.capacity) || Number(h.totalBeds) || 0), 0);
  const totalRoomsCount = hostels.reduce((acc, h) => acc + (Number(h.roomsCount) || Number(h.totalRooms) || 0), 0);

  // Table columns definition
  const columns = [
    {
      key: "name",
      label: "Hostel Name & Context",
      sortable: true,
      render: (_, row) => {
        const rowId = row._id || row.id;
        const isActive = rowId === activeHostelId;
        return (
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                isActive
                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                  : "bg-slate-800 text-slate-400 border border-slate-700"
              }`}
            >
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-white text-sm flex items-center gap-2">
                <span>{row.hostelName || row.name || "Unnamed Hostel"}</span>
                {isActive && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black tracking-wide bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 uppercase">
                    <CheckCircle2 size={10} /> Active Context
                  </span>
                )}
              </div>
              <div className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                <MapPin size={12} className="text-slate-500 shrink-0" />
                <span className="truncate max-w-[220px]">
                  {[row.address, row.city || row.district].filter(Boolean).join(", ") || "Location not set"}
                </span>
              </div>
            </div>
          </div>
        );
      },
    },
    {
      key: "contact",
      label: "Contact",
      render: (_, row) => (
        <div className="text-xs space-y-1">
          {row.phone && (
            <div className="flex items-center gap-1.5 text-slate-300">
              <Phone size={12} className="text-slate-500" />
              <span>{row.phone}</span>
            </div>
          )}
          {row.email && (
            <div className="flex items-center gap-1.5 text-slate-400">
              <Mail size={12} className="text-slate-500" />
              <span className="truncate max-w-[180px]">{row.email}</span>
            </div>
          )}
          {!row.phone && !row.email && <span className="text-slate-500 italic">No contact details</span>}
        </div>
      ),
    },
    {
      key: "capacity",
      label: "Capacity",
      sortable: true,
      render: (_, row) => (
        <div className="text-xs text-slate-300">
          <div className="font-semibold text-white">
            {row.capacity || row.totalBeds || 0} Beds
          </div>
          <div className="text-slate-400">
            {row.roomsCount || row.totalRooms || 0} Rooms
          </div>
        </div>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (_, row) => {
        const rowId = row._id || row.id;
        const isActive = rowId === activeHostelId;
        return (
          <StatusBadge
            status={isActive ? "active" : "approved"}
            label={isActive ? "Active Workspace" : "Authorized"}
          />
        );
      },
    },
    {
      key: "actions",
      label: "Actions",
      className: "text-right",
      render: (_, row) => {
        const rowId = row._id || row.id;
        const isActive = rowId === activeHostelId;
        const isSwitching = switchingId === rowId;

        return (
          <div className="flex items-center justify-end gap-2">
            <Button
              variant="ghost"
              size="sm"
              icon={Eye}
              onClick={() => handleOpenOverview(row)}
            >
              Overview
            </Button>
            {isActive ? (
              <Button
                variant="secondary"
                size="sm"
                icon={Settings}
                onClick={() => navigate("/owner/settings")}
              >
                Settings
              </Button>
            ) : (
              <Button
                variant="primary"
                size="sm"
                icon={ArrowRightLeft}
                loading={isSwitching}
                onClick={() => handleSwitchContext(row)}
              >
                Switch Context
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Hostel Management"
        subtitle="Manage authorized properties, monitor property capacity, and select operational context"
        badge={
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <ShieldCheck size={14} /> Operational Foundation
          </span>
        }
        actions={
          <Button
            variant="secondary"
            icon={Settings}
            onClick={() => navigate("/owner/settings")}
          >
            Property Settings
          </Button>
        }
      />

      {/* Operational Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Authorized Hostels"
          value={totalHostels}
          icon={Building2}
          loading={loading}
          trendLabel="Operational Properties"
        />
        <StatCard
          label="Active Workspace"
          value={currentHostelObj?.hostelName || currentHostelObj?.name || "None Selected"}
          icon={CheckCircle2}
          loading={loading}
          trendLabel="Active Property"
        />
        <StatCard
          label="Combined Capacity"
          value={`${totalCapacity} Beds`}
          icon={ShieldCheck}
          loading={loading}
          trendLabel="Registered Beds"
        />
        <StatCard
          label="Total Rooms"
          value={`${totalRoomsCount} Rooms`}
          icon={Building2}
          loading={loading}
          trendLabel="Across Properties"
        />
      </div>

      {/* Filter and Search Bar */}
      <SearchFilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search properties by name, city, or phone..."
        filters={[
          {
            key: "status",
            label: "Filter Context",
            value: statusFilter,
            onChange: setStatusFilter,
            options: [
              { label: "All Properties", value: "all" },
              { label: "Active Context Only", value: "active" },
              { label: "Other Authorized", value: "inactive" },
            ],
          },
        ]}
        onReset={() => {
          setSearch("");
          setStatusFilter("all");
        }}
      />

      {/* Data Table */}
      {loading ? (
        <LoadingState message="Loading authorized hostel properties..." />
      ) : error ? (
        <EmptyState
          title="Error Loading Properties"
          description={error}
          action={{
            label: "Retry Connection",
            onClick: fetchHostels,
          }}
        />
      ) : filteredHostels.length === 0 ? (
        <EmptyState
          title="No Properties Found"
          description={
            search || statusFilter !== "all"
              ? "No hostel matches the specified search or filter criteria."
              : "No authorized hostel properties are associated with this account."
          }
          action={
            search || statusFilter !== "all"
              ? {
                  label: "Clear Filters",
                  onClick: () => {
                    setSearch("");
                    setStatusFilter("all");
                  },
                }
              : undefined
          }
        />
      ) : (
        <DataTable
          columns={columns}
          data={filteredHostels}
          keyExtractor={(item) => item._id || item.id}
          bordered
        />
      )}

      {/* Hostel Details Overview Drawer */}
      <SideDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={selectedHostel?.hostelName || selectedHostel?.name || "Hostel Details"}
        subtitle="Operational Property Profile & Configuration"
        width="max-w-xl"
        footer={
          <div className="flex items-center justify-between w-full">
            <Button variant="ghost" onClick={() => setDrawerOpen(false)}>
              Close
            </Button>
            {selectedHostel && (selectedHostel._id || selectedHostel.id) !== activeHostelId ? (
              <Button
                variant="primary"
                icon={ArrowRightLeft}
                loading={switchingId === (selectedHostel._id || selectedHostel.id)}
                onClick={() => {
                  handleSwitchContext(selectedHostel);
                  setDrawerOpen(false);
                }}
              >
                Set Active Context
              </Button>
            ) : (
              <Button
                variant="secondary"
                icon={Settings}
                onClick={() => {
                  setDrawerOpen(false);
                  navigate("/owner/settings");
                }}
              >
                Configure Settings
              </Button>
            )}
          </div>
        }
      >
        {selectedHostel && (
          <div className="space-y-6 text-sm text-slate-300">
            {/* Identity & Status */}
            <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-wider text-slate-400 font-bold">Property Status</span>
                <StatusBadge
                  status={(selectedHostel._id || selectedHostel.id) === activeHostelId ? "active" : "approved"}
                  label={(selectedHostel._id || selectedHostel.id) === activeHostelId ? "Active Context" : "Authorized Property"}
                />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">{selectedHostel.hostelName || selectedHostel.name}</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  ID: <span className="font-mono text-slate-300">{selectedHostel._id || selectedHostel.id}</span>
                </p>
              </div>
            </div>

            {/* Address & Contact Information */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Address & Contact</h4>
              <div className="p-4 rounded-xl bg-slate-900/30 border border-slate-800 space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <MapPin size={16} className="text-emerald-400 mt-0.5 shrink-0" />
                  <div>
                    <div className="font-semibold text-white">Address</div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      {[selectedHostel.address, selectedHostel.district || selectedHostel.city, selectedHostel.state, selectedHostel.pincode]
                        .filter(Boolean)
                        .join(", ") || "Address not provided"}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 pt-2 border-t border-slate-800">
                  <Phone size={16} className="text-emerald-400 shrink-0" />
                  <div>
                    <span className="text-slate-400 text-xs">Phone: </span>
                    <span className="font-medium text-white text-xs">{selectedHostel.phone || "Not configured"}</span>
                  </div>
                </div>

                {selectedHostel.whatsapp && (
                  <div className="flex items-center gap-2.5">
                    <Phone size={16} className="text-emerald-400 shrink-0" />
                    <div>
                      <span className="text-slate-400 text-xs">WhatsApp: </span>
                      <span className="font-medium text-white text-xs">{selectedHostel.whatsapp}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Capacity & Spaces */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Capacity & Space</h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-slate-900/30 border border-slate-800">
                  <div className="text-xs text-slate-400">Total Rooms</div>
                  <div className="text-lg font-bold text-white mt-1">
                    {selectedHostel.roomsCount || selectedHostel.totalRooms || 0}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-900/30 border border-slate-800">
                  <div className="text-xs text-slate-400">Total Bed Capacity</div>
                  <div className="text-lg font-bold text-white mt-1">
                    {selectedHostel.capacity || selectedHostel.totalBeds || 0}
                  </div>
                </div>
              </div>
            </div>

            {/* Amenities */}
            {selectedHostel.amenities && (
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Amenities</h4>
                <div className="flex flex-wrap gap-2">
                  {(Array.isArray(selectedHostel.amenities)
                    ? selectedHostel.amenities
                    : String(selectedHostel.amenities).split(",")
                  ).map((amenity, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-800 text-slate-200 border border-slate-700"
                    >
                      {amenity.trim()}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Rules / Description */}
            {(selectedHostel.rules || selectedHostel.description) && (
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Hostel Rules & Policies</h4>
                <div className="p-3.5 rounded-xl bg-slate-900/30 border border-slate-800 text-xs text-slate-300 whitespace-pre-line leading-relaxed">
                  {selectedHostel.rules || selectedHostel.description}
                </div>
              </div>
            )}
          </div>
        )}
      </SideDrawer>
    </div>
  );
}
