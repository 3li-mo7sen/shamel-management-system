import React, { useState } from "react";
import { Building2, Plus, Trash2, Wand2, X } from "lucide-react";
import { useShamel } from "../../store/ShamelContext";

export const AdminBuildingsView: React.FC = () => {
  const {
    buildings,
    apartments,
    students,
    lang,
    t,
    createBuilding,
    deleteBuilding,
    createApartment,
    deleteApartment,
    autoAssignUnallocatedStudents,
  } = useShamel();

  const [bldModal, setBldModal] = useState(false);
  const [aptModalBuildingId, setAptModalBuildingId] = useState<string | null>(null);

  const [bldForm, setBldForm] = useState({
    nameEn: "",
    nameAr: "",
    siteEn: "Luxor Campus",
    siteAr: "الأقصر",
    addressEn: "",
    addressAr: "",
    genderType: "M" as "M" | "F",
    walkMinutes: "5",
    baseMonthlyFee: "1300",
  });

  const [aptForm, setAptForm] = useState({
    floorNumber: "1",
    apartmentNumber: "101",
    capacity: "4",
  });

  const unallocatedCount = students.filter((s) => !s.apartmentId).length;

  const handleAddBuilding = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bldForm.nameEn.trim() && !bldForm.nameAr.trim()) return;
    createBuilding({
      nameEn: bldForm.nameEn || bldForm.nameAr,
      nameAr: bldForm.nameAr || bldForm.nameEn,
      siteEn: bldForm.siteEn,
      siteAr: bldForm.siteAr,
      addressEn: bldForm.addressEn || bldForm.addressAr,
      addressAr: bldForm.addressAr || bldForm.addressEn,
      genderType: bldForm.genderType,
      walkMinutes: Number(bldForm.walkMinutes) || 5,
      baseMonthlyFee: Number(bldForm.baseMonthlyFee) || 1200,
    });
    setBldForm({
      nameEn: "",
      nameAr: "",
      siteEn: "Luxor Campus",
      siteAr: "الأقصر",
      addressEn: "",
      addressAr: "",
      genderType: "M",
      walkMinutes: "5",
      baseMonthlyFee: "1300",
    });
    setBldModal(false);
  };

  const handleAddApartment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aptModalBuildingId || !aptForm.apartmentNumber.trim()) return;
    const res = createApartment({
      buildingId: aptModalBuildingId,
      floorNumber: Number(aptForm.floorNumber) || 1,
      apartmentNumber: aptForm.apartmentNumber.trim(),
      capacity: Number(aptForm.capacity) || 4,
    });
    if (res.ok) {
      setAptForm((prev) => ({ ...prev, apartmentNumber: String((Number(prev.apartmentNumber) || 100) + 1) }));
      setAptModalBuildingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs font-bold text-slate-500">
          {buildings.length} {lang === "ar" ? "مباني" : "Buildings"} · {apartments.length}{" "}
          {lang === "ar" ? "شقق" : "Apartments"}
        </div>

        <div className="flex flex-wrap gap-2">
          {unallocatedCount > 0 && (
            <button
              type="button"
              onClick={() => autoAssignUnallocatedStudents()}
              className="px-4 py-2 rounded-xl bg-white border border-[#e5e9f2] hover:border-[#1a234e] text-[#1a234e] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Wand2 className="w-3.5 h-3.5" />
              {lang === "ar" ? `تسكين تلقائي (${unallocatedCount})` : `Auto-Assign (${unallocatedCount})`}
            </button>
          )}
          <button
            type="button"
            onClick={() => setBldModal(true)}
            className="px-4 py-2 rounded-xl bg-[#1e2a63] hover:bg-[#151e49] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {lang === "ar" ? "إضافة مبنى" : "Add Building"}
          </button>
        </div>
      </div>

      {buildings.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center space-y-3">
          <Building2 className="w-10 h-10 text-slate-300 mx-auto" />
          <div className="text-sm font-bold text-slate-700">
            {lang === "ar" ? "لا توجد مباني بعد" : "No buildings added yet"}
          </div>
          <button
            type="button"
            onClick={() => setBldModal(true)}
            className="px-5 py-2.5 rounded-xl bg-[#1e2a63] text-white text-xs font-bold cursor-pointer"
          >
            {lang === "ar" ? "إضافة أول مبنى" : "Add First Building"}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {buildings.map((b) => {
            const bApts = apartments
              .filter((a) => a.buildingId === b.id)
              .sort((x, y) => x.floorNumber - y.floorNumber || x.apartmentNumber.localeCompare(y.apartmentNumber));
            return (
              <div key={b.id} className="bg-white rounded-2xl border border-[#e5e9f2] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900">{t(b.name)}</h3>
                      <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#1a234e] text-[11px] font-bold">
                        {b.genderType === "M" ? (lang === "ar" ? "بنين" : "Boys") : lang === "ar" ? "بنات" : "Girls"}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {t(b.site)} · {b.baseMonthlyFee} EGP/mo
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setAptModalBuildingId(b.id)}
                      className="px-3.5 py-1.5 rounded-xl bg-[#f4f6fb] hover:bg-indigo-50 text-[#1a234e] text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      {lang === "ar" ? "إضافة شقة" : "Add Apartment"}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteBuilding(b.id)}
                      className="p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {bApts.length === 0 ? (
                  <div className="text-xs text-slate-400 bg-[#f8faff] rounded-xl p-4 text-center">
                    {lang === "ar" ? "لا توجد شقق في هذا المبنى بعد" : "No apartments in this building yet"}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                    {bApts.map((apt) => (
                      <div
                        key={apt.id}
                        className="p-3.5 rounded-xl bg-[#f8faff] border border-[#e5e9f2] flex flex-col justify-between gap-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-sm text-slate-900">
                            {lang === "ar" ? `شقة ${apt.apartmentNumber}` : `Apt ${apt.apartmentNumber}`}
                          </span>
                          <button
                            type="button"
                            onClick={() => deleteApartment(apt.id)}
                            className="text-slate-300 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {lang === "ar" ? `الدور ${apt.floorNumber}` : `Floor ${apt.floorNumber}`} ·{" "}
                          <span className="font-bold text-[#1a234e]">
                            {apt.occupiedStudentIds.length}/{apt.capacity}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Add Building Modal */}
      {bldModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900">{lang === "ar" ? "إضافة مبنى جديد" : "Add Building"}</h3>
              <button type="button" onClick={() => setBldModal(false)} className="p-1 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddBuilding} className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  placeholder={lang === "ar" ? "الاسم بالعربية" : "Name (AR)"}
                  value={bldForm.nameAr}
                  onChange={(e) => setBldForm({ ...bldForm, nameAr: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-[#e5e9f2]"
                />
                <input
                  required
                  placeholder={lang === "ar" ? "الاسم بالإنجليزية" : "Name (EN)"}
                  value={bldForm.nameEn}
                  onChange={(e) => setBldForm({ ...bldForm, nameEn: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-[#e5e9f2]"
                />
              </div>
              <input
                placeholder={lang === "ar" ? "العنوان" : "Address"}
                value={lang === "ar" ? bldForm.addressAr : bldForm.addressEn}
                onChange={(e) => setBldForm({ ...bldForm, addressEn: e.target.value, addressAr: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#e5e9f2]"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={bldForm.genderType}
                  onChange={(e) => setBldForm({ ...bldForm, genderType: e.target.value as "M" | "F" })}
                  className="px-3 py-2 rounded-xl border border-[#e5e9f2] bg-white"
                >
                  <option value="M">{lang === "ar" ? "بنين" : "Boys"}</option>
                  <option value="F">{lang === "ar" ? "بنات" : "Girls"}</option>
                </select>
                <input
                  required
                  type="number"
                  placeholder={lang === "ar" ? "الاشتراك الشهري (ج.م)" : "Monthly Fee (EGP)"}
                  value={bldForm.baseMonthlyFee}
                  onChange={(e) => setBldForm({ ...bldForm, baseMonthlyFee: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-[#e5e9f2]"
                />
              </div>
              <button type="submit" className="w-full py-2.5 rounded-xl bg-[#1e2a63] text-white font-bold cursor-pointer">
                {lang === "ar" ? "حفظ المبنى" : "Save Building"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Add Apartment Modal */}
      {aptModalBuildingId && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900">{lang === "ar" ? "إضافة شقة" : "Add Apartment"}</h3>
              <button type="button" onClick={() => setAptModalBuildingId(null)} className="p-1 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddApartment} className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">
                    {lang === "ar" ? "الدور" : "Floor"}
                  </label>
                  <input
                    required
                    type="number"
                    min={1}
                    value={aptForm.floorNumber}
                    onChange={(e) => setAptForm({ ...aptForm, floorNumber: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#e5e9f2]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">
                    {lang === "ar" ? "رقم الشقة" : "Apartment #"}
                  </label>
                  <input
                    required
                    value={aptForm.apartmentNumber}
                    onChange={(e) => setAptForm({ ...aptForm, apartmentNumber: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#e5e9f2]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  {lang === "ar" ? "السعة (عدد الطلاب)" : "Capacity (Spots)"}
                </label>
                <input
                  required
                  type="number"
                  min={1}
                  max={10}
                  value={aptForm.capacity}
                  onChange={(e) => setAptForm({ ...aptForm, capacity: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#e5e9f2]"
                />
              </div>
              <button type="submit" className="w-full py-2.5 rounded-xl bg-[#1e2a63] text-white font-bold cursor-pointer">
                {lang === "ar" ? "إضافة الشقة" : "Save Apartment"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
