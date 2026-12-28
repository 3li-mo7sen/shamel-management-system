import React from "react";
import { CheckCircle2, CreditCard, Lock, ShieldCheck, Wallet } from "lucide-react";
import { useShamel } from "../../store/ShamelContext";

export const StudentBillingView: React.FC = () => {
  const {
    currentUser,
    students,
    invoices,
    fines,
    clearances,
    ledger,
    lang,
    t,
    payInvoiceFawry,
    payFineFawry,
  } = useShamel();

  const student = students.find((s) => s.id === currentUser?.studentId) ?? students[0];
  const myInvoices = invoices.filter((i) => i.studentId === student.id);
  const myFines = fines.filter((f) => f.studentId === student.id);
  const myClearance = clearances.find((c) => c.studentId === student.id);
  const myLedger = ledger.filter((l) => l.studentId === student.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {lang === "ar" ? "فواتير فوري وسجل المحفظة وإخلاء الطرف" : "Fawry Billing, Immutable Ledger & Clearance"}
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          {lang === "ar"
            ? "صافي المصروفات الشهرية = المصروفات الأساسية (X) − قيمة النقاط الموفرة (Y) (FR-19, FR-31, FR-32, FR-37)"
            : "Net Monthly Fee = Base Fee (X) − Saved Points Value (Y), with signed Fawry webhook settlement (FR-19, FR-31, FR-32, FR-37)"}
        </p>
      </div>

      {/* Invoices Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {myInvoices.map((inv) => (
          <div key={inv.id} className="bg-white rounded-2xl border border-[#e5e9f2] p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-[#1a234e]" />
                  <span className="font-bold text-base text-slate-900">
                    {lang === "ar" ? `فاتورة شهر ${inv.billingMonth}` : `Monthly Invoice · ${inv.billingMonth}`}
                  </span>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                    inv.paymentStatus === "Paid"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {inv.paymentStatus === "Paid"
                    ? lang === "ar"
                      ? "مسددة عبر فوري"
                      : "Paid via Fawry"
                    : lang === "ar"
                    ? "غير مسددة"
                    : "Unpaid"}
                </span>
              </div>

              {/* Exact Formula Breakdown (Rule 6) */}
              <div className="mt-4 p-4 rounded-xl bg-[#f8faff] border border-[#e5e9f2] space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">{lang === "ar" ? "المصروفات الأساسية (X)" : "Base Monthly Fee (X)"}</span>
                  <span className="font-bold text-slate-900">{inv.baseFeeX.toLocaleString()} EGP</span>
                </div>
                <div className="flex items-center justify-between text-emerald-700">
                  <span>
                    {lang === "ar"
                      ? `خصم النقاط الموفرة (Y) (${inv.savedPointsCount} نقطة)`
                      : `Saved Points Discount (Y) (${inv.savedPointsCount} pts)`}
                  </span>
                  <span className="font-bold">− {inv.savedPointsValueY.toLocaleString()} EGP</span>
                </div>
                <div className="pt-2 border-t border-[#dce4f5] flex items-center justify-between text-sm">
                  <span className="font-bold text-[#1a234e]">
                    {lang === "ar" ? "صافي المطلوب سداده (X − Y)" : "Net Monthly Fee (X − Y)"}
                  </span>
                  <span className="text-lg font-extrabold text-[#1a234e]">{inv.netFee.toLocaleString()} EGP</span>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                <span>{lang === "ar" ? "كود الدفع المرجعي (فوري):" : "Fawry Reference Code:"}</span>
                <span className="font-mono font-bold text-slate-900 bg-[#f4f6fb] px-2.5 py-1 rounded-lg">
                  {inv.fawryReferenceCode}
                </span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100">
              {inv.paymentStatus === "Unpaid" ? (
                <button
                  type="button"
                  onClick={() => payInvoiceFawry(inv.id)}
                  className="w-full py-2.5 rounded-xl bg-[#1e2a63] hover:bg-[#151e49] text-white text-sm font-bold cursor-pointer"
                >
                  {lang === "ar"
                    ? "محاكاة سداد فوري وشحن +1,800 نقطة (Webhook)"
                    : "Simulate Fawry Payment Webhook (+1,800 pts credit)"}
                </button>
              ) : (
                <div className="text-xs text-emerald-700 font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  {lang === "ar"
                    ? `تم تأكيد السداد في ${inv.paidAt}`
                    : `Webhook payment confirmed at ${inv.paidAt}`}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Electronic End-of-Year Clearance & Damage Fines (FR-36..FR-37) */}
      <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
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
            <div className="font-bold text-sm text-slate-900">
              {lang === "ar" ? "حالة إخلاء الطرف الإلكتروني (FR-37)" : "Electronic End-of-Year Clearance Gate (FR-37)"}
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              {myClearance?.status === "Cleared"
                ? lang === "ar"
                  ? `تم إصدار الشهادة: ${myClearance.certificateCode}`
                  : `Issued Certificate: ${myClearance.certificateCode}`
                : myClearance?.status === "Blocked"
                ? lang === "ar"
                  ? "محظور تلقائياً لوجود فاتورة شهرية أو غرامة تلفيات غير مسددة."
                  : "Automatically blocked until all monthly invoices and apartment damage fines are settled."
                : lang === "ar"
                ? "جميع المستحقات مسددة — جاهز لاعتماد مشرف المبنى."
                : "Zero outstanding dues — eligible for Building Supervisor clearance approval."}
            </div>
          </div>
        </div>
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

      {myFines.length > 0 && (
        <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5 space-y-3">
          <h2 className="text-sm font-bold text-slate-900">
            {lang === "ar" ? "غرامات التلفيات المسجلة (FR-36)" : "Recorded Apartment Damage Fines (FR-36)"}
          </h2>
          {myFines.map((fn) => (
            <div
              key={fn.id}
              className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-red-50/50 border border-red-200 text-xs"
            >
              <div>
                <div className="font-bold text-slate-900">{t(fn.description)}</div>
                <div className="text-slate-600 mt-0.5">
                  Fawry Ref: <span className="font-mono font-bold">{fn.fawryReferenceCode}</span> ·{" "}
                  <span className="font-bold text-red-700">{fn.amount} EGP</span>
                </div>
              </div>
              {fn.isPaid ? (
                <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                  {lang === "ar" ? "مسددة" : "Paid"}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => payFineFawry(fn.id)}
                  className="px-3.5 py-1.5 rounded-lg bg-[#1e2a63] text-white font-bold cursor-pointer"
                >
                  {lang === "ar" ? "سداد الغرامة عبر فوري" : "Pay Fine via Fawry"}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Full Append-Only Immutable Wallet Ledger */}
      <div className="bg-white rounded-2xl border border-[#e5e9f2] p-5">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-4">
          <Wallet className="w-4 h-4 text-[#1a234e]" />
          {lang === "ar" ? "سجل محفظة النقاط غير القابل للتعديل (Append-Only Ledger)" : "Immutable Wallet Ledger (Append-Only)"}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#e5e9f2] text-slate-500">
                <th className="py-2.5 text-start font-semibold">ID</th>
                <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "التوقيت" : "Timestamp"}</th>
                <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "النوع" : "Transaction Type"}</th>
                <th className="py-2.5 text-start font-semibold">{lang === "ar" ? "البيان" : "Notes"}</th>
                <th className="py-2.5 text-end font-semibold">{lang === "ar" ? "النقاط" : "Delta"}</th>
                <th className="py-2.5 text-end font-semibold">{lang === "ar" ? "الرصيد" : "Balance"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {myLedger.map((tx) => (
                <tr key={tx.id}>
                  <td className="py-2.5 font-mono text-slate-500">{tx.id}</td>
                  <td className="py-2.5 font-mono text-slate-500">{tx.createdAt}</td>
                  <td className="py-2.5">
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold text-[10px]">
                      {tx.txType.replace(/_/g, " ")}
                    </span>
                  </td>
                  <td className="py-2.5 text-slate-800 font-medium">{t(tx.notes)}</td>
                  <td
                    className={`py-2.5 text-end font-bold ${
                      tx.pointsDelta > 0
                        ? "text-emerald-600"
                        : tx.pointsDelta < 0
                        ? "text-red-600"
                        : "text-amber-700"
                    }`}
                  >
                    {tx.pointsDelta > 0 ? `+${tx.pointsDelta}` : tx.pointsDelta}
                  </td>
                  <td className="py-2.5 text-end font-bold text-slate-900">{tx.balanceAfter.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
