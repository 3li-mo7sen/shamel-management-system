import React, { useMemo, useState } from "react";
import { CheckCircle2, SlidersHorizontal, XCircle } from "lucide-react";
import { useShamel } from "../../store/ShamelContext";

export const AdminAdmissionView: React.FC = () => {
  const { applicants, lang, t, reviewApplicant } = useShamel();

  const [showWeights, setShowWeights] = useState(false);
  const [distanceWeight, setDistanceWeight] = useState(45);
  const [scoreWeight, setScoreWeight] = useState(40);
  const [behaviorWeight, setBehaviorWeight] = useState(15);

  const ranked = useMemo(() => {
    const totalW = Math.max(1, distanceWeight + scoreWeight + behaviorWeight);
    return [...applicants]
      .map((app) => {
        const distNorm = Math.min(100, (app.distanceKm / 400) * 100);
        const behNorm = app.cleanBehavior ? 100 : 20;
        const score = (distNorm * distanceWeight + app.academicScore * scoreWeight + behNorm * behaviorWeight) / totalW;
        return { ...app, priorityScore: Math.round(score * 10) / 10 };
      })
      .sort((a, b) => b.priorityScore - a.priorityScore);
  }, [applicants, distanceWeight, scoreWeight, behaviorWeight]);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-500">
          {ranked.length} {lang === "ar" ? "متقدم" : "Applicants"}
        </span>
        <button
          type="button"
          onClick={() => setShowWeights((s) => !s)}
          className="px-3.5 py-2 rounded-xl bg-white border border-[#e5e9f2] text-xs font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          {lang === "ar" ? "معايير الترتيب" : "Scoring Weights"}
        </button>
      </div>

      {showWeights && (
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5 grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
          <div>
            <div className="flex justify-between font-bold mb-1">
              <span>{lang === "ar" ? "المسافة" : "Distance"}</span>
              <span>{distanceWeight}%</span>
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
            <div className="flex justify-between font-bold mb-1">
              <span>{lang === "ar" ? "التقدير" : "Grades"}</span>
              <span>{scoreWeight}%</span>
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
            <div className="flex justify-between font-bold mb-1">
              <span>{lang === "ar" ? "السلوك" : "Conduct"}</span>
              <span>{behaviorWeight}%</span>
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
      )}

      <div className="bg-white rounded-2xl border border-[#e5e9f2] divide-y divide-slate-100">
        {ranked.map((app, i) => (
          <div key={app.id} className="p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <span className="w-8 h-8 rounded-xl bg-[#eef2ff] text-[#1a234e] text-xs font-extrabold flex items-center justify-center">
                #{i + 1}
              </span>
              <div>
                <div className="text-sm font-bold text-slate-900">{t(app.fullName)}</div>
                <div className="text-xs text-slate-500">
                  {t(app.college)} · {t(app.governorate)} ({app.distanceKm} km) · {app.academicScore}%
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-sm font-extrabold text-[#1a234e]">{app.priorityScore}</span>
              {app.status === "Pending" ? (
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => reviewApplicant(app.id, "Accepted")}
                    className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {lang === "ar" ? "قبول" : "Accept"}
                  </button>
                  <button
                    type="button"
                    onClick={() => reviewApplicant(app.id, "Rejected")}
                    className="px-3 py-1.5 rounded-xl bg-red-50 text-red-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    {lang === "ar" ? "رفض" : "Reject"}
                  </button>
                </div>
              ) : (
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold ${
                    app.status === "Accepted" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
                  }`}
                >
                  {app.status}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
