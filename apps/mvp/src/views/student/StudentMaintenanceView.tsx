import React, { useState } from "react";
import { Camera, Send, Wrench } from "lucide-react";
import { useShamel } from "../../store/ShamelContext";
import type { MaintenanceTicket } from "../../types/shamel";

export const StudentMaintenanceView: React.FC = () => {
  const { currentUser, students, buildings, apartments, tickets, lang, t, submitMaintenanceTicket } = useShamel();
  const student = students.find((s) => s.id === currentUser?.studentId) ?? students[0];
  const building = buildings.find((b) => b.id === student.buildingId);
  const apartment = apartments.find((a) => a.id === student.apartmentId);
  const myTickets = tickets.filter((tk) => tk.studentId === student.id);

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
  };

  const categories: { id: MaintenanceTicket["category"]; en: string; ar: string }[] = [
    { id: "Plumbing", en: "Plumbing", ar: "سباكة" },
    { id: "Electricity", en: "Electricity", ar: "كهرباء" },
    { id: "Furniture", en: "Furniture", ar: "أثاث" },
    { id: "AC", en: "AC / Fan", ar: "تكييف / مراوح" },
    { id: "Cleaning", en: "Cleaning", ar: "نظافة" },
  ];

  const openCount = myTickets.filter((x) => x.status === "Pending").length;
  const inProgressCount = myTickets.filter((x) => x.status === "In Progress").length;
  const resolvedCount = myTickets.filter((x) => x.status === "Resolved").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {lang === "ar" ? "الشكاوى وبلاغات صيانة الشقة" : "Complaints & Apartment Maintenance"}
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          {lang === "ar"
            ? "أبلغ عن أي عطل في شقتك أو مرافق المبنى وتابع حالة الإصلاح لحظة بلحظة (FR-34)"
            : "Report any electrical, plumbing, or furniture issue in your apartment and track repair status live (FR-34)"}
        </p>
      </div>

      {/* KPI Strip matching Mark's mockup */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
          <div className="text-xs text-slate-500">{lang === "ar" ? "بلاغات قيد الانتظار" : "Pending Tickets"}</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{openCount}</div>
        </div>
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
          <div className="text-xs text-slate-500">{lang === "ar" ? "قيد التنفيذ" : "In Progress"}</div>
          <div className="text-2xl font-extrabold text-[#1a234e] mt-1">{inProgressCount}</div>
        </div>
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
          <div className="text-xs text-slate-500">{lang === "ar" ? "تم الحل" : "Resolved"}</div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1">{resolvedCount}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Ticket Table */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#e5e9f2] p-5">
          <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Wrench className="w-4 h-4 text-[#1a234e]" />
            {lang === "ar" ? "بلاغاتي المسجلة" : "My Maintenance Tickets"}
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-[#e5e9f2] text-slate-500">
                  <th className="py-2.5 text-start font-semibold">#</th>
                  <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "النوع" : "Category"}</th>
                  <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "الموقع" : "Location"}</th>
                  <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "الوصف" : "Description"}</th>
                  <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "الأولوية" : "Priority"}</th>
                  <th className="py-2.5 text-end font-semibold">{lang === "ar" ? "الحالة" : "Status"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {myTickets.map((tk) => (
                  <tr key={tk.id}>
                    <td className="py-3 font-mono font-bold text-slate-700">{tk.id}</td>
                    <td className="py-3 font-semibold text-slate-800">{tk.category}</td>
                    <td className="py-3 text-slate-600">
                      {lang === "ar" ? `شقة ${tk.apartmentNumber}` : `Apt ${tk.apartmentNumber}`}
                    </td>
                    <td className="py-3 text-slate-800">{t(tk.description)}</td>
                    <td className="py-3">
                      <span
                        className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                          tk.priority === "Urgent" ? "bg-red-50 text-red-700" : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {tk.priority}
                      </span>
                    </td>
                    <td className="py-3 text-end">
                      <span
                        className={`px-2.5 py-1 rounded-full font-bold text-[11px] ${
                          tk.status === "Resolved"
                            ? "bg-emerald-50 text-emerald-700"
                            : tk.status === "In Progress"
                            ? "bg-indigo-50 text-[#1a234e]"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {tk.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* New Ticket Form */}
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
          <h2 className="text-base font-bold text-slate-900">
            {lang === "ar" ? "بلاغ صيانة جديد" : "New Maintenance Ticket"}
          </h2>
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-2">
                {lang === "ar" ? "نوع العطل" : "Issue Category"}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {categories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCategory(c.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                      category === c.id
                        ? "bg-[#111827] text-white"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {lang === "ar" ? c.ar : c.en}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#f4f6fb] border border-[#e5e9f2] text-xs">
              <span className="text-slate-500">{lang === "ar" ? "الموقع المربوط:" : "Linked Unit:"}</span>{" "}
              <span className="font-bold text-slate-900">
                {building ? t(building.name) : ""} ·{" "}
                {lang === "ar" ? `شقة ${apartment?.apartmentNumber}` : `Apt ${apartment?.apartmentNumber}`}
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                {lang === "ar" ? "وصف العطل" : "Issue Description"}
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={
                  lang === "ar"
                    ? "اكتب تفاصيل العطل في الشقة..."
                    : "Describe the fault in your apartment..."
                }
                className="w-full px-3 py-2 rounded-xl border border-[#e5e9f2] text-sm resize-none"
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setHasPhoto((p) => !p)}
                className={`flex-1 py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                  hasPhoto
                    ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                    : "border-dashed border-slate-300 text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Camera className="w-3.5 h-3.5" />
                {hasPhoto
                  ? lang === "ar"
                    ? "تم إرفاق صورة العطل ✓"
                    : "Fault photo attached ✓"
                  : lang === "ar"
                  ? "إرفاق صورة (اختياري)"
                  : "Attach fault photo"}
              </button>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as MaintenanceTicket["priority"])}
                className="px-3 py-2 rounded-xl border border-[#e5e9f2] text-xs font-semibold bg-white"
              >
                <option value="Normal">{lang === "ar" ? "عادي" : "Normal"}</option>
                <option value="Urgent">{lang === "ar" ? "عاجل" : "Urgent"}</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#1e2a63] hover:bg-[#151e49] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              {lang === "ar" ? "إرسال بلاغ الصيانة" : "Submit Ticket"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
