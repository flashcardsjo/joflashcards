import { useParams } from "wouter";
import { useGetCardSets, useGetAllPlants, getGetCardSetsQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { ChevronLeft, BookOpen, Lock, CheckCircle, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import UmmQaisMap from "@/components/map/umm-qais-map";

export default function ChapterSets() {
  const { id } = useParams<{ id: string }>();
  const chapterId = parseInt(id ?? "0");
  const { data: sets, isLoading } = useGetCardSets(chapterId, {
    query: { enabled: !!chapterId, queryKey: getGetCardSetsQueryKey(chapterId) },
  });
  const { data: plants } = useGetAllPlants();

  return (
    <div className="relative min-h-screen w-full" dir="rtl">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <UmmQaisMap plants={plants || []} interactive={false} />
        <div className="absolute inset-0 bg-background/75 backdrop-blur-sm" />
      </div>

      <div className="relative z-10 p-6 max-w-3xl mx-auto">
        <div className="flex items-center gap-2 mb-6">
          <span className="text-muted-foreground hover:text-foreground text-sm cursor-pointer" onClick={() => history.back()}>الفصل</span>
          <ChevronLeft className="w-4 h-4 text-muted-foreground" />
          <span className="text-foreground font-medium text-sm">المجموعات</span>
        </div>

        <h1 className="text-3xl font-bold text-foreground mb-8">مجموعات البطاقات</h1>

        {isLoading && (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {!isLoading && (!sets || sets.length === 0) && (
          <div className="text-center py-20 bg-card/80 backdrop-blur-md rounded-[20px] border border-card-border">
            <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">لا توجد مجموعات بعد</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sets?.map((set) => (
            <div key={set.id} className={`bg-card/90 backdrop-blur-md border border-card-border rounded-[20px] shadow-lg p-5 flex flex-col gap-3 ${set.isOwned ? "ring-2 ring-primary/30" : ""}`}>
              <div className="flex items-start justify-between">
                <h3 className="text-lg font-bold text-card-foreground">{set.name}</h3>
                {set.isOwned ? <CheckCircle className="w-5 h-5 text-primary flex-shrink-0" /> : <Lock className="w-5 h-5 text-muted-foreground flex-shrink-0" />}
              </div>
              <p className="text-sm text-muted-foreground">{set.cardCount} بطاقة</p>
              {set.price > 0 && !set.isOwned && (
                <p className="text-sm font-bold text-secondary">{set.price} د.أ</p>
              )}
              {set.isOwned ? (
                <Link href={`/flip/${set.id}`}>
                  <Button className="w-full rounded-xl gap-2">
                    <Play className="w-4 h-4" />
                    ابدأ المراجعة
                  </Button>
                </Link>
              ) : (
                <Link href="/store">
                  <Button variant="outline" className="w-full rounded-xl gap-2">
                    <Lock className="w-4 h-4" />
                    احصل على الرقم التسلسلي
                  </Button>
                </Link>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
