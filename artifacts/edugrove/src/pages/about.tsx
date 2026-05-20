import { useGetAllPlants } from "@workspace/api-client-react";
import UmmQaisMap from "@/components/map/umm-qais-map";
import { MapPin, BookOpen, Leaf, Trophy } from "lucide-react";

export default function About() {
  const { data: plants } = useGetAllPlants();

  return (
    <div className="relative min-h-screen w-full" dir="rtl">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <UmmQaisMap plants={plants || []} interactive={false} />
        <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" />
      </div>

      <div className="relative z-10 p-6 max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold text-foreground mb-2">من نحن</h1>
        <p className="text-muted-foreground mb-8">قصة إيدوغروف وفكرة أم قيس</p>

        <div className="space-y-5">
          <div className="bg-card/90 backdrop-blur-md border border-card-border rounded-[20px] p-6 shadow-lg">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                <MapPin className="w-5 h-5 text-primary" />
              </div>
              <h2 className="text-xl font-bold text-card-foreground">موقع أم قيس</h2>
            </div>
            <p className="text-muted-foreground leading-relaxed">
              أم قيس (جدارا القديمة) هي مدينة أثرية رومانية تقع في شمال الأردن، تشرف على مرتفعات الجولان وبحيرة طبريا. 
              تُعدّ من أجمل المواقع الأثرية في المنطقة بأعمدتها الرومانية وبيوتها البازلتية السوداء والمشاهد الطبيعية الخلابة.
              استوحينا من روح هذا المكان مفهوم النمو والتعلم - تماماً كالأشجار التي صمدت هناك آلاف السنين.
            </p>
          </div>

          <div className="bg-card/90 backdrop-blur-md border border-card-border rounded-[20px] p-6 shadow-lg">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-secondary/10 rounded-full flex items-center justify-center">
                <Leaf className="w-5 h-5 text-secondary" />
              </div>
              <h2 className="text-xl font-bold text-card-foreground">فكرة إيدوغروف</h2>
            </div>
            <p className="text-muted-foreground leading-relaxed">
              إيدوغروف (EduGrove) هي منصة تعليمية تفاعلية تجمع بين متعة التعلم وعالم أم قيس الساحر. 
              فكرتنا الأساسية: كل طالب يزرع نبتة على خريطة أم قيس، وتنمو هذه النبتة مع كل بطاقة تعليمية يراجعها.
              التعلم هنا ليس مجرد حفظ معلومات، بل رحلة نمو حقيقية تظهر أمامك على الخريطة.
            </p>
          </div>

          <div className="bg-card/90 backdrop-blur-md border border-card-border rounded-[20px] p-6 shadow-lg">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-accent/10 rounded-full flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-accent" />
              </div>
              <h2 className="text-xl font-bold text-card-foreground">البطاقات التعليمية</h2>
            </div>
            <p className="text-muted-foreground leading-relaxed">
              نستخدم نظام البطاقات التعليمية المستوحى من طريقة Flashcards المعروفة علمياً بفاعليتها في الحفظ والمراجعة.
              البطاقات متوفرة في مواد: التاريخ، التربية الإسلامية، اللغة العربية، واللغة الإنجليزية.
              يمكن لكل طالب الحصول على أرقام تسلسلية لفتح مجموعات البطاقات والبدء في التعلم.
            </p>
          </div>

          <div className="bg-card/90 backdrop-blur-md border border-card-border rounded-[20px] p-6 shadow-lg">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-amber-500/10 rounded-full flex items-center justify-center">
                <Trophy className="w-5 h-5 text-amber-500" />
              </div>
              <h2 className="text-xl font-bold text-card-foreground">المنافسات والإنجازات</h2>
            </div>
            <p className="text-muted-foreground leading-relaxed">
              يتنافس الطلاب يومياً في تحدي اليوم ويحصلون على أوسمة ومكافآت خاصة.
              أعلى 3 طلاب يومياً يحصلون على نقاط مكافأة إضافية، ومن يصل إلى 1000 نقطة يحصل على الميدالية الذهبية.
              الهدف ليس فقط التعلم، بل بناء عادة يومية ممتعة من المراجعة والتطور المستمر.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
