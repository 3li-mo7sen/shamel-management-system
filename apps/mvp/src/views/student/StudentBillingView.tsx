import React, { useState } from "react";
import { CheckCircle2, CreditCard, Lock, Printer, ShieldCheck, Wallet } from "lucide-react";
import { useShamel } from "../../store/ShamelContext";

export const StudentBillingView: React.FC = () => {
  const { currentUser, students, invoices, fines, clearances, ledger, lang, t, confirmInvoicePayment, confirmFinePayment } =
    useShamel();

  const student = students.find((s) => s.id === currentUser?.studentId);
  if (!student) return null;

  const myInvoices = invoices.filter((i) => i.studentId === student.id);
  const myFines = fines.filter((f) => f.studentId === student.id);
  const myClearance = clearances.find((c) => c.studentId === student.id);
  const myLedger = ledger.filter((l) => l.studentId === student.id);

  const [tab, setTab] = useState<"bills" | "history" | "clearance">("bills");

  return (
    <div className="space-y-5">
      <div className="inline-flex bg-white border border-[#e5e9f2] rounded-xl p-1">
        {(
          [
            ["bills", { en: "Monthly Bills", ar: "الفواتير" }, CreditCard],
            ["history", { en: "Points History", ar: "سجل النقاط" }, Wallet],
            ["clearance", { en: "Clearance", ar: "إخلاء الطرف" }, ShieldCheck],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              tab === id ? "bg-[#1a234e] text-white" : "text-slate-600"
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {t(label)}
          </button>
        ))}
      </div>

      {tab === "bills" &&
        (myInvoices.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center text-xs text-slate-400">
            {lang === "ar" ? "لا توجد فواتير صادرة بعد" : "No invoices issued yet"}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myInvoices.map((inv) => (
              <div key={inv.id} className="bg-white rounded-2xl border border-[#e5e9f2] p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-base text-slate-900 font-mono">{inv.billingMonth}</span>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        inv.paymentStatus === "Paid"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {inv.paymentStatus === "Paid"
                        ? lang === "ar"
                          ? "مدفوعة"
                          : "Paid"
                        : lang === "ar"
                        ? "غير مدفوعة"
                        : "Due"}
                    </span>
                  </div>

                  <div className="mt-4 space-y-2 text-xs bg-[#f8faff] rounded-xl p-4">
                    <div className="flex justify-between text-slate-600">
                      <span>{lang === "ar" ? "المصروفات الأساسية" : "Base Fee"}</span>
                      <span className="font-bold text-slate-900">{inv.baseFeeX} EGP</span>
                    </div>
                    <div className="flex justify-between text-emerald-700">
                      <span>{lang === "ar" ? "خصم النقاط الموفرة" : "Points Savings"}</span>
                      <span className="font-bold">− {inv.savedPointsValueY} EGP</span>
                    </div>
                    <div className="pt-2 border-t border-slate-200 flex justify-between items-baseline">
                      <span className="font-bold text-slate-900">{lang === "ar" ? "المطلوب" : "Total Due"}</span>
                      <span className="text-xl font-extrabold text-[#1a234e]">{inv.netFee} EGP</span>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                    <span>{lang === "ar" ? "كود فوري" : "Fawry Code"}</span>
                    <span className="font-mono font-bold text-slate-800">{inv.fawryReferenceCode}</span>
                  </div>
                </div>

                <div className="mt-4">
                  {inv.paymentStatus === "Unpaid" ? (
                    <button
                      type="button"
                      onClick={() => confirmInvoicePayment(inv.id)}
                      className="w-full py-2.5 rounded-xl bg-[#1e2a63] hover:bg-[#151e49] text-white text-sm font-bold cursor-pointer"
                    >
                      {lang === "ar" ? "ادفع عبر فوري" : "Pay with Fawry"}
                    </button>
                  ) : (
                    <div className="text-xs text-emerald-700 font-semibold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      {lang === "ar" ? "تم السداد بنجاح" : "Payment completed"}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ))}

      {tab === "history" && (
        <div className="bg-white rounded-2xl border border-[#e5e9f2] divide-y divide-slate-100">
          {myLedger.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-400">
              {lang === "ar" ? "لا توجد حركات بعد" : "No point transactions yet"}
            </div>
          ) : (
            myLedger.map((tx) => (
              <div key={tx.id} className="p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-slate-900">{t(tx.notes)}</div>
                  <div className="text-[11px] text-slate-400 font-mono mt-0.5">{tx.createdAt}</div>
                </div>
                <div className="text-end shrink-0">
                  <div
                    className={`text-sm font-extrabold ${
                      tx.pointsDelta > 0
                        ? "text-emerald-600"
                        : tx.pointsDelta < 0
                        ? "text-red-600"
                        : "text-amber-600"
                    }`}
                  >
                    {tx.pointsDelta > 0 ? `+${tx.pointsDelta}` : tx.pointsDelta} pts
                  </div>
                  <div className="text-[11px] text-slate-400">{tx.balanceAfter.toLocaleString()}</div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "clearance" && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-[#e5e9f2] p-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                  myClearance?.status === "Cleared"
                    ? "bg-emerald-50 text-emerald-700"
                    : myClearance?.status === "Blocked"
                    ? "bg-red-50 text-red-700"
                    : "bg-indigo-50 text-[#1a234e]"
                }`}
              >
                {myClearance?.status === "Blocked" ? <Lock className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
              </div>
              <div>
                <div className="font-bold text-base text-slate-900">
                  {lang === "ar" ? "إخلاء الطرف الإلكتروني" : "End-of-Year Clearance"}
                </div>
                <div className="text-xs text-slate-500 mt-0.5 font-mono">
                  {myClearance?.status === "Cleared"
                    ? myClearance.certificateCode
                    : myClearance?.status === "Blocked"
                    ? lang === "ar"
                      ? "سدد الفواتير والغرامات أولاً"
                      : "Settle unpaid bills or fines first"
                    : lang === "ar"
                    ? "بانتظار اعتماد مشرف المبنى"
                    : "Ready for supervisor approval"}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {myClearance?.status === "Cleared" && (
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3.5 py-1.5 rounded-xl bg-[#1a234e] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  {lang === "ar" ? "طباعة" : "Print"}
                </button>
              )}
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  myClearance?.status === "Cleared"
                    ? "bg-emerald-100 text-emerald-800"
                    : myClearance?.status === "Blocked"
                    ? "bg-red-100 text-red-800"
                    : "bg-indigo-50 text-[#1a234e]"
                }`}
              >
                {myClearance?.status ?? "Pending"}
              </span>
            </div>
          </div>

          {myFines.map((fn) => (
            <div
              key={fn.id}
              className="bg-white rounded-2xl border border-red-200 p-4 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                {fn.photoDataUrl && (
                  <img src={fn.photoDataUrl} alt="Damage" className="w-12 h-12 rounded-xl object-cover" />
                )}
                <div>
                  <div className="text-sm font-bold text-slate-900">{t(fn.description)}</div>
                  <div className="text-xs text-red-600 font-bold mt-0.5">
                    {fn.amount} EGP · <span className="font-mono text-slate-500">{fn.fawryReferenceCode}</span>
                  </div>
                </div>
              </div>
              {fn.isPaid ? (
                <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                  {lang === "ar" ? "مدفوعة" : "Paid"}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => confirmFinePayment(fn.id)}
                  className="px-4 py-2 rounded-xl bg-[#1e2a63] text-white text-xs font-bold cursor-pointer"
                >
                  {lang === "ar" ? "ادفع الغرامة" : "Pay Fine"}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
