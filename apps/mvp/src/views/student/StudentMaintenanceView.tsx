import React, { useState } from "react";
import { Camera, Plus, X } from "lucide-react";
import { useShamel } from "../../store/ShamelContext";
import type { MaintenanceTicket } from "../../types/shamel";

export const StudentMaintenanceView: React.FC = () => {
  const { currentUser, students, tickets, lang, t, submitMaintenanceTicket } = useShamel();
  const student = students.find((s) => s.id === currentUser?.studentId) ?? students[0];
  const myTickets = tickets.filter((tk) => tk.studentId === student.id);

  const [modalOpen, setModalOpen] = useState(false);
  const [category, setCategory] = useState<MaintenanceTicket["category"]>("Plumbing");
  const [priority, setPriority] = useState<MaintenanceTicket["priority"]>("Normal");
  const [description, setDescription] = useState("");
  const [hasPhoto, setHasPhoto] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;
    submitMaintenanceTicket(student.id, category, description.trim(), priority, hasPhoto);
    setDescription("");
    setHasPhoto(false);
    setModalOpen(false);
  };

  const categories: { id: MaintenanceTicket["category"]; en: string; ar: string }[] = [
    { id: "Plumbing", en: "Plumbing", ar: "سباكة" },
    { id: "Electricity", en: "Electricity", ar: "كهرباء" },
    { id: "Furniture", en: "Furniture", ar: "أثاث" },
    { id: "AC", en: "AC / Fan", ar: "تكييف" },
    { id: "Cleaning", en: "Cleaning", ar: "نظافة" },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-white border border-[#e5e9f2] text-xs font-bold text-slate-700">
            {myTickets.filter((x) => x.status !== "Resolved").length} {lang === "ar" ? "نشط" : "Open"}
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-white border border-[#e5e9f2] text-xs font-bold text-emerald-700">
            {myTickets.filter((x) => x.status === "Resolved").length} {lang === "ar" ? "مكتمل" : "Resolved"}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="px-4 py-2 rounded-xl bg-[#1e2a63] hover:bg-[#151e49] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {lang === "ar" ? "بلاغ جديد" : "Report Issue"}
        </button>
      </div>

      {/* Clean Ticket Cards */}
      <div className="bg-white rounded-2xl border border-[#e5e9f2] divide-y divide-slate-100">
        {myTickets.map((tk) => (
          <div key={tk.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-slate-900">{t(tk.description)}</span>
                {tk.priority === "Urgent" && (
                  <span className="px-2 py-0.5 rounded-full bg-red-50 text-red-700 text-[10px] font-bold">
                    {lang === "ar" ? "عاجل" : "Urgent"}
                  </span>
                )}
              </div>
              <div className="text-xs text-slate-400 mt-0.5">
                {tk.category} · {lang === "ar" ? `شقة ${tk.apartmentNumber}` : `Apt ${tk.apartmentNumber}`} · {tk.createdAt}
              </div>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold ${
                tk.status === "Resolved"
                  ? "bg-emerald-50 text-emerald-700"
                  : tk.status === "In Progress"
                  ? "bg-indigo-50 text-[#1a234e]"
                  : "bg-amber-50 text-amber-700"
              }`}
            >
              {tk.status}
            </span>
          </div>
        ))}
      </div>

      {/* Clean Report Issue Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#e5e9f2] max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900">{lang === "ar" ? "بلاغ صيانة جديد" : "Report Issue"}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {categories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCategory(c.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                      category === c.id ? "bg-[#1a234e] text-white" : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {lang === "ar" ? c.ar : c.en}
                  </button>
                ))}
              </div>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={lang === "ar" ? "اكتب وصف العطل..." : "Describe the issue..."}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5e9f2] text-sm resize-none"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setHasPhoto((p) => !p)}
                  className={`flex-1 py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                    hasPhoto ? "border-emerald-300 bg-emerald-50 text-emerald-700" : "border-slate-200 text-slate-600"
                  }`}
                >
                  <Camera className="w-3.5 h-3.5" />
                  {hasPhoto ? (lang === "ar" ? "مرفق ✓" : "Photo ✓") : lang === "ar" ? "إرفاق صورة" : "Add Photo"}
                </button>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as MaintenanceTicket["priority"])}
                  className="px-3 py-2 rounded-xl border border-[#e5e9f2] text-xs font-bold bg-white"
                >
                  <option value="Normal">{lang === "ar" ? "عادي" : "Normal"}</option>
                  <option value="Urgent">{lang === "ar" ? "عاجل" : "Urgent"}</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#1e2a63] text-white text-sm font-bold cursor-pointer"
              >
                {lang === "ar" ? "إرسال البلاغ" : "Submit"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
