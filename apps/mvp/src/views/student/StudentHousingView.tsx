import React, { useMemo, useState } from "react";
import { ArrowLeft, Check, CheckCircle2, MapPin } from "lucide-react";
import { useShamel } from "../../store/ShamelContext";

export const StudentHousingView: React.FC = () => {
  const { currentUser, students, buildings, apartments, lang, t, selectApartment } = useShamel();
  const student = students.find((s) => s.id === currentUser?.studentId) ?? students[0];

  const [step, setStep] = useState<1 | 2>(1);
  const [genderFilter, setGenderFilter] = useState<"ALL" | "M" | "F">("ALL");
  const [selectedBuildingId, setSelectedBuildingId] = useState<string>(student.buildingId ?? "bld-karnak");
  const [selectedFloor, setSelectedFloor] = useState<number>(2);
  const [selectedAptId, setSelectedAptId] = useState<string>(student.apartmentId ?? "apt-k-204");

  const filteredBuildings = useMemo(
    () => (genderFilter === "ALL" ? buildings : buildings.filter((b) => b.genderType === genderFilter)),
    [buildings, genderFilter]
  );

  const activeBuilding = buildings.find((b) => b.id === selectedBuildingId) ?? buildings[0];

  const getStats = (bId: string) => {
    const list = apartments.filter((a) => a.buildingId === bId);
    const total = list.reduce((s, a) => s + a.capacity, 0);
    const used = list.reduce((s, a) => s + a.occupiedStudentIds.length, 0);
    return { total, used, free: total - used };
  };

  const bApts = apartments.filter((a) => a.buildingId === activeBuilding.id);
  const floors = Array.from(new Set(bApts.map((a) => a.floorNumber))).sort((a, b) => a - b);
  const currentFloor = floors.includes(selectedFloor) ? selectedFloor : floors[0] ?? 1;
  const floorApts = bApts.filter((a) => a.floorNumber === currentFloor);
  const chosenApt = apartments.find((a) => a.id === selectedAptId) ?? floorApts[0];

  return (
    <div className="space-y-5">
      {/* Compact Stepper Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {step === 2 && (
            <button
              type="button"
              onClick={() => setStep(1)}
              className="p-2 rounded-xl bg-white border border-[#e5e9f2] text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              <ArrowLeft className={`w-4 h-4 ${lang === "ar" ? "rotate-180" : ""}`} />
            </button>
          )}
          <h2 className="text-xl font-bold text-slate-900">
            {step === 1
              ? lang === "ar"
                ? "اختر المبنى"
                : "Choose Building"
              : t(activeBuilding.name)}
          </h2>
        </div>

        <div className="bg-white border border-[#e5e9f2] rounded-full px-4 py-1.5 flex items-center gap-3 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setStep(1)}
            className={`flex items-center gap-1.5 cursor-pointer ${step === 1 ? "text-[#1a234e]" : "text-emerald-700"}`}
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
          <span className="text-slate-300">/</span>
          <button
            type="button"
            onClick={() => setStep(2)}
            className={`flex items-center gap-1.5 cursor-pointer ${step === 2 ? "text-[#1a234e]" : "text-slate-400"}`}
          >
            <span
              className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] ${
                step === 2 ? "bg-[#1a234e] text-white" : "bg-slate-100 text-slate-500"
              }`}
            >
              2
            </span>
            {lang === "ar" ? "الشقة" : "Apartment"}
          </button>
        </div>
      </div>

      {step === 1 ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Interactive Campus Map */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-[#e5e9f2] p-4">
            <div className="flex items-center gap-2 mb-3">
              {(["ALL", "M", "F"] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGenderFilter(g)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                    genderFilter === g ? "bg-[#1a234e] text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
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

            <div className="relative h-[380px] rounded-2xl bg-[#eaf0fc] border border-[#dce4f5] overflow-hidden select-none">
              <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-[46%] inset-x-0 h-3 bg-white/80" />
                <div className="absolute top-[74%] inset-x-0 h-2.5 bg-white/70" />
                <div className="absolute left-[46%] inset-y-0 w-3 bg-white/80" />
                <div className="absolute left-[8%] top-[10%] bg-white/90 px-3 py-1 rounded-full text-[11px] font-bold text-[#1a234e]">
                  {lang === "ar" ? "طيبة" : "Taiba Site"}
                </div>
                <div className="absolute left-[54%] top-[10%] bg-white/90 px-3 py-1 rounded-full text-[11px] font-bold text-[#1a234e]">
                  {lang === "ar" ? "الأقصر" : "Luxor Site"}
                </div>
              </div>

              {filteredBuildings.map((b) => {
                const st = getStats(b.id);
                const selected = b.id === activeBuilding.id;
                const full = st.free === 0;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      setSelectedBuildingId(b.id);
                      const first = apartments.find((a) => a.buildingId === b.id);
                      if (first) {
                        setSelectedFloor(first.floorNumber);
                        setSelectedAptId(first.id);
                      }
                    }}
                    style={{ left: `${b.mapPos.x}%`, top: `${b.mapPos.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 px-3.5 py-2 rounded-xl border text-center transition-all shadow-sm cursor-pointer ${
                      selected
                        ? "bg-[#1a234e] text-white border-[#1a234e] scale-105 z-20"
                        : "bg-white text-slate-900 border-[#dce4f5] hover:border-[#1a234e] z-10"
                    }`}
                  >
                    <div className="text-xs font-bold whitespace-nowrap">{t(b.name)}</div>
                    <div
                      className={`text-[10px] font-semibold mt-0.5 ${
                        selected ? "text-indigo-200" : full ? "text-slate-400" : "text-indigo-700"
                      }`}
                    >
                      {full
                        ? lang === "ar"
                          ? "مكتمل"
                          : "Full"
                        : lang === "ar"
                        ? `${st.free} متاح`
                        : `${st.free} free`}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Concise Building Summary Card */}
          {(() => {
            const st = getStats(activeBuilding.id);
            return (
              <div className="bg-white rounded-2xl border border-[#e5e9f2] overflow-hidden flex flex-col justify-between">
                <div>
                  <div className="bg-[#1e2a63] text-white p-5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-lg font-bold">{t(activeBuilding.name)}</h3>
                      <span className="px-2.5 py-1 rounded-full bg-white/15 text-xs font-bold">
                        {st.free} {lang === "ar" ? "متاح" : "free"}
                      </span>
                    </div>
                    <div className="mt-2 text-xs text-indigo-200 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5" />
                      {t(activeBuilding.address)}
                    </div>
                  </div>

                  <div className="p-5 space-y-4">
                    <div className="flex items-baseline justify-between p-4 rounded-xl bg-[#f8faff] border border-[#e5e9f2]">
                      <span className="text-xs font-semibold text-slate-600">
                        {lang === "ar" ? "الاشتراك الشهري" : "Monthly Fee"}
                      </span>
                      <span className="text-xl font-extrabold text-[#1a234e]">
                        {activeBuilding.baseMonthlyFee.toLocaleString()}{" "}
                        <span className="text-xs font-normal text-slate-500">{lang === "ar" ? "ج.م" : "EGP"}</span>
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {activeBuilding.features.map((f, i) => (
                        <span key={i} className="px-2.5 py-1 rounded-lg bg-[#f4f6fb] text-xs font-medium text-slate-700">
                          {t(f)}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="p-5 pt-0">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="w-full py-3 rounded-xl bg-[#1e2a63] hover:bg-[#151e49] text-white text-sm font-bold cursor-pointer"
                  >
                    {lang === "ar" ? "عرض الشقق" : "View Apartments"}
                  </button>
                </div>
              </div>
            );
          })()}
        </div>
      ) : (
        <div className="space-y-5">
          {/* Floor Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {floors.map((fl) => (
              <button
                key={fl}
                type="button"
                onClick={() => {
                  setSelectedFloor(fl);
                  const first = bApts.find((a) => a.floorNumber === fl);
                  if (first) setSelectedAptId(first.id);
                }}
                className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer ${
                  fl === currentFloor
                    ? "bg-[#1a234e] text-white"
                    : "bg-white border border-[#e5e9f2] text-slate-700 hover:bg-slate-50"
                }`}
              >
                {lang === "ar" ? `الدور ${fl}` : `Floor ${fl}`}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Visual Apartment Cards */}
            <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {floorApts.map((apt) => {
                const free = apt.capacity - apt.occupiedStudentIds.length;
                const full = free === 0;
                const isMine = apt.id === student.apartmentId;
                const selected = apt.id === chosenApt?.id;
                const residents = apt.occupiedStudentIds
                  .map((id) => students.find((s) => s.id === id))
                  .filter(Boolean);

                return (
                  <button
                    key={apt.id}
                    type="button"
                    onClick={() => setSelectedAptId(apt.id)}
                    className={`text-start rounded-2xl border p-4 transition-all cursor-pointer ${
                      selected
                        ? "border-2 border-[#1a234e] bg-[#f8faff]"
                        : "border-[#e5e9f2] bg-white hover:border-indigo-300"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-base text-slate-900">
                        {lang === "ar" ? `شقة ${apt.apartmentNumber}` : `Apt ${apt.apartmentNumber}`}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          isMine
                            ? "bg-emerald-100 text-emerald-800"
                            : full
                            ? "bg-slate-100 text-slate-400"
                            : "bg-indigo-50 text-[#1a234e]"
                        }`}
                      >
                        {isMine
                          ? lang === "ar"
                            ? "شقتك"
                            : "Yours"
                          : full
                          ? lang === "ar"
                            ? "مكتملة"
                            : "Full"
                          : lang === "ar"
                          ? `${free} شاغر`
                          : `${free} open`}
                      </span>
                    </div>

                    {/* Visual Spot Dots */}
                    <div className="mt-3 flex items-center gap-1.5">
                      {Array.from({ length: apt.capacity }).map((_, i) => (
                        <span
                          key={i}
                          className={`h-2 flex-1 rounded-full ${
                            i < apt.occupiedStudentIds.length ? "bg-[#1a234e]" : "bg-slate-200"
                          }`}
                        />
                      ))}
                    </div>

                    {/* Compact Resident College Tags */}
                    <div className="mt-3 flex flex-wrap gap-1.5 min-h-[30px]">
                      {residents.length === 0 ? (
                        <span className="text-xs text-emerald-700 font-semibold">
                          {lang === "ar" ? "شقة خالية" : "Empty apartment"}
                        </span>
                      ) : (
                        residents.map((r) => (
                          <span
                            key={r!.id}
                            className="px-2 py-0.5 rounded-md bg-white border border-[#e5e9f2] text-[11px] text-slate-600"
                          >
                            {t(r!.college)}
                          </span>
                        ))
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Clean Action Card */}
            {chosenApt && (
              <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5 h-fit space-y-4">
                <div>
                  <div className="text-xs text-slate-500">{t(activeBuilding.name)}</div>
                  <div className="text-xl font-extrabold text-slate-900 mt-0.5">
                    {lang === "ar" ? `شقة ${chosenApt.apartmentNumber}` : `Apartment ${chosenApt.apartmentNumber}`}
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-1.5 border-b border-slate-100">
                    <span className="text-slate-500">{lang === "ar" ? "الدور" : "Floor"}</span>
                    <span className="font-bold">{chosenApt.floorNumber}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-100">
                    <span className="text-slate-500">{lang === "ar" ? "الأماكن المتاحة" : "Open Spots"}</span>
                    <span className="font-bold">
                      {chosenApt.capacity - chosenApt.occupiedStudentIds.length} / {chosenApt.capacity}
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-slate-500">{lang === "ar" ? "الاشتراك الشهري" : "Monthly Fee"}</span>
                    <span className="font-bold text-[#1a234e]">{chosenApt.monthlyFee.toLocaleString()} EGP</span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={
                    chosenApt.occupiedStudentIds.length >= chosenApt.capacity ||
                    chosenApt.id === student.apartmentId
                  }
                  onClick={() => selectApartment(student.id, chosenApt.id)}
                  className="w-full py-3 rounded-xl bg-[#1e2a63] hover:bg-[#151e49] disabled:bg-slate-200 disabled:text-slate-500 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  {chosenApt.id === student.apartmentId ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      {lang === "ar" ? "شقتك الحالية" : "Current Apartment"}
                    </>
                  ) : chosenApt.occupiedStudentIds.length >= chosenApt.capacity ? (
                    lang === "ar" ? "مكتملة" : "Full"
                  ) : lang === "ar" ? (
                    "تأكيد الاختيار"
                  ) : (
                    "Select Apartment"
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
