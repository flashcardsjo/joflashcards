import { useState } from "react";
import {
  useAdminSetDailyChallenge, useGetDailyChallenge,
  useGetSubjects, useGetChapters, useGetCardSets,
  getGetDailyChallengeQueryKey, getGetChaptersQueryKey, getGetCardSetsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Sword, Calendar, ChevronLeft } from "lucide-react";

export default function AdminCompetition() {
  const { data: challenge } = useGetDailyChallenge();
  const { data: subjects } = useGetSubjects();
  const [selSubject, setSelSubject] = useState<number | null>(null);
  const [selChapter, setSelChapter] = useState<number | null>(null);
  const [selSet, setSelSet] = useState<number | null>(null);

  const { data: chapters } = useGetChapters(selSubject ?? 0, {
    query: { enabled: !!selSubject, queryKey: getGetChaptersQueryKey(selSubject ?? 0) },
  });
  const { data: sets } = useGetCardSets(selChapter ?? 0, {
    query: { enabled: !!selChapter, queryKey: getGetCardSetsQueryKey(selChapter ?? 0) },
  });

  const setChallenge = useAdminSetDailyChallenge();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleSet = () => {
    if (!selSet) return;
    setChallenge.mutate({ data: { setId: selSet } }, {
      onSuccess: () => {
        toast({ title: "تم تعيين تحدي اليوم" });
        queryClient.invalidateQueries({ queryKey: getGetDailyChallengeQueryKey() });
      },
      onError: () => toast({ variant: "destructive", title: "فشل تعيين التحدي" }),
    });
  };

  return (
    <div dir="rtl">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">إدارة تحدي اليوم</h1>

      {/* Current challenge */}
      {challenge && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 mb-6">
          <h2 className="font-bold text-amber-800 mb-2 flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            التحدي الحالي
          </h2>
          <div className="flex gap-3 flex-wrap">
            <span className="bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-sm">{challenge.subjectName}</span>
            <span className="bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-sm">{challenge.setName}</span>
            <span className="bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-sm">{challenge.cardCount} بطاقة</span>
            <span className="bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-sm">🗓 {challenge.date}</span>
          </div>
        </div>
      )}

      {/* Set new challenge */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
        <h2 className="font-bold text-gray-700 mb-5 flex items-center gap-2">
          <Sword className="w-5 h-5 text-teal-600" />
          تعيين تحدي جديد
        </h2>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-gray-500">المادة:</span>
            <select
              value={selSubject ?? ""}
              onChange={e => { setSelSubject(Number(e.target.value) || null); setSelChapter(null); setSelSet(null); }}
              className="border border-gray-200 rounded-xl px-3 py-1.5 bg-white text-gray-700"
            >
              <option value="">اختر</option>
              {subjects?.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            {selSubject && (
              <>
                <ChevronLeft className="w-4 h-4 text-gray-400" />
                <select
                  value={selChapter ?? ""}
                  onChange={e => { setSelChapter(Number(e.target.value) || null); setSelSet(null); }}
                  className="border border-gray-200 rounded-xl px-3 py-1.5 bg-white text-gray-700"
                >
                  <option value="">اختر الفصل</option>
                  {chapters?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </>
            )}
            {selChapter && (
              <>
                <ChevronLeft className="w-4 h-4 text-gray-400" />
                <select
                  value={selSet ?? ""}
                  onChange={e => setSelSet(Number(e.target.value) || null)}
                  className="border border-gray-200 rounded-xl px-3 py-1.5 bg-white text-gray-700"
                >
                  <option value="">اختر المجموعة</option>
                  {sets?.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </>
            )}
          </div>

          <Button
            onClick={handleSet}
            disabled={!selSet || setChallenge.isPending}
            className="w-full h-11 bg-teal-600 hover:bg-teal-500 text-white rounded-xl font-bold"
          >
            {setChallenge.isPending ? "جاري التعيين..." : "تعيين كتحدي اليوم"}
          </Button>
        </div>
      </div>
    </div>
  );
}
