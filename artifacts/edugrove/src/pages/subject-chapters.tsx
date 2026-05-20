import { useParams } from "wouter";
import { useGetChapters, useGetSubjects, useGetAllPlants, getGetChaptersQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { ChevronLeft, BookOpen } from "lucide-react";
import UmmQaisMap from "@/components/map/umm-qais-map";

export default function SubjectChapters() {
  const { id } = useParams<{ id: string }>();
  const subjectId = parseInt(id ?? "0");
  const { data: subjects } = useGetSubjects();
  const { data: chapters, isLoading } = useGetChapters(subjectId, {
    query: { enabled: !!subjectId, queryKey: getGetChaptersQueryKey(subjectId) },
  });
  const { data: plants } = useGetAllPlants();

  const subject = subjects?.find(s => s.id === subjectId);

  return (
    <div className="relative min-h-screen w-full" dir="rtl">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <UmmQaisMap plants={plants || []} interactive={false} />
        <div className="absolute inset-0 bg-background/75 backdrop-blur-sm" />
      </div>

      <div className="relative z-10 p-6 max-w-3xl mx-auto">
        <div className="flex items-center gap-2 mb-6">
          <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors text-sm">الرئيسية</Link>
          <ChevronLeft className="w-4 h-4 text-muted-foreground" />
          <span className="text-foreground font-medium text-sm">{subject?.name}</span>
        </div>

        <h1 className="text-3xl font-bold text-foreground mb-2">{subject?.name}</h1>
        <p className="text-muted-foreground mb-8">اختر الفصل الدراسي</p>

        {isLoading && (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {!isLoading && (!chapters || chapters.length === 0) && (
          <div className="text-center py-20 bg-card/80 backdrop-blur-md rounded-[20px] border border-card-border">
            <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">لا توجد فصول بعد</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {chapters?.map((chapter) => (
            <Link key={chapter.id} href={`/chapters/${chapter.id}/sets`}>
              <div className="bg-card/90 backdrop-blur-md border border-card-border rounded-[20px] shadow-lg p-5 flex items-center gap-4 hover:-translate-y-1 transition-all cursor-pointer group">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20 transition-colors">
                  <BookOpen className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-card-foreground">{chapter.name}</h3>
                  <p className="text-sm text-muted-foreground">{chapter.setCount} مجموعة</p>
                </div>
                <ChevronLeft className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
