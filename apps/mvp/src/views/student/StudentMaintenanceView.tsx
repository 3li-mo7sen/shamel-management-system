import React, { useState } from "react";
import { Camera, Plus, X } from "lucide-react";
import { useShamel } from "../../store/ShamelContext";
import type { MaintenanceTicket } from "../../types/shamel";
import { compressImageFile } from "../../utils/imageUpload";

export const StudentMaintenanceView: React.FC = () => {
  const { currentUser, students, tickets, lang, t, submitMaintenanceTicket } = useShamel();
  const student = students.find((s) => s.id === currentUser?.studentId);
  if (!student) return null;

  const myTickets = tickets.filter((tk) => tk.studentId === student.id);

  const [modalOpen, setModalOpen] = useState(false);
  const [category, setCategory] = useState<MaintenanceTicket["category"]>("Plumbing");
  const [priority, setPriority] = useState<MaintenanceTicket["priority"]>("Normal");
  const [description, setDescription] = useState("");
  const [photoDataUrl, setPhotoDataUrl] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;
    submitMaintenanceTicket(student.id, category, description.trim(), priority, photoDataUrl || undefined);
    setDescription("");
    setPhotoDataUrl("");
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
          className="px-4 py-2 rounded-xl bg-[#1e2a63] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {lang === "ar" ? "بلاغ جديد" : "Report Issue"}
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#e5e9f2] divide-y divide-slate-100">
        {myTickets.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-400">
            {lang === "ar" ? "لا توجد بلاغات مسجلة" : "No maintenance requests yet"}
          </div>
        ) : (
          myTickets.map((tk) => (
            <div key={tk.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                {tk.photoDataUrl && (
                  <img src={tk.photoDataUrl} alt="Fault" className="w-12 h-12 rounded-xl object-cover border border-[#e5e9f2]" />
                )}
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
          ))
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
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
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={lang === "ar" ? "اكتب وصف العطل..." : "Describe the issue..."}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#e5e9f2] text-sm resize-none"
              />
              <div className="flex gap-2">
                <label className="flex-1 py-2 px-3 rounded-xl border border-dashed border-slate-300 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer text-slate-600 hover:bg-slate-50">
                  <Camera className="w-3.5 h-3.5" />
                  {photoDataUrl ? (lang === "ar" ? "تم رفع الصورة ✓" : "Photo ready ✓") : lang === "ar" ? "رفع صورة" : "Upload Photo"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (f) setPhotoDataUrl(await compressImageFile(f, 520));
                    }}
                  />
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as MaintenanceTicket["priority"])}
                  className="px-3 py-2 rounded-xl border border-[#e5e9f2] text-xs font-bold bg-white"
                >
                  <option value="Normal">{lang === "ar" ? "عادي" : "Normal"}</option>
                  <option value="Urgent">{lang === "ar" ? "عاجل" : "Urgent"}</option>
                </select>
              </div>
              <button type="submit" className="w-full py-2.5 rounded-xl bg-[#1e2a63] text-white text-sm font-bold cursor-pointer">
                {lang === "ar" ? "إرسال البلاغ" : "Submit"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
