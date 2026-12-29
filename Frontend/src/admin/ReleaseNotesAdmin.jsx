import { useState, useEffect } from "react";
import { Plus, Trash2, Rocket, BellRing } from "lucide-react";
import toast from "react-hot-toast";
import api from "../utils/apiClient";
import ConfirmDialog from "../superadmin/components/modals/ConfirmDialog";
import { PageContainer } from "../design-system/layouts/PageContainer";
import { Card } from "../design-system/components/Card";

export default function ReleaseNotesAdmin() {
  const [loading, setLoading] = useState(true);
  const [releases, setReleases] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notifyingId, setNotifyingId] = useState(null);
  const [form, setForm] = useState({
    version: "",
    title: "",
    description: "",
    type: "optional",
    published: true,
    sendPush: true,
    pushTitle: "",
    pushMessage: "",
    newFeaturesStr: "",
    improvementsStr: "",
    bugFixesStr: ""
  });

  const fetchReleases = async () => {
    try {
      setLoading(true);
      const res = await api.get("/api/v2/releases");
      if (res.data?.success) setReleases(res.data.releases || []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load release history");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchReleases();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const handleCreateRelease = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const payload = {
        version: form.version,
        title: form.title,
        description: form.description,
        type: form.type,
        published: form.published,
        sendPush: Boolean(form.published && form.sendPush),
        pushTitle: form.pushTitle.trim() || undefined,
        pushMessage: form.pushMessage.trim() || undefined,
        newFeatures: form.newFeaturesStr ? form.newFeaturesStr.split("\n").filter(Boolean) : [],
        improvements: form.improvementsStr ? form.improvementsStr.split("\n").filter(Boolean) : [],
        bugFixes: form.bugFixesStr ? form.bugFixesStr.split("\n").filter(Boolean) : []
      };

      const res = await api.post("/api/v2/releases", payload);
      if (res.data?.success) {
        const pushRes = res.data.pushResult;
        if (pushRes?.reason === "firebase_not_initialized") {
          toast("Release published, but Firebase Admin is not configured on backend so push was not sent.", { icon: "⚠️" });
        } else if (pushRes?.success && !pushRes?.skipped) {
          toast.success(`Release published & pushed to ${pushRes.stats?.successCount || 0} device(s)!`);
        } else {
          toast.success("Release notes published!");
        }
        setShowModal(false);
        setForm({
          version: "",
          title: "",
          description: "",
          type: "optional",
          published: true,
          sendPush: true,
          pushTitle: "",
          pushMessage: "",
          newFeaturesStr: "",
          improvementsStr: "",
          bugFixesStr: ""
        });
        fetchReleases();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to publish release");
    } finally {
      setSaving(false);
    }
  };

  const handleSendPush = async (rel) => {
    if (!rel?._id || rel.pushNotificationSent) return;
    try {
      setNotifyingId(rel._id);
      const res = await api.post(`/api/v2/releases/${rel._id}/notify`, {
        pushTitle: rel.pushTitle || `HostelMate ${rel.version} Released!`,
        pushMessage: rel.pushMessage || rel.description,
      });
      if (res.data?.skipped) {
        toast("No active registered devices to notify.", { icon: "ℹ️" });
      } else if (res.data?.success) {
        toast.success(`Sent to ${res.data?.stats?.successCount || 0} device(s)!`);
      } else {
        toast.error(res.data?.message || "Push notification could not be sent");
      }
      fetchReleases();
    } catch (err) {
      const msg = err.response?.data?.reason === "firebase_not_initialized"
        ? "Firebase Admin credentials are not configured on backend."
        : err.response?.data?.message || "Failed to send push notification";
      toast.error(msg);
      fetchReleases();
    } finally {
      setNotifyingId(null);
    }
  };

  const [deleteTargetId, setDeleteTargetId] = useState(null);

  const confirmDeleteRelease = async () => {
    if (!deleteTargetId) return;
    try {
      const res = await api.delete(`/api/v2/releases/${deleteTargetId}`);
      if (res.data?.success) {
        toast.success("Release note deleted");
        fetchReleases();
      }
    } catch {
      toast.error("Deletion failed");
    } finally {
      setDeleteTargetId(null);
    }
  };

  const handleDelete = (id) => {
    setDeleteTargetId(id);
  };

  return (
    <PageContainer className="pt-6 pb-24 space-y-6" style={{ background: "#0B1120", minHeight: "100vh" }}>
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-[#22304A] pb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-3">
              <Rocket className="text-purple-400" /> Release Notes Administration Console
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Publish new release versions, specify mandatory update flags, and configure changelogs.
            </p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-2"
          >
            <Plus size={16} /> Publish New Release
          </button>
        </div>

        {loading ? (
          <div className="p-8 text-center text-slate-500 bg-[#162032] border border-[#22304A] rounded-3xl animate-pulse">
            Loading releases list...
          </div>
        ) : (
          <Card className="bg-[#162032] border-[#22304A]">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Published Releases Catalog</h3>
            <div className="space-y-3">
              {releases.map((rel) => (
                <div key={rel._id || rel.version} className="p-4 bg-[#0B1120] border border-[#22304A] rounded-2xl flex justify-between items-center text-xs">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-white font-mono">{rel.version}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/20 text-purple-300 uppercase">
                        {rel.type}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          rel.pushStatus === "sent"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : rel.pushStatus === "partial"
                            ? "bg-amber-500/20 text-amber-300"
                            : rel.pushStatus === "failed"
                            ? "bg-rose-500/20 text-rose-300"
                            : rel.pushStatus === "sending"
                            ? "bg-amber-500/20 text-amber-300"
                            : "bg-slate-500/20 text-slate-300"
                        }`}
                      >
                        Push: {rel.pushStatus || "not_sent"}
                        {rel.pushStats?.successCount > 0 ? ` (${rel.pushStats.successCount})` : ""}
                      </span>
                    </div>
                    <p className="font-bold text-slate-200 mt-1">{rel.title}</p>
                    <p className="text-slate-400 text-[10px] mt-0.5">{rel.description}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {rel.published && !rel.pushNotificationSent && (
                      <button
                        type="button"
                        disabled={notifyingId === rel._id}
                        onClick={() => handleSendPush(rel)}
                        className="px-2.5 py-2 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 rounded-lg font-semibold flex items-center gap-1.5 disabled:opacity-50"
                        title="Send push notification for this release"
                      >
                        <BellRing size={13} />
                        <span>{notifyingId === rel._id ? "Sending..." : "Send Push"}</span>
                      </button>
                    )}
                    <button onClick={() => handleDelete(rel._id)} className="p-2 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 rounded-lg">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-[#0b1739] border border-[#22304A] rounded-2xl max-w-lg w-full p-6 space-y-4 text-xs text-white">
              <h3 className="text-lg font-bold border-b border-[#22304A] pb-3">Publish New Version Release</h3>
              <form onSubmit={handleCreateRelease} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 font-bold mb-1">Version (e.g. v3.2.2) *</label>
                    <input
                      type="text"
                      required
                      value={form.version}
                      onChange={(e) => setForm({ ...form, version: e.target.value })}
                      placeholder="v3.2.2"
                      className="w-full bg-white/5 border border-[#22304A] rounded-xl p-2.5 text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 font-bold mb-1">Release Type *</label>
                    <select
                      value={form.type}
                      onChange={(e) => setForm({ ...form, type: e.target.value })}
                      className="w-full bg-[#162032] border border-[#22304A] rounded-xl p-2.5 text-white"
                    >
                      <option value="optional">Optional</option>
                      <option value="recommended">Recommended</option>
                      <option value="critical">Critical</option>
                      <option value="mandatory">Mandatory</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 font-bold mb-1">Release Title *</label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. HostelMate v3.2.2 Performance Upgrade"
                    className="w-full bg-white/5 border border-[#22304A] rounded-xl p-2.5 text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-bold mb-1">Description *</label>
                  <textarea
                    rows={2}
                    required
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Short summary of this release..."
                    className="w-full bg-white/5 border border-[#22304A] rounded-xl p-2.5 text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-bold mb-1">New Features (1 per line)</label>
                  <textarea
                    rows={2}
                    value={form.newFeaturesStr}
                    onChange={(e) => setForm({ ...form, newFeaturesStr: e.target.value })}
                    placeholder="Feature 1&#10;Feature 2"
                    className="w-full bg-white/5 border border-[#22304A] rounded-xl p-2.5 text-white"
                  />
                </div>

                <div className="pt-2 border-t border-[#22304A] space-y-2.5">
                  <label className="flex items-center gap-2 cursor-pointer text-slate-200 font-semibold">
                    <input
                      type="checkbox"
                      checked={form.sendPush}
                      onChange={(e) => setForm({ ...form, sendPush: e.target.checked })}
                      className="rounded border-[#22304A] accent-emerald-500"
                    />
                    <span>Send push notification to registered devices</span>
                  </label>
                  {form.sendPush && (
                    <>
                      <input
                        type="text"
                        value={form.pushTitle}
                        onChange={(e) => setForm({ ...form, pushTitle: e.target.value })}
                        placeholder="Custom push title (optional, defaults to HostelMate vX.Y.Z Released!)"
                        className="w-full bg-white/5 border border-[#22304A] rounded-xl p-2.5 text-white"
                      />
                      <textarea
                        rows={2}
                        value={form.pushMessage}
                        onChange={(e) => setForm({ ...form, pushMessage: e.target.value })}
                        placeholder="Custom push message (optional, defaults to description)"
                        className="w-full bg-white/5 border border-[#22304A] rounded-xl p-2.5 text-white"
                      />
                    </>
                  )}
                </div>

                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowModal(false)} className="w-1/2 py-2.5 bg-white/10 rounded-xl font-bold">Cancel</button>
                  <button type="submit" disabled={saving} className="w-1/2 py-2.5 bg-emerald-500 text-slate-950 font-bold rounded-xl hover:bg-emerald-400">
                    Publish Release
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <ConfirmDialog
          isOpen={Boolean(deleteTargetId)}
          onClose={() => setDeleteTargetId(null)}
          onConfirm={confirmDeleteRelease}
          title="Delete Release Note?"
          message="Are you sure you want to delete this release note entry? This action cannot be undone."
          confirmLabel="Delete"
          cancelLabel="Cancel"
          isDanger={true}
        />

      </PageContainer>
  );
}
