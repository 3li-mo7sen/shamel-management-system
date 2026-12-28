import React, { useMemo, useState } from "react";
import { CheckCircle2, Sparkles, XCircle } from "lucide-react";
import { useShamel } from "../../store/ShamelContext";

export const AdminAdmissionView: React.FC = () => {
  const { applicants, lang, t, reviewApplicant } = useShamel();

  // Interactive Al-Zahraa Priority Weights (FR-06 / FR-07)
  const [distanceWeight, setDistanceWeight] = useState(45);
  const [scoreWeight, setScoreWeight] = useState(40);
  const [behaviorWeight, setBehaviorWeight] = useState(15);

  const rankedApplicants = useMemo(() => {
    const totalW = Math.max(1, distanceWeight + scoreWeight + behaviorWeight);
    return [...applicants]
      .map((app) => {
        const distNorm = Math.min(100, (app.distanceKm / 400) * 100);
        const scoreNorm = app.academicScore;
        const behNorm = app.cleanBehavior ? 100 : 20;
        const priorityScore =
          (distNorm * distanceWeight + scoreNorm * scoreWeight + behNorm * behaviorWeight) / totalW;
        return { ...app, priorityScore: Math.round(priorityScore * 10) / 10 };
      })
      .sort((a, b) => b.priorityScore - a.priorityScore);
  }, [applicants, distanceWeight, scoreWeight, behaviorWeight]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {lang === "ar" ? "تنسيق القبول وحساب الأولوية (معايير الزهراء)" : "Al-Zahraa Admission Coordination & Priority Ranking"}
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          {lang === "ar"
            ? "ترتيب المتقدمين موضوعياً حسب المسافة الجغرافية (خطوط الطول والعرض)، التقدير الأكاديمي، والملف السلوكي (FR-05..FR-07)"
            : "Objective applicant ranking by geographic distance (lat/lng), academic GPA/score, and behavioral record (FR-05..FR-07)"}
        </p>
      </div>

      {/* Interactive Coordination Weight Sliders */}
      <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-4">
          <Sparkles className="w-4 h-4 text-[#1a234e]" />
          {lang === "ar" ? "إعدادات أوزان التنسيق (تحديث الترتيب لحظياً)" : "Live Admission Priority Weights (FR-06)"}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
          <div>
            <div className="flex justify-between font-semibold mb-1.5">
              <span>{lang === "ar" ? "المسافة الجغرافية (كم)" : "Geographic Distance"}</span>
              <span className="text-[#1a234e]">{distanceWeight}%</span>
            </div>
            <input
              type="range"
              min={10}
              max={80}
              value={distanceWeight}
              onChange={(e) => setDistanceWeight(Number(e.target.value))}
              className="w-full accent-[#1a234e]"
            />
          </div>
          <div>
            <div className="flex justify-between font-semibold mb-1.5">
              <span>{lang === "ar" ? "المجموع / التقدير الأكاديمي" : "Academic Grade / GPA"}</span>
              <span className="text-[#1a234e]">{scoreWeight}%</span>
            </div>
            <input
              type="range"
              min={10}
              max={80}
              value={scoreWeight}
              onChange={(e) => setScoreWeight(Number(e.target.value))}
              className="w-full accent-[#1a234e]"
            />
          </div>
          <div>
            <div className="flex justify-between font-semibold mb-1.5">
              <span>{lang === "ar" ? "حسن السير والسلوك" : "Behavioral Record"}</span>
              <span className="text-[#1a234e]">{behaviorWeight}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={50}
              value={behaviorWeight}
              onChange={(e) => setBehaviorWeight(Number(e.target.value))}
              className="w-full accent-[#1a234e]"
            />
          </div>
        </div>
      </div>

      {/* Ranked Applicants Table */}
      <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#e5e9f2] text-slate-500">
                <th className="py-2.5 text-start font-semibold">#</th>
                <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "المتقدم" : "Applicant"}</th>
                <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "الكلية" : "College"}</th>
                <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "المسافة" : "Distance"}</th>
                <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "المجموع" : "Score"}</th>
                <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "السلوك" : "Behavior"}</th>
                <th className="py-2.5 text-end font-semibold">{lang === "ar" ? "نقاط الأولوية" : "Priority Index"}</th>
                <th className="py-2.5 text-end font-semibold">{lang === "ar" ? "القرار" : "Decision"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rankedApplicants.map((app, index) => (
                <tr key={app.id}>
                  <td className="py-3 font-extrabold text-[#1a234e]">#{index + 1}</td>
                  <td className="py-3">
                    <div className="font-bold text-slate-900">{t(app.fullName)}</div>
                    <div className="font-mono text-[10px] text-slate-500">
                      {app.nationalId} · {app.studentType}
                    </div>
                  </td>
                  <td className="py-3 text-slate-700">{t(app.college)}</td>
                  <td className="py-3 font-semibold text-slate-800">
                    {t(app.governorate)} ({app.distanceKm} km)
                  </td>
                  <td className="py-3 font-bold text-slate-900">{app.academicScore}%</td>
                  <td className="py-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        app.cleanBehavior ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
                      }`}
                    >
                      {app.cleanBehavior
                        ? lang === "ar"
                          ? "نظيف"
                          : "Clean"
                        : lang === "ar"
                        ? "مخالفة سابقة"
                        : "Prior Violation"}
                    </span>
                  </td>
                  <td className="py-3 text-end font-extrabold text-sm text-[#1a234e]">{app.priorityScore}</td>
                  <td className="py-3 text-end">
                    {app.status === "Pending" ? (
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => reviewApplicant(app.id, "Accepted")}
                          className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {lang === "ar" ? "قبول" : "Accept"}
                        </button>
                        <button
                          type="button"
                          onClick={() => reviewApplicant(app.id, "Rejected")}
                          className="px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          {lang === "ar" ? "رفض" : "Reject"}
                        </button>
                      </div>
                    ) : (
                      <span
                        className={`px-2.5 py-1 rounded-full font-bold text-[11px] ${
                          app.status === "Accepted"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {app.status}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
