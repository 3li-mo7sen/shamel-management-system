import React, { useMemo, useState } from "react";
import { Building2, Check, CheckCircle2, Lock, MapPin, Users } from "lucide-react";
import { useShamel } from "../../store/ShamelContext";

export const StudentHousingView: React.FC = () => {
  const { currentUser, students, buildings, apartments, lang, t, selectApartment } = useShamel();
  const student = students.find((s) => s.id === currentUser?.studentId) ?? students[0];

  const [step, setStep] = useState<1 | 2>(1);
  const [genderFilter, setGenderFilter] = useState<"ALL" | "M" | "F">("ALL");
  const [selectedBuildingId, setSelectedBuildingId] = useState<string>(student.buildingId ?? "bld-karnak");
  const [selectedFloor, setSelectedFloor] = useState<number>(2);
  const [selectedAptId, setSelectedAptId] = useState<string>(student.apartmentId ?? "apt-k-204");

  const filteredBuildings = useMemo(() => {
    if (genderFilter === "ALL") return buildings;
    return buildings.filter((b) => b.genderType === genderFilter);
  }, [buildings, genderFilter]);

  const activeBuilding = buildings.find((b) => b.id === selectedBuildingId) ?? buildings[0];

  const buildingStats = (bId: string) => {
    const bApts = apartments.filter((a) => a.buildingId === bId);
    const totalSpots = bApts.reduce((s, a) => s + a.capacity, 0);
    const occupiedSpots = bApts.reduce((s, a) => s + a.occupiedStudentIds.length, 0);
    return {
      aptCount: bApts.length,
      totalSpots,
      occupiedSpots,
      freeSpots: totalSpots - occupiedSpots,
    };
  };

  const activeBuildingApts = apartments.filter((a) => a.buildingId === activeBuilding.id);
  const floors = Array.from(new Set(activeBuildingApts.map((a) => a.floorNumber))).sort((a, b) => a - b);
  const effectiveFloor = floors.includes(selectedFloor) ? selectedFloor : floors[0] ?? 1;
  const floorApts = activeBuildingApts.filter((a) => a.floorNumber === effectiveFloor);
  const chosenApt = apartments.find((a) => a.id === selectedAptId) ?? floorApts[0];

  const handleConfirmApartment = () => {
    if (!chosenApt) return;
    selectApartment(student.id, chosenApt.id);
  };

  return (
    <div className="space-y-6">
      {/* Header + 3-Step Indicator (Exact Shamel Mockup Stepper: 1 Building -> 2 Apartment -> 3 Confirm) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {step === 1
              ? lang === "ar"
                ? "اختيار المبنى السكني"
                : "Choose a residence building"
              : lang === "ar"
              ? `اختيار الشقة في ${activeBuilding.name.ar}`
              : `Choose an apartment in ${activeBuilding.name.en}`}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {lang === "ar"
              ? "نظام تسكين ثنائي المستوى (مبنى ← شقة) مع عرض كلية وفرقة السكان الحاليين (FR-09..FR-11)"
              : "2-Level Housing Hierarchy (Building → Apartment only) with concurrency locking (FR-09..FR-11)"}
          </p>
        </div>

        <div className="bg-white border border-[#e5e9f2] rounded-2xl px-4 py-2 flex items-center gap-3 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setStep(1)}
            className={`flex items-center gap-1.5 cursor-pointer ${
              step === 1 ? "text-[#1a234e] font-bold" : "text-emerald-700"
            }`}
          >
            <span
              className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] ${
                step === 1 ? "bg-[#1a234e] text-white" : "bg-emerald-100 text-emerald-700"
              }`}
            >
              {step > 1 ? <Check className="w-3 h-3" /> : "1"}
            </span>
            {lang === "ar" ? "المبنى" : "Building"}
          </button>
          <span className="text-slate-300">—</span>
          <button
            type="button"
            onClick={() => setStep(2)}
            className={`flex items-center gap-1.5 cursor-pointer ${
              step === 2 ? "text-[#1a234e] font-bold" : "text-slate-400"
            }`}
          >
            <span
              className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] ${
                step === 2 ? "bg-[#1a234e] text-white" : "bg-slate-100 text-slate-500"
              }`}
            >
              2
            </span>
            {lang === "ar" ? "الشقة والتأكيد" : "Apartment & Confirm"}
          </button>
        </div>
      </div>

      {step === 1 ? (
        /* STEP 1: Interactive Campus Building Map + Details Panel */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-[#e5e9f2] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-900">
                  {lang === "ar" ? "خريطة مباني المدينة الجامعية" : "Campus Housing Map"}
                </span>
                {(["ALL", "M", "F"] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGenderFilter(g)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      genderFilter === g
                        ? "bg-[#111827] text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {g === "ALL"
                      ? lang === "ar"
                        ? "الكل"
                        : "All"
                      : g === "M"
                      ? lang === "ar"
                        ? "بنين"
                        : "Boys"
                      : lang === "ar"
                      ? "بنات"
                      : "Girls"}
                  </button>
                ))}
              </div>
              <span className="text-xs text-slate-400">
                {lang === "ar" ? "اضغط على أي مبنى لعرض التفاصيل والشقق" : "Select any building pin to inspect apartments"}
              </span>
            </div>

            {/* Stylized Campus Map matching exact Shamel Mockup */}
            <div className="relative h-[420px] rounded-2xl bg-[#eaf0fc] border border-[#dce4f5] overflow-hidden select-none">
              {/* Road Grid Lines */}
              <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-[46%] inset-x-0 h-3 bg-white/80" />
                <div className="absolute top-[74%] inset-x-0 h-2.5 bg-white/70" />
                <div className="absolute left-[46%] inset-y-0 w-3 bg-white/80" />
                <div className="absolute left-[14%] inset-y-0 w-2 bg-blue-200/60" />
                {/* Site Zones */}
                <div className="absolute left-[6%] top-[10%] w-[38%] h-[82%] rounded-2xl border-2 border-dashed border-indigo-300/60 bg-indigo-50/20" />
                <div className="absolute left-[50%] top-[10%] w-[44%] h-[82%] rounded-2xl border-2 border-dashed border-indigo-300/60 bg-indigo-50/20" />
                <div className="absolute left-[10%] top-[12%] bg-white/90 px-3 py-1 rounded-full text-[11px] font-bold text-[#1a234e] shadow-2xs">
                  {lang === "ar" ? "موقع سكن طيبة · الأقصر" : "Taiba Housing Site · Luxor"}
                </div>
                <div className="absolute left-[54%] top-[12%] bg-white/90 px-3 py-1 rounded-full text-[11px] font-bold text-[#1a234e] shadow-2xs">
                  {lang === "ar" ? "مجمع سكن الأقصر · ش سان جوزيف" : "Luxor Residence · San Joseph St."}
                </div>
              </div>

              {/* Interactive Building Pins */}
              {filteredBuildings.map((b) => {
                const stats = buildingStats(b.id);
                const selected = b.id === activeBuilding.id;
                const full = stats.freeSpots === 0;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      setSelectedBuildingId(b.id);
                      const firstApt = apartments.find((a) => a.buildingId === b.id);
                      if (firstApt) {
                        setSelectedFloor(firstApt.floorNumber);
                        setSelectedAptId(firstApt.id);
                      }
                    }}
                    style={{ left: `${b.mapPos.x}%`, top: `${b.mapPos.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 px-3.5 py-2.5 rounded-xl border text-center transition-all shadow-md cursor-pointer ${
                      selected
                        ? "bg-[#1a234e] text-white border-[#1a234e] scale-105 z-20"
                        : "bg-white text-slate-900 border-[#dce4f5] hover:border-[#1a234e] z-10"
                    }`}
                  >
                    <div className="text-xs font-bold whitespace-nowrap">{t(b.name)}</div>
                    <div
                      className={`text-[10px] mt-0.5 font-medium ${
                        selected ? "text-indigo-200" : full ? "text-slate-400" : "text-indigo-700"
                      }`}
                    >
                      {full
                        ? lang === "ar"
                          ? "مكتمل"
                          : "Full"
                        : lang === "ar"
                        ? `${stats.freeSpots} أماكن شاغرة`
                        : `${stats.freeSpots} spots available`}
                    </div>
                  </button>
                );
              })}

              {/* Legend */}
              <div className="absolute bottom-3 right-3 bg-white/95 border border-[#dce4f5] rounded-xl px-3 py-1.5 flex items-center gap-3 text-[11px] font-medium text-slate-600">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#1a234e]" />
                  {lang === "ar" ? "متاح" : "Available"}
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-slate-300" />
                  {lang === "ar" ? "مكتمل" : "Full"}
                </span>
              </div>
            </div>
          </div>

          {/* Right Building Details Card */}
          {(() => {
            const stats = buildingStats(activeBuilding.id);
            const pct = stats.totalSpots > 0 ? Math.round((stats.occupiedSpots / stats.totalSpots) * 100) : 0;
            return (
              <div className="bg-white rounded-2xl border border-[#e5e9f2] overflow-hidden flex flex-col justify-between">
                <div>
                  <div className="bg-[#1e2a63] text-white p-5 flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-bold">{t(activeBuilding.name)}</h2>
                      <p className="text-xs text-indigo-200 mt-1">
                        {activeBuilding.genderType === "M"
                          ? lang === "ar"
                            ? "بنين"
                            : "Boys"
                          : lang === "ar"
                          ? "بنات"
                          : "Girls"}{" "}
                        ·{" "}
                        {lang === "ar"
                          ? `${activeBuilding.walkMinutes} دقائق مشياً من الكلية`
                          : `${activeBuilding.walkMinutes} min walk to faculty`}
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-xl bg-white/15 text-xs font-bold shrink-0">
                      {stats.freeSpots} {lang === "ar" ? "شاغر" : "free"}
                    </span>
                  </div>

                  <div className="p-5 space-y-5">
                    <div className="flex items-center gap-2 text-xs text-slate-600">
                      <MapPin className="w-3.5 h-3.5 text-[#1a234e]" />
                      <span>
                        {t(activeBuilding.site)} · {t(activeBuilding.address)}
                      </span>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="text-slate-500">{lang === "ar" ? "نسبة الإشغال" : "Apartment Spot Occupancy"}</span>
                        <span className="font-bold text-slate-900">
                          {stats.occupiedSpots} / {stats.totalSpots} {lang === "ar" ? "مكان" : "spots"}
                        </span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-[#1a234e] rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </div>

                    {/* Base Monthly Fee Card (No Room/Bed Tiers — Strictly Apartment-level Base Fee X) */}
                    <div className="p-4 rounded-xl border-2 border-[#1a234e] bg-[#f8faff]">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-bold text-slate-900">
                            {lang === "ar" ? "السكن في شقة طلابية (4 أماكن)" : "Standard Shared Apartment (4 spots)"}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {lang === "ar"
                              ? "المصروفات الأساسية (X) قبل خصم النقاط الموفرة (Y)"
                              : "Base Monthly Fee (X) before Saved Points discount (Y)"}
                          </div>
                        </div>
                        <div className="text-end">
                          <div className="text-lg font-extrabold text-[#1a234e]">
                            {activeBuilding.baseMonthlyFee.toLocaleString()}
                          </div>
                          <div className="text-[11px] text-slate-500">{lang === "ar" ? "ج.م / شهر" : "EGP/mo"}</div>
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="text-xs font-semibold text-slate-500 mb-2">
                        {lang === "ar" ? "المزايا المشمولة" : "Included in monthly fee"}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {activeBuilding.features.map((f, i) => (
                          <span
                            key={i}
                            className="px-2.5 py-1 rounded-lg bg-[#f4f6fb] border border-[#e5e9f2] text-xs font-medium text-slate-700"
                          >
                            {t(f)}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-5 pt-0">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="w-full py-3 rounded-xl bg-[#1e2a63] hover:bg-[#151e49] text-white text-sm font-bold transition-colors cursor-pointer"
                  >
                    {lang === "ar" ? "استعراض واختيار الشقة" : "Browse & Select Apartment"}
                  </button>
                </div>
              </div>
            );
          })()}
        </div>
      ) : (
        /* STEP 2: Floor Tabs -> Apartment Cards (2-level ONLY) + Concurrency Confirmation Panel */
        <div className="space-y-5">
          {/* Floor Selector Bar */}
          <div className="bg-white rounded-2xl border border-[#e5e9f2] p-2 flex items-center gap-2 overflow-x-auto">
            {floors.map((fl) => {
              const flApts = activeBuildingApts.filter((a) => a.floorNumber === fl);
              const free = flApts.reduce((sum, a) => sum + (a.capacity - a.occupiedStudentIds.length), 0);
              const active = fl === effectiveFloor;
              return (
                <button
                  key={fl}
                  type="button"
                  onClick={() => {
                    setSelectedFloor(fl);
                    if (flApts[0]) setSelectedAptId(flApts[0].id);
                  }}
                  className={`flex-1 min-w-[130px] px-4 py-2.5 rounded-xl text-center transition-all cursor-pointer ${
                    active ? "bg-[#eef2ff] text-[#1a234e] border border-indigo-200" : "hover:bg-slate-50 text-slate-600"
                  }`}
                >
                  <div className="text-sm font-bold">
                    {lang === "ar" ? `الدور ${fl}` : `Floor ${fl}`}
                  </div>
                  <div className="text-[11px] font-medium mt-0.5">
                    {free > 0
                      ? lang === "ar"
                        ? `${free} أماكن شاغرة`
                        : `${free} spots free`
                      : lang === "ar"
                      ? "مكتمل"
                      : "Full"}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Apartment Grid */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-[#e5e9f2] p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-slate-900">
                  {lang === "ar" ? `شقق الدور ${effectiveFloor}` : `Floor ${effectiveFloor} Apartments`}
                </h2>
                <span className="text-xs text-slate-500">
                  {lang === "ar"
                    ? "يظهر اسم الكلية والفرقة للسكان الحاليين وفقاً للمتطلب FR-09"
                    : "Displays resident College & Academic Level per FR-09"}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {floorApts.map((apt) => {
                  const freeSpots = apt.capacity - apt.occupiedStudentIds.length;
                  const full = freeSpots === 0;
                  const isMine = apt.id === student.apartmentId;
                  const selected = apt.id === chosenApt?.id;
                  const residents = apt.occupiedStudentIds
                    .map((id) => students.find((s) => s.id === id))
                    .filter(Boolean);

                  return (
                    <div
                      key={apt.id}
                      onClick={() => setSelectedAptId(apt.id)}
                      className={`rounded-2xl border p-4 transition-all cursor-pointer ${
                        selected
                          ? "border-2 border-[#1a234e] bg-[#f8faff] shadow-xs"
                          : "border-[#e5e9f2] hover:border-indigo-300 bg-white"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Building2 className="w-4 h-4 text-[#1a234e]" />
                          <span className="font-bold text-base text-slate-900">
                            {lang === "ar" ? `شقة ${apt.apartmentNumber}` : `Apt ${apt.apartmentNumber}`}
                          </span>
                          {isMine && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                              {lang === "ar" ? "شقتك الحالية" : "Current"}
                            </span>
                          )}
                        </div>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            full
                              ? "bg-slate-100 text-slate-500"
                              : freeSpots === 1
                              ? "bg-amber-50 text-amber-700"
                              : "bg-indigo-50 text-[#1a234e]"
                          }`}
                        >
                          {full
                            ? lang === "ar"
                              ? "مكتملة"
                              : "Full"
                            : lang === "ar"
                            ? `${freeSpots} أماكن شاغرة`
                            : `${freeSpots} spots free`}
                        </span>
                      </div>

                      <div className="mt-2 text-xs text-slate-500">
                        {lang === "ar"
                          ? `السعة الكلية: ${apt.capacity} طلاب · المشغول: ${apt.occupiedStudentIds.length}`
                          : `Capacity: ${apt.capacity} spots · Occupied: ${apt.occupiedStudentIds.length}`}
                      </div>

                      {/* Resident Academic Profiles (FR-09) */}
                      <div className="mt-3 space-y-1.5 min-h-[76px]">
                        {residents.length === 0 ? (
                          <div className="text-xs text-emerald-700 font-medium bg-emerald-50/70 rounded-lg px-3 py-2">
                            {lang === "ar" ? "شقة خالية بالكامل — متاحة للاختيار" : "Completely empty apartment — ready to select"}
                          </div>
                        ) : (
                          residents.map((res) => (
                            <div
                              key={res!.id}
                              className="flex items-center justify-between text-xs bg-white border border-[#e5e9f2] rounded-lg px-2.5 py-1.5"
                            >
                              <span className="font-semibold text-slate-800 truncate">{t(res!.college)}</span>
                              <span className="text-slate-500 shrink-0">{t(res!.academicLevel)}</span>
                            </div>
                          ))
                        )}
                      </div>

                      <div className="mt-4 pt-3 border-t border-[#e5e9f2] flex items-center justify-between">
                        <div>
                          <span className="font-extrabold text-sm text-slate-900">{apt.monthlyFee.toLocaleString()}</span>{" "}
                          <span className="text-[11px] text-slate-500">{lang === "ar" ? "ج.م/شهر" : "EGP/mo"}</span>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-lg text-xs font-bold ${
                            full
                              ? "bg-slate-100 text-slate-400"
                              : selected
                              ? "bg-[#1a234e] text-white"
                              : "bg-indigo-50 text-[#1a234e]"
                          }`}
                        >
                          {full
                            ? lang === "ar"
                              ? "مغلقة"
                              : "Closed"
                            : selected
                            ? lang === "ar"
                              ? "مختارة"
                              : "Selected"
                            : lang === "ar"
                            ? "اختر"
                            : "Select"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Confirmation Summary */}
            {chosenApt && (
              <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5 flex flex-col justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    {lang === "ar" ? "ملخص اختيار السكن" : "Allocation Summary"}
                  </h2>
                  <div className="mt-4 p-4 rounded-xl bg-[#eef2ff] border border-indigo-200">
                    <div className="text-sm font-bold text-[#1a234e]">
                      {lang === "ar"
                        ? `${activeBuilding.name.ar} — شقة ${chosenApt.apartmentNumber}`
                        : `${activeBuilding.name.en} — Apt ${chosenApt.apartmentNumber}`}
                    </div>
                    <div className="text-xs text-indigo-700 mt-0.5 flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" />
                      {lang === "ar"
                        ? `الأماكن الشاغرة: ${chosenApt.capacity - chosenApt.occupiedStudentIds.length} من ${chosenApt.capacity}`
                        : `Empty spots: ${chosenApt.capacity - chosenApt.occupiedStudentIds.length} of ${chosenApt.capacity}`}
                    </div>
                  </div>

                  <dl className="mt-4 space-y-2.5 text-xs">
                    {[
                      [lang === "ar" ? "المبنى" : "Building", t(activeBuilding.name)],
                      [lang === "ar" ? "الدور" : "Floor", `${chosenApt.floorNumber}`],
                      [lang === "ar" ? "رقم الشقة" : "Apartment", chosenApt.apartmentNumber],
                      [lang === "ar" ? "المصروفات الأساسية (X)" : "Base Monthly Fee (X)", `${chosenApt.monthlyFee.toLocaleString()} EGP`],
                      [lang === "ar" ? "بدل النقاط الشهري" : "Monthly Points Allowance", "1,800 pts"],
                      [lang === "ar" ? "آلية التغذية" : "Cafeteria Plan", lang === "ar" ? "باقة يومية موحدة (QR واحد)" : "Single Daily Pickup QR"],
                    ].map(([k, v], i) => (
                      <div key={i} className="flex items-center justify-between py-1.5 border-b border-slate-100">
                        <dt className="text-slate-500">{k}</dt>
                        <dd className="font-bold text-slate-900">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="mt-5 space-y-2.5">
                  <button
                    type="button"
                    disabled={
                      chosenApt.occupiedStudentIds.length >= chosenApt.capacity ||
                      chosenApt.id === student.apartmentId
                    }
                    onClick={handleConfirmApartment}
                    className="w-full py-3 rounded-xl bg-[#1e2a63] hover:bg-[#151e49] disabled:bg-slate-200 disabled:text-slate-500 text-white text-sm font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
                  >
                    {chosenApt.id === student.apartmentId ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        {lang === "ar" ? "شقتك الحالية المؤكدة" : "Your Confirmed Apartment"}
                      </>
                    ) : chosenApt.occupiedStudentIds.length >= chosenApt.capacity ? (
                      <>
                        <Lock className="w-4 h-4" />
                        {lang === "ar" ? "الشقة مكتملة" : "Apartment Full"}
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4" />
                        {lang === "ar" ? "تأكيد اختيار الشقة (FR-10)" : "Confirm Apartment Selection (FR-10)"}
                      </>
                    )}
                  </button>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    {lang === "ar"
                      ? "يطبق النظام قفل تزامن لحظي (FR-11) لمنع حجز آخر مكان شاغر مرتين، وفي حال انتهاء المهلة يتم التسكين تلقائياً (FR-12)."
                      : "Protected by concurrency locking (FR-11) to prevent double-claiming the last spot. Automatic assignment applies after deadline (FR-12)."}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
