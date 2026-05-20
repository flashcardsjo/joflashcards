import { useState } from "react";
import {
  useAdminGetSerials, useGenerateSerial, useAdminDisableSerial,
  getAdminGetSerialsQueryKey,
  useGetSubjects, useGetChapters, useGetCardSets,
  getGetChaptersQueryKey, getGetCardSetsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Hash, Plus, XCircle, Copy, Check, ChevronLeft } from "lucide-react";

export default function AdminSerials() {
  const { data: serials, isLoading } = useAdminGetSerials();
  const { data: subjects } = useGetSubjects();
  const generateSerial = useGenerateSerial();
  const disableSerial = useAdminDisableSerial();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [selSubject, setSelSubject] = useState<number | null>(null);
  const [selChapter, setSelChapter] = useState<number | null>(null);
  const [selSet, setSelSet] = useState<number | null>(null);
  const [targetUserId, setTargetUserId] = useState<number>(2);
  const [copied, setCopied] = useState<string | null>(null);

  const { data: chapters } = useGetChapters(selSubject ?? 0, {
    query: { enabled: !!selSubject, queryKey: getGetChaptersQueryKey(selSubject ?? 0) },
  });
  const { data: sets } = useGetCardSets(selChapter ?? 0, {
    query: { enabled: !!selChapter, queryKey: getGetCardSetsQueryKey(selChapter ?? 0) },
  });

  const handleGenerate = () => {
    if (!selSet) return;
    generateSerial.mutate({ data: { setId: selSet, userId: targetUserId } }, {
      onSuccess: (data: any) => {
        toast({ title: `تم توليد الرقم: ${data.serial}` });
        queryClient.invalidateQueries({ queryKey: getAdminGetSerialsQueryKey() });
      },
      onError: () => toast({ variant: "destructive", title: "فشل التوليد" }),
    });
  };

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(code);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleDisable = (id: number) => {
    if (!confirm("تعطيل هذا الرقم التسلسلي؟")) return;
    disableSerial.mutate({ id }, {
      onSuccess: () => {
        toast({ title: "تم تعطيل الرقم" });
        queryClient.invalidateQueries({ queryKey: getAdminGetSerialsQueryKey() });
      },
    });
  };

  return (
    <div dir="rtl">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">إدارة الأرقام التسلسلية</h1>

      {/* Generator */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 mb-6">
        <h2 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
          <Plus className="w-5 h-5 text-teal-600" />
          توليد رقم جديد
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
          <div>
            <label className="text-xs text-gray-500 block mb-1">معرّف الطالب (ID)</label>
            <input
              type="number" min={1} value={targetUserId}
              onChange={e => setTargetUserId(parseInt(e.target.value) || 2)}
              className="w-full h-10 border border-gray-200 rounded-xl px-3 text-sm bg-white"
              placeholder="رقم الطالب"
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm mb-3">
          <select
            value={selSubject ?? ""}
            onChange={e => { setSelSubject(Number(e.target.value) || null); setSelChapter(null); setSelSet(null); }}
            className="border border-gray-200 rounded-xl px-3 py-1.5 bg-white text-gray-700 h-10"
          >
            <option value="">اختر المادة</option>
            {subjects?.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          {selSubject && (
            <>
              <ChevronLeft className="w-4 h-4 text-gray-300" />
              <select
                value={selChapter ?? ""}
                onChange={e => { setSelChapter(Number(e.target.value) || null); setSelSet(null); }}
                className="border border-gray-200 rounded-xl px-3 py-1.5 bg-white text-gray-700 h-10"
              >
                <option value="">اختر الفصل</option>
                {chapters?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </>
          )}
          {selChapter && (
            <>
              <ChevronLeft className="w-4 h-4 text-gray-300" />
              <select
                value={selSet ?? ""}
                onChange={e => setSelSet(Number(e.target.value) || null)}
                className="border border-gray-200 rounded-xl px-3 py-1.5 bg-white text-gray-700 h-10"
              >
                <option value="">اختر المجموعة</option>
                {sets?.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </>
          )}
          <Button
            onClick={handleGenerate}
            disabled={!selSet || generateSerial.isPending}
            className="h-10 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-sm"
          >
            {generateSerial.isPending ? "..." : "توليد"}
          </Button>
        </div>
      </div>

      {/* Serials Table */}
      {isLoading ? (
        <div className="flex justify-center py-16">
          <div className="w-7 h-7 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="py-3 px-4 text-right font-medium text-gray-600">الكود</th>
                  <th className="py-3 px-4 text-right font-medium text-gray-600">المجموعة</th>
                  <th className="py-3 px-4 text-center font-medium text-gray-600">الحالة</th>
                  <th className="py-3 px-4 text-center font-medium text-gray-600">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {(serials as any[])?.map((s: any) => (
                  <tr key={s.id} className="hover:bg-gray-50">
                    <td className="py-3 px-4 font-mono font-bold text-gray-800 tracking-wider">
                      {s.serialNumber ?? s.code ?? "—"}
                    </td>
                    <td className="py-3 px-4 text-gray-600">{s.setName ?? "—"}</td>
                    <td className="py-3 px-4 text-center">
                      {s.isRedeemed || s.isUsed ? (
                        <span className="bg-red-50 text-red-600 px-2 py-0.5 rounded-full text-xs font-medium">مستخدم</span>
                      ) : !s.isActive ? (
                        <span className="bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full text-xs font-medium">معطّل</span>
                      ) : (
                        <span className="bg-green-50 text-green-600 px-2 py-0.5 rounded-full text-xs font-medium">متاح</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-center gap-2">
                        <Button
                          size="sm" variant="ghost"
                          onClick={() => handleCopy(s.serialNumber ?? s.code ?? "")}
                          className="h-7 px-2 text-blue-600 hover:bg-blue-50"
                        >
                          {copied === (s.serialNumber ?? s.code)
                            ? <Check className="w-4 h-4 text-green-500" />
                            : <Copy className="w-4 h-4" />}
                        </Button>
                        {s.isActive && !s.isRedeemed && !s.isUsed && (
                          <Button
                            size="sm" variant="ghost"
                            onClick={() => handleDisable(s.id)}
                            className="h-7 px-2 text-red-500 hover:bg-red-50"
                          >
                            <XCircle className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {(!serials || (serials as any[]).length === 0) && (
              <div className="text-center py-12 text-gray-400">
                <Hash className="w-10 h-10 mx-auto mb-3 opacity-40" />
                <p>لا توجد أرقام تسلسلية بعد</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
