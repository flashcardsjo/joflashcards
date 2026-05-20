import { useAuth } from "@/lib/auth-context";
import { useGetPointsLog, useGetAllPlants } from "@workspace/api-client-react";
import { TrendingUp, Star, Leaf, TreePine } from "lucide-react";
import UmmQaisMap from "@/components/map/umm-qais-map";

const PLANT_STAGES = [
  { stage: 0, label: "بذرة", range: "0-19 نقطة", emoji: "🌰", color: "bg-amber-100 text-amber-800 border-amber-200" },
  { stage: 1, label: "برعم", range: "20-39 نقطة", emoji: "🌱", color: "bg-green-100 text-green-800 border-green-200" },
  { stage: 2, label: "شجرة صغيرة", range: "40-59 نقطة", emoji: "🌿", color: "bg-teal-100 text-teal-800 border-teal-200" },
  { stage: 3, label: "شجرة متوسطة", range: "60-79 نقطة", emoji: "🌳", color: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  { stage: 4, label: "شجرة مزهرة", range: "80+ نقطة", emoji: "🌸", color: "bg-pink-100 text-pink-800 border-pink-200" },
];

function PlantSVG({ stage }: { stage: number }) {
  const colors = ["#8D6E63", "#66BB6A", "#43A047", "#2E7D32", "#E91E8C"];
  const color = colors[stage] || colors[0];
  if (stage === 0) return (
    <svg viewBox="0 0 60 60" className="w-full h-full">
      <ellipse cx="30" cy="45" rx="12" ry="6" fill="#5D4037" />
      <ellipse cx="30" cy="40" rx="8" ry="10" fill={color} />
    </svg>
  );
  if (stage === 1) return (
    <svg viewBox="0 0 60 60" className="w-full h-full">
      <rect x="28" y="30" width="4" height="20" fill="#5D4037" />
      <ellipse cx="30" cy="28" rx="10" ry="14" fill={color} />
    </svg>
  );
  if (stage === 2) return (
    <svg viewBox="0 0 60 60" className="w-full h-full">
      <rect x="27" y="32" width="6" height="22" fill="#5D4037" />
      <ellipse cx="30" cy="25" rx="15" ry="18" fill={color} />
      <ellipse cx="20" cy="32" rx="8" ry="10" fill={color} />
      <ellipse cx="40" cy="32" rx="8" ry="10" fill={color} />
    </svg>
  );
  if (stage === 3) return (
    <svg viewBox="0 0 60 60" className="w-full h-full">
      <rect x="26" y="35" width="8" height="22" fill="#4E342E" />
      <ellipse cx="30" cy="22" rx="18" ry="20" fill={color} />
      <ellipse cx="15" cy="30" rx="12" ry="13" fill={color} />
      <ellipse cx="45" cy="30" rx="12" ry="13" fill={color} />
    </svg>
  );
  return (
    <svg viewBox="0 0 60 60" className="w-full h-full">
      <rect x="26" y="38" width="8" height="20" fill="#3E2723" />
      <ellipse cx="30" cy="18" rx="20" ry="20" fill={color} />
      <ellipse cx="12" cy="28" rx="13" ry="14" fill={color} />
      <ellipse cx="48" cy="28" rx="13" ry="14" fill={color} />
      {[0,1,2,3,4,5].map(i => (
        <circle key={i} cx={18 + i * 5} cy={12 + (i % 2) * 6} r="3" fill="#F48FB1" />
      ))}
    </svg>
  );
}

export default function Progress() {
  const { user } = useAuth();
  const { data: logs, isLoading } = useGetPointsLog();
  const { data: plants } = useGetAllPlants();
  const currentStage = user?.plantStage ?? 0;
  const total = user?.totalPoints ?? 0;

  return (
    <div className="relative min-h-screen w-full" dir="rtl">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <UmmQaisMap plants={plants || []} interactive={false} />
        <div className="absolute inset-0 bg-background/75 backdrop-blur-sm" />
      </div>

      <div className="relative z-10 p-6 max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-foreground mb-2">تقدمي</h1>
        <p className="text-muted-foreground mb-6">شاهد رحلة نموّ نبتتك ومسيرتك التعليمية</p>

        {/* Plant growth timeline */}
        <div className="bg-card/90 backdrop-blur-md border border-card-border rounded-[20px] p-6 mb-6 shadow-lg">
          <h2 className="font-bold text-card-foreground text-lg mb-5 flex items-center gap-2">
            <TreePine className="w-5 h-5 text-primary" />
            مراحل نمو النبتة
          </h2>
          <div className="flex flex-col md:flex-row gap-3">
            {PLANT_STAGES.map((s, i) => (
              <div key={i} className={`flex-1 rounded-[16px] border p-4 flex flex-col items-center gap-2 transition-all ${
                i === currentStage ? "ring-2 ring-primary shadow-md scale-105" : i < currentStage ? "opacity-80" : "opacity-50"
              } ${s.color}`}>
                <div className="w-16 h-16">
                  <PlantSVG stage={i} />
                </div>
                <span className="text-2xl">{s.emoji}</span>
                <p className="font-bold text-sm">{s.label}</p>
                <p className="text-xs opacity-70">{s.range}</p>
                {i === currentStage && <span className="text-xs font-bold bg-white/50 px-2 py-0.5 rounded-full">مرحلتك الحالية</span>}
                {i < currentStage && <span className="text-xs font-bold">✓ مكتملة</span>}
              </div>
            ))}
          </div>
        </div>

        {/* Points summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: "إجمالي النقاط", value: total, icon: Star, color: "text-amber-500" },
            { label: "أيام متواصلة", value: user?.consecutiveDays ?? 0, icon: TrendingUp, color: "text-primary" },
            { label: "مرحلة النبتة", value: `${currentStage + 1}/5`, icon: Leaf, color: "text-secondary" },
            { label: "للمرحلة التالية", value: currentStage < 4 ? `${(currentStage + 1) * 20 - total} نقطة` : "مكتملة!", icon: TreePine, color: "text-teal-500" },
          ].map((card, i) => (
            <div key={i} className="bg-card/90 backdrop-blur-md border border-card-border rounded-[20px] p-4 shadow-md flex flex-col items-center text-center gap-2">
              <card.icon className={`w-6 h-6 ${card.color}`} />
              <p className="text-2xl font-bold text-card-foreground">{card.value}</p>
              <p className="text-xs text-muted-foreground">{card.label}</p>
            </div>
          ))}
        </div>

        {/* Points log */}
        <div className="bg-card/90 backdrop-blur-md border border-card-border rounded-[20px] p-6 shadow-lg">
          <h2 className="font-bold text-card-foreground text-lg mb-4 flex items-center gap-2">
            <Star className="w-5 h-5 text-amber-500" />
            سجل النقاط
          </h2>
          {isLoading ? (
            <div className="flex justify-center py-8"><div className="w-6 h-6 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>
          ) : logs?.length === 0 ? (
            <p className="text-center text-muted-foreground py-6">لا توجد سجلات بعد</p>
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {[...(logs || [])].reverse().map((log) => (
                <div key={log.id} className="flex items-center justify-between py-2 px-3 rounded-xl hover:bg-muted/50 transition-colors">
                  <span className="text-card-foreground text-sm">{log.source}</span>
                  <div className="flex items-center gap-3">
                    <span className={`font-bold text-sm ${log.points > 0 ? "text-secondary" : "text-destructive"}`}>
                      {log.points > 0 ? "+" : ""}{log.points} ⭐
                    </span>
                    <span className="text-xs text-muted-foreground">{log.createdAt ? new Date(log.createdAt).toLocaleDateString("ar-JO") : ""}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
