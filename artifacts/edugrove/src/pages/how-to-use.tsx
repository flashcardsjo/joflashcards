import { useGetAllPlants } from "@workspace/api-client-react";
import UmmQaisMap from "@/components/map/umm-qais-map";
import { Key, BookOpen, Sliders, Star, Sprout } from "lucide-react";

const steps = [
  {
    icon: Sprout,
    color: "bg-green-100 text-green-700",
    title: "1. سجّل وازرع نبتتك",
    desc: "بعد التسجيل، ستطلب منك المنصة اختيار مكان على خريطة أم قيس لزرع نبتتك الخاصة. انقر على أي موقع في الخريطة لتبدأ رحلتك.",
  },
  {
    icon: Key,
    color: "bg-blue-100 text-blue-700",
    title: "2. احصل على الرقم التسلسلي",
    desc: "تواصل مع المعلم أو المنصة للحصول على الرقم التسلسلي الخاص بمجموعة البطاقات التي تريدها. الرقم بصيغة: A3B-12-05-78-X9Y",
  },
  {
    icon: BookOpen,
    color: "bg-purple-100 text-purple-700",
    title: "3. أدرج الرقم وافتح البطاقات",
    desc: 'توجه إلى صفحة "جميع البطاقات"، أدرج رقمك التسلسلي في حقل الإدخال واضغط "فتح". ستُضاف المجموعة فوراً إلى بطاقاتك.',
  },
  {
    icon: Sliders,
    color: "bg-teal-100 text-teal-700",
    title: "4. استخدم شريط الشفافية",
    desc: 'في صفحة التقليب، يوجد شريط تمرير للتحكم بشفافية البطاقة. اخفض الشفافية لترى الخريطة خلف البطاقة، ما يساعد على التركيز والاسترخاء.',
  },
  {
    icon: Star,
    color: "bg-amber-100 text-amber-700",
    title: "5. اجمع النقاط ونمّ نبتتك",
    desc: "كل إجابة صحيحة = +2 نقطة. إنهاء مجموعة = +5 نقاط إضافية. الفوز بتحدي اليوم = +3 نقاط. 5 أيام متواصلة = +10 نقاط مكافأة!",
  },
];

export default function HowToUse() {
  const { data: plants } = useGetAllPlants();

  return (
    <div className="relative min-h-screen w-full" dir="rtl">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <UmmQaisMap plants={plants || []} interactive={false} />
        <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" />
      </div>

      <div className="relative z-10 p-6 max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold text-foreground mb-2">كيفية الاستخدام</h1>
        <p className="text-muted-foreground mb-8">دليلك لبدء رحلتك التعليمية مع إيدوغروف</p>

        <div className="space-y-4">
          {steps.map((step, i) => (
            <div key={i} className="bg-card/90 backdrop-blur-md border border-card-border rounded-[20px] p-5 shadow-lg flex gap-4 items-start hover:-translate-y-0.5 transition-transform">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${step.color}`}>
                <step.icon className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-bold text-card-foreground mb-1">{step.title}</h2>
                <p className="text-muted-foreground text-sm leading-relaxed">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Transparency tip */}
        <div className="mt-6 bg-primary/10 border border-primary/20 rounded-[20px] p-5">
          <h2 className="font-bold text-primary mb-2">💡 نصيحة: شريط الشفافية</h2>
          <p className="text-foreground/80 text-sm leading-relaxed">
            شريط الشفافية الموجود في صفحة التقليب يتيح لك التحكم بمقدار ظهور الخريطة خلف البطاقة.
            عند الضبط على 50%، يمكنك رؤية النبتة والخريطة خلف البطاقة بوضوح.
            هذا يساعد الدماغ على ربط المعلومة بالبيئة المحيطة، مما يحسّن الحفظ والاستيعاب.
          </p>
        </div>

        {/* Points table */}
        <div className="mt-5 bg-card/90 backdrop-blur-md border border-card-border rounded-[20px] p-5 shadow-lg">
          <h2 className="font-bold text-card-foreground mb-4">نظام النقاط</h2>
          <div className="space-y-2">
            {[
              ["مراجعة بطاقة صحيحة", "+2 نقطة"],
              ["إنهاء مجموعة بطاقات كاملة", "+5 نقاط"],
              ["الفوز بتحدي اليوم", "+3 نقاط"],
              ["5 أيام تسجيل دخول متواصلة", "+10 نقاط"],
              ["الوصول إلى 1000 نقطة", "🏅 ميدالية ذهبية"],
            ].map(([action, reward]) => (
              <div key={action} className="flex justify-between items-center py-2 px-3 rounded-xl bg-muted/40">
                <span className="text-sm text-card-foreground">{action}</span>
                <span className="font-bold text-primary text-sm">{reward}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
