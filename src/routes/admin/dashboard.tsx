import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect, useMemo } from "react";
import { getAdminRSVPs, deleteAdminRSVP, verifyAdmin } from "@/services/actions";
import type { RSVPRecord, RSVPStats } from "@/services/db";
import {
  Users,
  UserCheck,
  UserX,
  Sparkles,
  Search,
  Filter,
  Download,
  Trash2,
  Eye,
  LogOut,
  Loader2,
  RefreshCw,
  ExternalLink,
  Calendar,
  X,
} from "lucide-react";

export const Route = createFileRoute("/admin/dashboard")({
  component: AdminDashboardPage,
});

function AdminDashboardPage() {
  const navigate = useNavigate();
  const [token, setToken] = useState<string | null>(null);
  const [adminUser, setAdminUser] = useState<string>("Host Admin");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [rsvps, setRsvps] = useState<RSVPRecord[]>([]);
  const [stats, setStats] = useState<RSVPStats>({
    total: 0,
    accepting: 0,
    declining: 0,
    totalConfirmedAttendees: 0,
  });

  // Table Controls State
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "attending" | "declined">("all");
  const [eventFilter, setEventFilter] = useState<string>("all");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Modals
  const [selectedRSVP, setSelectedRSVP] = useState<RSVPRecord | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Authentication check & initial load
  useEffect(() => {
    const savedToken = localStorage.getItem("bossman_admin_token");
    const savedUser = localStorage.getItem("bossman_admin_username");

    if (!savedToken) {
      navigate({ to: "/" });
      return;
    }

    setToken(savedToken);
    if (savedUser) setAdminUser(savedUser);

    loadData(savedToken);
  }, [navigate]);

  const loadData = async (activeToken: string) => {
    setRefreshing(true);
    setLoadError(null);
    try {
      const auth = await verifyAdmin({ data: activeToken });
      if (!auth.authenticated) {
        localStorage.removeItem("bossman_admin_token");
        navigate({ to: "/" });
        return;
      }

      const res = await getAdminRSVPs({ data: activeToken });
      if (res.success) {
        setRsvps(res.rsvps || []);
        setStats(res.stats || { total: 0, accepting: 0, declining: 0, totalConfirmedAttendees: 0 });
      } else {
        setLoadError(res.error || "Failed to load RSVP data.");
      }
    } catch (err: any) {
      console.error("Dashboard load error:", err);
      setLoadError(err?.message || "Failed to load RSVP data.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("bossman_admin_token");
    localStorage.removeItem("bossman_admin_username");
    navigate({ to: "/admin@12" });
  };

  const handleDelete = async (id: string) => {
    if (!token) return;
    const confirmDelete = window.confirm("Are you sure you want to permanently delete this RSVP response?");
    if (!confirmDelete) return;

    setDeletingId(id);
    try {
      const res = await deleteAdminRSVP({ data: { token, id } });
      if (res.success) {
        await loadData(token);
        if (selectedRSVP?.id === id) {
          setSelectedRSVP(null);
        }
      } else {
        alert("Could not delete RSVP. Please try again.");
      }
    } catch (err) {
      console.error("Delete error:", err);
      alert("Error deleting record.");
    } finally {
      setDeletingId(null);
    }
  };

  // Filter & Search Logic
  const filteredRSVPs = useMemo(() => {
    return rsvps
      .filter((item) => {
        const matchesSearch = item.guestName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (item.contactInfo && item.contactInfo.toLowerCase().includes(searchQuery.toLowerCase())) ||
          (item.message && item.message.toLowerCase().includes(searchQuery.toLowerCase()));

        const matchesStatus =
          statusFilter === "all" ? true : item.response === statusFilter;

        const matchesEvent =
          eventFilter === "all"
            ? true
            : Array.isArray(item.events) && item.events.includes(eventFilter);

        return matchesSearch && matchesStatus && matchesEvent;
      })
      .sort((a, b) => {
        const timeA = new Date(a.createdAt).getTime();
        const timeB = new Date(b.createdAt).getTime();
        return sortOrder === "newest" ? timeB - timeA : timeA - timeB;
      });
  }, [rsvps, searchQuery, statusFilter, eventFilter, sortOrder]);

  // Pagination Logic
  const totalPages = Math.max(1, Math.ceil(filteredRSVPs.length / itemsPerPage));
  const paginatedRSVPs = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredRSVPs.slice(start, start + itemsPerPage);
  }, [filteredRSVPs, currentPage]);

  // CSV Export
  const handleExportCSV = () => {
    if (rsvps.length === 0) {
      alert("No RSVP data to export.");
      return;
    }

    const headers = [
      "Guest Name",
      "Response",
      "Events Attending",
      "Accompanying Guests",
      "Total In Party",
      "Contact Info",
      "Message",
      "Submitted Date",
    ];

    const rows = rsvps.map((r) => [
      `"${r.guestName.replace(/"/g, '""')}"`,
      r.response === "attending" ? "Accepted with pleasure" : "Declined with regret",
      `"${(r.events || []).join(", ").replace(/"/g, '""')}"`,
      r.accompanyingGuests || 0,
      r.response === "attending" ? 1 + (r.accompanyingGuests || 0) : 0,
      `"${(r.contactInfo || "").replace(/"/g, '""')}"`,
      `"${(r.message || "").replace(/"/g, '""')}"`,
      `"${new Date(r.createdAt).toLocaleString()}"`,
    ]);

    const csvContent = [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `ankit-pooja-rsvps-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="min-h-screen w-full bg-[#F9F7DE] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#8B1E2B] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#F9F7DE] text-[#3b2314] font-body selection:bg-[#C89B3C]/30 selection:text-[#3b2314] pb-20">
      {/* ── Top Bar ──────────────────────────────────────────────────────── */}
      <header className="w-full bg-[#8B1E2B] border-b-2 border-[#C89B3C] py-4 px-4 sm:px-8 flex items-center justify-between shadow-lg sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#6E1423] border border-[#E5B94E] text-[#FFF3B0] flex items-center justify-center font-bold font-display text-xs">
            S&amp;M
          </div>
          <div>
            <h1 className="font-display text-lg sm:text-xl font-bold text-[#FFF3B0] tracking-wide">
              Ankit &amp; Pooja
            </h1>
            <p className="text-xs text-[#F9F7DE]/80 uppercase tracking-widest">
              RSVP Management Portal • {adminUser}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:flex items-center gap-1.5 text-xs uppercase tracking-widest text-[#FFF3B0] hover:text-white transition-colors px-3 py-2 rounded-lg bg-[#6E1423] border border-[#C89B3C]/60"
          >
            <span>View Invitation</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            onClick={() => token && loadData(token)}
            disabled={refreshing}
            className="p-2 rounded-lg bg-[#6E1423] border border-[#C89B3C]/60 text-[#FFF3B0] hover:text-white transition-colors cursor-pointer"
            title="Refresh Data"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
          </button>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#F9F7DE] text-[#8B1E2B] hover:bg-white transition-colors text-xs uppercase tracking-wider font-bold cursor-pointer shadow-sm"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-8 pt-8">
        {loadError && (
          <div className="mb-6 p-4 rounded-2xl bg-red-50 border-2 border-red-300 text-red-800 text-sm font-medium">
            {loadError}
          </div>
        )}

        {/* ── Summary Stats Cards ─────────────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6">
          {/* Total Responses */}
          <div className="bg-[#FAF8E6] border-[1.5px] border-[#C89B3C]/70 rounded-2xl p-6 shadow-[0_8px_24px_rgba(139,30,43,0.06)] flex items-center justify-between">
            <div>
              <p className="font-display text-xs uppercase tracking-widest text-[#7A1C24] font-semibold mb-1">
                Total Responses
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#3b2314]">
                {stats.total}
              </h2>
            </div>
            <div className="w-12 h-12 rounded-xl bg-[#8B1E2B]/10 border border-[#8B1E2B]/25 text-[#8B1E2B] flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
          </div>

          {/* Accepting */}
          <div className="bg-[#FAF8E6] border-[1.5px] border-emerald-700/30 rounded-2xl p-6 shadow-[0_8px_24px_rgba(22,101,52,0.06)] flex items-center justify-between">
            <div>
              <p className="font-display text-xs uppercase tracking-widest text-emerald-800 font-semibold mb-1">
                Accepted with Pleasure
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-emerald-700">
                {stats.accepting}
              </h2>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-700 flex items-center justify-center">
              <UserCheck className="w-6 h-6" />
            </div>
          </div>

          {/* Declining */}
          <div className="bg-[#FAF8E6] border-[1.5px] border-rose-700/30 rounded-2xl p-6 shadow-[0_8px_24px_rgba(159,18,57,0.06)] flex items-center justify-between">
            <div>
              <p className="font-display text-xs uppercase tracking-widest text-rose-800 font-semibold mb-1">
                Declined with Regret
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-rose-700">
                {stats.declining}
              </h2>
            </div>
            <div className="w-12 h-12 rounded-xl bg-rose-100 border border-rose-300 text-rose-700 flex items-center justify-center">
              <UserX className="w-6 h-6" />
            </div>
          </div>

          {/* Total Confirmed Attendees */}
          <div className="bg-[#FAF8E6] border-[1.5px] border-[#C89B3C] rounded-2xl p-6 shadow-[0_8px_24px_rgba(200,155,60,0.12)] flex items-center justify-between">
            <div>
              <p className="font-display text-xs uppercase tracking-widest text-[#8B6518] font-semibold mb-1">
                Confirmed Attendees
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#8B1E2B]">
                {stats.totalConfirmedAttendees}
              </h2>
              <span className="text-[10px] text-[#66693B]">Includes guests &amp; companions</span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-[#C89B3C]/20 border border-[#C89B3C]/60 text-[#8B6518] flex items-center justify-center">
              <Sparkles className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* ── Per-Event Headcount Summary ──────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
          {["Cocktail", "Haldi & Pellikoduku", "Muhurtham"].map((ev) => {
            const count = stats.eventCounts?.[ev] ?? 0;
            const isSelected = eventFilter === ev;
            return (
              <button
                key={ev}
                type="button"
                onClick={() => {
                  setEventFilter(isSelected ? "all" : ev);
                  setCurrentPage(1);
                }}
                className={`text-left rounded-xl px-4 py-3 border-[1.5px] transition-all cursor-pointer flex items-center justify-between shadow-sm ${
                  isSelected
                    ? "bg-[#8B1E2B] border-[#8B1E2B] text-[#FFF3B0] shadow-md"
                    : "bg-[#FAF8E6] border-[#C89B3C]/60 hover:border-[#8B1E2B]/60 text-[#3b2314]"
                }`}
              >
                <div>
                  <p className={`text-[11px] font-display uppercase tracking-widest font-semibold ${isSelected ? "text-[#FFF3B0]" : "text-[#8B1E2B]"}`}>
                    {ev}
                  </p>
                  <p className={`text-xs ${isSelected ? "text-[#F9F7DE]/80" : "text-[#66693B]"}`}>
                    Confirmed Guests
                  </p>
                </div>
                <span className={`font-display text-2xl font-bold ${isSelected ? "text-[#FFF3B0]" : "text-[#8B1E2B]"}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* ── Filter, Search & Export Bar ─────────────────────────────────── */}
        <div className="bg-[#FAF8E6] border-[1.5px] border-[#C89B3C]/70 rounded-2xl p-4 sm:p-5 mb-6 shadow-[0_8px_24px_rgba(139,30,43,0.05)] flex flex-col sm:flex-row gap-3 items-center justify-between">
          {/* Search Box */}
          <div className="relative w-full sm:w-80">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#8B6518]/70">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by guest name, phone, message..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white/85 border border-[#C89B3C]/60 text-[#3b2314] placeholder:text-[#7a6248]/60 focus:outline-none focus:border-[#8B1E2B] text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            {/* Status Filter */}
            <div className="flex items-center gap-1.5 bg-white/85 border border-[#C89B3C]/60 rounded-xl px-3 py-2">
              <Filter className="w-3.5 h-3.5 text-[#8B1E2B]" />
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as any);
                  setCurrentPage(1);
                }}
                className="bg-transparent text-xs uppercase tracking-wider text-[#3b2314] font-semibold focus:outline-none cursor-pointer"
              >
                <option value="all">All Responses ({rsvps.length})</option>
                <option value="attending">Accepted ({stats.accepting})</option>
                <option value="declined">Declined ({stats.declining})</option>
              </select>
            </div>

            {/* Event Filter */}
            <select
              value={eventFilter}
              onChange={(e) => {
                setEventFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-white/85 border border-[#C89B3C]/60 rounded-xl px-3 py-2 text-xs uppercase tracking-wider text-[#3b2314] font-semibold focus:outline-none cursor-pointer"
            >
              <option value="all">All Events</option>
              <option value="Cocktail">Cocktail</option>
              <option value="Haldi & Pellikoduku">Haldi &amp; Pellikoduku</option>
              <option value="Muhurtham">Muhurtham</option>
            </select>

            {/* Sort Order */}
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as any)}
              className="bg-white/85 border border-[#C89B3C]/60 rounded-xl px-3 py-2 text-xs uppercase tracking-wider text-[#3b2314] font-semibold focus:outline-none cursor-pointer"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>

            {/* Export CSV Button */}
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#8B1E2B] via-[#6E1423] to-[#8B1E2B] text-[#FFF3B0] border border-[#C89B3C] font-display font-bold text-xs uppercase tracking-wider shadow-md hover:brightness-110 transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* ── RSVP Responses Table ────────────────────────────────────────── */}
        <div className="bg-[#FAF8E6] border-[1.5px] border-[#C89B3C]/70 rounded-2xl overflow-hidden shadow-[0_12px_30px_rgba(139,30,43,0.08)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#8B1E2B] border-b border-[#C89B3C] text-xs font-display uppercase tracking-widest text-[#FFF3B0]">
                <tr>
                  <th className="py-4 px-4 sm:px-6">Guest Name</th>
                  <th className="py-4 px-4">Status</th>
                  <th className="py-4 px-4">Events</th>
                  <th className="py-4 px-4">Guests</th>
                  <th className="py-4 px-4">Contact</th>
                  <th className="py-4 px-4">Message</th>
                  <th className="py-4 px-4">Date / Time</th>
                  <th className="py-4 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#C89B3C]/25">
                {paginatedRSVPs.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-[#66693B] font-body">
                      No RSVP responses found.
                    </td>
                  </tr>
                ) : (
                  paginatedRSVPs.map((rsvp) => (
                    <tr
                      key={rsvp.id}
                      className="hover:bg-[#F9F7DE]/80 transition-colors group"
                    >
                      {/* Name */}
                      <td className="py-4 px-4 sm:px-6 font-display font-bold text-[#3b2314] text-base">
                        {rsvp.guestName}
                      </td>

                      {/* Status Badge */}
                      <td className="py-4 px-4">
                        {rsvp.response === "attending" ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300">
                            <UserCheck className="w-3 h-3" />
                            <span>Accepted</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-300">
                            <UserX className="w-3 h-3" />
                            <span>Declined</span>
                          </span>
                        )}
                      </td>

                      {/* Events Attending */}
                      <td className="py-4 px-4">
                        {rsvp.response === "attending" && rsvp.events && rsvp.events.length > 0 ? (
                          <div className="flex flex-wrap gap-1 max-w-[200px]">
                            {rsvp.events.map((ev) => (
                              <span
                                key={ev}
                                className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#8B1E2B]/10 text-[#8B1E2B] border border-[#8B1E2B]/25 whitespace-nowrap"
                              >
                                {ev}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-[#7a6248]/40">—</span>
                        )}
                      </td>

                      {/* Accompanying Count */}
                      <td className="py-4 px-4 font-body text-[#3b2314]">
                        {rsvp.response === "attending" ? (
                          rsvp.accompanyingGuests > 0 ? (
                            <span className="font-bold text-[#8B1E2B]">
                              1 + {rsvp.accompanyingGuests}
                            </span>
                          ) : (
                            <span className="text-[#66693B]">1 (Just guest)</span>
                          )
                        ) : (
                          <span className="text-[#7a6248]/40">—</span>
                        )}
                      </td>

                      {/* Contact Info */}
                      <td className="py-4 px-4 text-xs font-mono text-[#5A3E28]">
                        {rsvp.contactInfo || <span className="text-[#7a6248]/40">—</span>}
                      </td>

                      {/* Message Snippet */}
                      <td className="py-4 px-4 text-xs text-[#66693B] max-w-xs truncate">
                        {rsvp.message || <span className="text-[#7a6248]/40">—</span>}
                      </td>

                      {/* Date */}
                      <td className="py-4 px-4 text-xs text-[#7a6248] whitespace-nowrap">
                        {new Date(rsvp.createdAt).toLocaleString(undefined, {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setSelectedRSVP(rsvp)}
                            className="p-1.5 rounded-lg bg-[#8B1E2B]/10 hover:bg-[#8B1E2B]/20 text-[#8B1E2B] transition-colors cursor-pointer"
                            title="View Full Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(rsvp.id)}
                            disabled={deletingId === rsvp.id}
                            className="p-1.5 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-700 transition-colors cursor-pointer"
                            title="Delete RSVP"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* ── Pagination Footer ─────────────────────────────────────────── */}
          <div className="bg-[#F9F7DE]/70 border-t border-[#C89B3C]/35 py-3.5 px-4 sm:px-6 flex items-center justify-between text-xs text-[#5A3E28]">
            <span>
              Showing {filteredRSVPs.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1} to{" "}
              {Math.min(currentPage * itemsPerPage, filteredRSVPs.length)} of {filteredRSVPs.length} responses
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1.5 rounded-lg bg-white border border-[#C89B3C]/50 text-[#3b2314] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#8B1E2B] hover:text-white transition-colors cursor-pointer"
              >
                Previous
              </button>
              <span className="px-2 font-medium">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-1.5 rounded-lg bg-white border border-[#C89B3C]/50 text-[#3b2314] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#8B1E2B] hover:text-white transition-colors cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* ── View Details Modal ────────────────────────────────────────────── */}
      {selectedRSVP && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#FAF8E6] border-2 border-[#C89B3C] rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-fade-in text-left text-[#3b2314]">
            <button
              onClick={() => setSelectedRSVP(null)}
              className="absolute top-5 right-5 p-2 rounded-full bg-[#8B1E2B]/10 text-[#8B1E2B] hover:bg-[#8B1E2B] hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-[#8B1E2B] border border-[#C89B3C] text-[#FFF3B0] flex items-center justify-center font-bold">
                {selectedRSVP.guestName.charAt(0).toUpperCase()}
              </div>
              <div>
                <h3 className="font-display text-2xl font-bold text-[#8B1E2B]">
                  {selectedRSVP.guestName}
                </h3>
                <span className="text-xs text-[#66693B]">
                  Submitted {new Date(selectedRSVP.createdAt).toLocaleString()}
                </span>
              </div>
            </div>

            <div className="space-y-3.5 my-5">
              <div className="p-3.5 rounded-xl bg-white/80 border border-[#C89B3C]/40">
                <span className="block text-[11px] uppercase tracking-wider text-[#8B6518] font-semibold mb-1">
                  Response Status
                </span>
                <p className="text-base font-semibold text-[#3b2314]">
                  {selectedRSVP.response === "attending"
                    ? "Attending (Accepted with pleasure)"
                    : "Declined with regret"}
                </p>
              </div>

              {selectedRSVP.response === "attending" && (
                <>
                  <div className="p-3.5 rounded-xl bg-white/80 border border-[#C89B3C]/40">
                    <span className="block text-[11px] uppercase tracking-wider text-[#8B6518] font-semibold mb-1">
                      Party Size
                    </span>
                    <p className="text-base font-semibold text-[#8B1E2B]">
                      Total {1 + (selectedRSVP.accompanyingGuests || 0)} Guests ({selectedRSVP.guestName} + {selectedRSVP.accompanyingGuests || 0} companions)
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white/80 border border-[#C89B3C]/40">
                    <span className="block text-[11px] uppercase tracking-wider text-[#8B6518] font-semibold mb-1.5">
                      Events Attending
                    </span>
                    {selectedRSVP.events && selectedRSVP.events.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {selectedRSVP.events.map((ev) => (
                          <span
                            key={ev}
                            className="px-2.5 py-1 rounded-full text-xs font-semibold bg-[#8B1E2B]/10 text-[#8B1E2B] border border-[#8B1E2B]/30"
                          >
                            {ev}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-[#66693B]">No specific events selected</p>
                    )}
                  </div>
                </>
              )}

              <div className="p-3.5 rounded-xl bg-white/80 border border-[#C89B3C]/40">
                <span className="block text-[11px] uppercase tracking-wider text-[#8B6518] font-semibold mb-1">
                  Contact Information
                </span>
                <p className="text-sm font-mono text-[#3b2314]">
                  {selectedRSVP.contactInfo || "None provided"}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-white/80 border border-[#C89B3C]/40">
                <span className="block text-[11px] uppercase tracking-wider text-[#8B6518] font-semibold mb-1">
                  Message / Wishes to Host
                </span>
                <p className="text-sm text-[#5A3E28] italic leading-relaxed">
                  "{selectedRSVP.message || "No message provided."}"
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-[#C89B3C]/30">
              <button
                onClick={() => setSelectedRSVP(null)}
                className="px-5 py-2.5 rounded-xl bg-[#8B1E2B] text-[#FFF3B0] hover:brightness-110 font-display text-xs uppercase tracking-wider cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
