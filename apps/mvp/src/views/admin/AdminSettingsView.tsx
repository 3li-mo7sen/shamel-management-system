import React, { useState } from "react";
import { Download, Trash2, Upload } from "lucide-react";
import { useShamel } from "../../store/ShamelContext";

export const AdminSettingsView: React.FC = () => {
  const { settings, lang, updateSettings, exportSystemBackup, importSystemBackup, wipeAllData } = useShamel();

  const [allowance, setAllowance] = useState(String(settings.monthlyPointsAllowance));
  const [rate, setRate] = useState(String(settings.pointToEgpRate));
  const [year, setYear] = useState(settings.academicYear);
  const [admissionOpen, setAdmissionOpen] = useState(settings.admissionOpen);
  const [confirmWipe, setConfirmWipe] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      monthlyPointsAllowance: Math.max(100, Number(allowance) || 1800),
      pointToEgpRate: Math.max(0.1, Number(rate) || 0.5),
      academicYear: year.trim() || "2026/2027",
      admissionOpen,
    });
  };

  const handleDownloadBackup = () => {
    const json = exportSystemBackup();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `shamel-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleUploadBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        importSystemBackup(reader.result);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="max-w-2xl space-y-5">
      {/* Core Policy Settings */}
      <form onSubmit={handleSave} className="bg-white rounded-2xl border border-[#e5e9f2] p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-900">
          {lang === "ar" ? "إعدادات المدينة الجامعية" : "System Policy"}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">
              {lang === "ar" ? "رصيد النقاط الشهري" : "Monthly Points"}
            </label>
            <input
              type="number"
              value={allowance}
              onChange={(e) => setAllowance(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#e5e9f2]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">
              {lang === "ar" ? "قيمة النقطة (ج.م)" : "Point Value (EGP)"}
            </label>
            <input
              type="number"
              step="0.05"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#e5e9f2]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">
              {lang === "ar" ? "العام الدراسي" : "Academic Year"}
            </label>
            <input
              type="text"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#e5e9f2]"
            />
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={admissionOpen}
            onChange={(e) => setAdmissionOpen(e.target.checked)}
          />
          {lang === "ar" ? "فتح باب التقديم الإلكتروني للطلاب الجدد" : "Accept new public housing applications"}
        </label>

        <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#1e2a63] text-white text-sm font-bold cursor-pointer">
          {lang === "ar" ? "حفظ الإعدادات" : "Save Settings"}
        </button>
      </form>

      {/* Data Backup / Restore / Clear */}
      <div className="bg-white rounded-2xl border border-[#e5e9f2] p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-900">
          {lang === "ar" ? "النسخ الاحتياطي والبيانات" : "Data Backup & Reset"}
        </h2>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleDownloadBackup}
            className="px-4 py-2.5 rounded-xl bg-[#f4f6fb] hover:bg-indigo-50 text-[#1a234e] text-xs font-bold flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            {lang === "ar" ? "تصدير نسخة احتياطية (JSON)" : "Export Backup (JSON)"}
          </button>

          <label className="px-4 py-2.5 rounded-xl bg-[#f4f6fb] hover:bg-indigo-50 text-[#1a234e] text-xs font-bold flex items-center gap-2 cursor-pointer">
            <Upload className="w-4 h-4" />
            {lang === "ar" ? "استيراد نسخة احتياطية" : "Import Backup"}
            <input type="file" accept="application/json" onChange={handleUploadBackup} className="hidden" />
          </label>

          {!confirmWipe ? (
            <button
              type="button"
              onClick={() => setConfirmWipe(true)}
              className="px-4 py-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold flex items-center gap-2 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              {lang === "ar" ? "تصفير جميع البيانات" : "Clear All Data"}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                wipeAllData();
                setConfirmWipe(false);
              }}
              className="px-4 py-2.5 rounded-xl bg-red-600 text-white text-xs font-bold cursor-pointer"
            >
              {lang === "ar" ? "تأكيد مسح كل البيانات" : "Confirm Wipe Everything"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
