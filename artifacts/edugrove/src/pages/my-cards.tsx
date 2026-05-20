import { useGetMyPurchases } from "@workspace/api-client-react";
import { Link } from "wouter";
import { BookOpen, Play, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import UmmQaisMap from "@/components/map/umm-qais-map";
import { useGetAllPlants } from "@workspace/api-client-react";

export default function MyCards() {
  const { data: purchases, isLoading } = useGetMyPurchases();
  const { data: plants } = useGetAllPlants();

  return (
    <div className="relative min-h-screen w-full" dir="rtl">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <UmmQaisMap plants={plants || []} interactive={false} />
        <div className="absolute inset-0 bg-background/70 backdrop-blur-sm" />
      </div>
      <div className="relative z-10 p-6 max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold text-foreground mb-2">بطاقاتي</h1>
        <p className="text-muted-foreground mb-8">مجموعات البطاقات التي اقتنيتها</p>

        {isLoading && (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {!isLoading && (!purchases || purchases.length === 0) && (
          <div className="text-center py-20 bg-card/80 backdrop-blur-md rounded-[20px] border border-card-border">
            <BookOpen className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-bold text-card-foreground mb-2">لا توجد بطاقات بعد</h2>
            <p className="text-muted-foreground mb-6">اشتر مجموعات من المتجر وابدأ رحلتك التعليمية</p>
            <Link href="/store">
              <Button className="rounded-xl">تصفح المتجر</Button>
            </Link>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {purchases?.map((p) => (
            <div key={p.setId} className="bg-card/90 backdrop-blur-md border border-card-border rounded-[20px] shadow-lg p-5 flex flex-col gap-3 hover:-translate-y-1 transition-transform">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-primary font-medium">{p.subjectName} › {p.chapterName}</p>
                  <h3 className="text-lg font-bold text-card-foreground mt-1">{p.setName}</h3>
                </div>
                <div className="bg-primary/10 text-primary rounded-full p-2">
                  <BookOpen className="w-5 h-5" />
                </div>
              </div>
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <BookOpen className="w-4 h-4" />
                  {p.cardCount} بطاقة
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {p.purchaseDate ? new Date(p.purchaseDate).toLocaleDateString("ar-JO") : ""}
                </span>
              </div>
              <Link href={`/flip/${p.setId}`}>
                <Button className="w-full rounded-xl mt-1 gap-2">
                  <Play className="w-4 h-4" />
                  ابدأ المراجعة
                </Button>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
