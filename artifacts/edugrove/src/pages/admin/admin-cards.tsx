import { useState } from "react";
import {
  useGetSubjects, useGetChapters, useGetCardSets, useGetCards,
  useCreateCardSet, useCreateChapter, useBulkCreateCards,
  useAdminDeleteSet, useAdminDeleteChapter,
  getGetCardSetsQueryKey, getGetCardsQueryKey, getGetChaptersQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Trash2, BookOpen, ChevronLeft, X } from "lucide-react";

type Mode = "none" | "addCard" | "addSet" | "addChapter";

export default function AdminCards() {
  const { data: subjects } = useGetSubjects();
  const [selSubject, setSelSubject] = useState<number | null>(null);
  const [selChapter, setSelChapter] = useState<number | null>(null);
  const [selSet, setSelSet] = useState<number | null>(null);
  const [mode, setMode] = useState<Mode>("none");
  const [bulkText, setBulkText] = useState("");
  const [newName, setNewName] = useState("");
  const [newPrice, setNewPrice] = useState(0);

  const { data: chapters } = useGetChapters(selSubject ?? 0, {
    query: { enabled: !!selSubject, queryKey: getGetChaptersQueryKey(selSubject ?? 0) },
  });
  const { data: sets } = useGetCardSets(selChapter ?? 0, {
    query: { enabled: !!selChapter, queryKey: getGetCardSetsQueryKey(selChapter ?? 0) },
  });
  const { data: cards } = useGetCards(selSet ?? 0, {
    query: { enabled: !!selSet, queryKey: getGetCardsQueryKey(selSet ?? 0) },
  });

  const createSet = useCreateCardSet();
  const createChapter = useCreateChapter();
  const bulkCreate = useBulkCreateCards();
  const deleteSet = useAdminDeleteSet();
  const deleteChapter = useAdminDeleteChapter();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleAddBulkCards = () => {
    if (!selSet || !bulkText.trim()) return;
    bulkCreate.mutate(
      { setId: selSet, data: { rawText: bulkText, cardType: "flip" } },
      {
        onSuccess: (res: any) => {
          toast({ title: `تمت إضافة ${Array.isArray(res) ? res.length : (res?.count ?? "عدة")} بطاقات` });
          queryClient.invalidateQueries({ queryKey: getGetCardsQueryKey(selSet) });
          setBulkText(""); setMode("none");
        },
        onError: () => toast({ variant: "destructive", title: "فشلت الإضافة" }),
      }
    );
  };

  const handleAddSet = () => {
    if (!selChapter || !newName) return;
    createSet.mutate(
      { chapterId: selChapter, data: { name: newName, price: newPrice } },
      {
        onSuccess: () => {
          toast({ title: "تمت إضافة المجموعة" });
          queryClient.invalidateQueries({ queryKey: getGetCardSetsQueryKey(selChapter) });
          setNewName(""); setNewPrice(0); setMode("none");
        },
      }
    );
  };

  const handleAddChapter = () => {
    if (!selSubject || !newName) return;
    createChapter.mutate(
      { subjectId: selSubject, data: { name: newName } },
      {
        onSuccess: () => {
          toast({ title: "تمت إضافة الفصل" });
          queryClient.invalidateQueries({ queryKey: getGetChaptersQueryKey(selSubject) });
          setNewName(""); setMode("none");
        },
      }
    );
  };

  const handleDeleteSet = (id: number) => {
    if (!confirm("حذف هذه المجموعة وكل بطاقاتها؟")) return;
    deleteSet.mutate({ id }, {
      onSuccess: () => {
        toast({ title: "تم الحذف" });
        queryClient.invalidateQueries({ queryKey: getGetCardSetsQueryKey(selChapter!) });
        if (selSet === id) setSelSet(null);
      },
    });
  };

  const handleDeleteChapter = (id: number) => {
    if (!confirm("حذف هذا الفصل وكل مجموعاته؟")) return;
    deleteChapter.mutate({ id }, {
      onSuccess: () => {
        toast({ title: "تم الحذف" });
        queryClient.invalidateQueries({ queryKey: getGetChaptersQueryKey(selSubject!) });
        if (selChapter === id) setSelChapter(null);
      },
    });
  };

  return (
    <div dir="rtl">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">إدارة البطاقات والمجموعات</h1>

      {/* Navigation */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-4 mb-4 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-gray-500 font-medium">المادة:</span>
        <select
          value={selSubject ?? ""}
          onChange={e => { setSelSubject(Number(e.target.value) || null); setSelChapter(null); setSelSet(null); setMode("none"); }}
          className="border border-gray-200 rounded-xl px-3 py-1.5 bg-white text-gray-700"
        >
          <option value="">اختر المادة</option>
          {subjects?.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>

        {selSubject && (
          <>
            <ChevronLeft className="w-4 h-4 text-gray-300" />
            <select
              value={selChapter ?? ""}
              onChange={e => { setSelChapter(Number(e.target.value) || null); setSelSet(null); setMode("none"); }}
              className="border border-gray-200 rounded-xl px-3 py-1.5 bg-white text-gray-700"
            >
              <option value="">اختر الفصل</option>
              {chapters?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            {selChapter && (
              <Button size="sm" variant="ghost" onClick={() => handleDeleteChapter(selChapter)} className="h-7 text-red-400 hover:bg-red-50">
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            )}
            <Button size="sm" variant="outline" onClick={() => { setMode("addChapter"); setNewName(""); }} className="h-7 text-xs gap-1">
              <Plus className="w-3 h-3" />فصل
            </Button>
          </>
        )}

        {selChapter && (
          <>
            <ChevronLeft className="w-4 h-4 text-gray-300" />
            <select
              value={selSet ?? ""}
              onChange={e => { setSelSet(Number(e.target.value) || null); setMode("none"); }}
              className="border border-gray-200 rounded-xl px-3 py-1.5 bg-white text-gray-700"
            >
              <option value="">اختر المجموعة</option>
              {sets?.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            {selSet && (
              <Button size="sm" variant="ghost" onClick={() => handleDeleteSet(selSet)} className="h-7 text-red-400 hover:bg-red-50">
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            )}
            <Button size="sm" variant="outline" onClick={() => { setMode("addSet"); setNewName(""); setNewPrice(0); }} className="h-7 text-xs gap-1">
              <Plus className="w-3 h-3" />مجموعة
            </Button>
          </>
        )}
      </div>

      {/* Add Chapter panel */}
      {mode === "addChapter" && (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 mb-4 flex gap-3 items-end">
          <div className="flex-1">
            <label className="text-sm font-medium text-blue-700 block mb-1">اسم الفصل</label>
            <Input value={newName} onChange={e => setNewName(e.target.value)} className="h-9" placeholder="مثال: الفصل الأول" />
          </div>
          <Button size="sm" onClick={handleAddChapter} disabled={createChapter.isPending} className="h-9 bg-blue-600 hover:bg-blue-500">حفظ</Button>
          <Button size="sm" variant="ghost" onClick={() => setMode("none")} className="h-9"><X className="w-4 h-4" /></Button>
        </div>
      )}

      {/* Add Set panel */}
      {mode === "addSet" && (
        <div className="bg-teal-50 border border-teal-200 rounded-2xl p-4 mb-4 flex gap-3 items-end">
          <div className="flex-1">
            <label className="text-sm font-medium text-teal-700 block mb-1">اسم المجموعة</label>
            <Input value={newName} onChange={e => setNewName(e.target.value)} className="h-9" />
          </div>
          <div className="w-28">
            <label className="text-sm font-medium text-teal-700 block mb-1">السعر (د.أ)</label>
            <Input type="number" min={0} value={newPrice} onChange={e => setNewPrice(Number(e.target.value))} className="h-9" />
          </div>
          <Button size="sm" onClick={handleAddSet} disabled={createSet.isPending} className="h-9 bg-teal-600 hover:bg-teal-500">حفظ</Button>
          <Button size="sm" variant="ghost" onClick={() => setMode("none")} className="h-9"><X className="w-4 h-4" /></Button>
        </div>
      )}

      {/* Cards Panel */}
      {selSet && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-700 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-teal-600" />
              البطاقات ({cards?.length ?? 0})
            </h2>
            <Button size="sm" onClick={() => setMode(mode === "addCard" ? "none" : "addCard")} className="bg-teal-600 hover:bg-teal-500 gap-1">
              <Plus className="w-4 h-4" />
              إضافة بطاقات
            </Button>
          </div>

          {mode === "addCard" && (
            <div className="bg-gray-50 rounded-xl p-4 mb-4 space-y-3">
              <p className="text-sm text-gray-500 font-medium">أدخل البطاقات بالصيغة: <code className="bg-gray-200 px-1 rounded">السؤال TAB الجواب</code> (سطر لكل بطاقة)</p>
              <textarea
                value={bulkText}
                onChange={e => setBulkText(e.target.value)}
                className="w-full h-32 border border-gray-200 rounded-xl p-3 text-sm font-mono resize-none"
                placeholder={"ما عاصمة الأردن\tعمّان\nمن بنى البتراء\tالأنباط"}
              />
              <div className="flex gap-2">
                <Button size="sm" onClick={handleAddBulkCards} disabled={bulkCreate.isPending || !bulkText.trim()} className="bg-teal-600 hover:bg-teal-500">
                  {bulkCreate.isPending ? "جاري الإضافة..." : "إضافة"}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setMode("none")}><X className="w-4 h-4" /></Button>
              </div>
            </div>
          )}

          <div className="space-y-2 max-h-96 overflow-y-auto">
            {cards?.map((card) => (
              <div key={card.id} className="border border-gray-100 rounded-xl p-3 hover:bg-gray-50 flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-800 text-sm">{card.frontText}</p>
                  <p className="text-gray-400 text-xs mt-0.5 truncate">{card.backText}</p>
                </div>
              </div>
            ))}
            {cards?.length === 0 && <p className="text-center text-gray-400 py-6">لا توجد بطاقات بعد</p>}
          </div>
        </div>
      )}

      {!selSubject && (
        <div className="text-center py-20 text-gray-400">
          <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-40" />
          <p>اختر مادة دراسية للبدء</p>
        </div>
      )}
    </div>
  );
}
