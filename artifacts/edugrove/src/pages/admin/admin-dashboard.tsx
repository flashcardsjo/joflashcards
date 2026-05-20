import { useAdminGetStats } from "@workspace/api-client-react";
import { Users, BookOpen, Hash, Star, TrendingUp } from "lucide-react";

export default function AdminDashboard() {
  const { data: stats, isLoading } = useAdminGetStats();

  if (isLoading) return (
    <div className="flex justify-center py-20">
      <div className="w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const cards = [
    { label: "إجمالي الطلاب", value: stats?.totalStudents ?? 0, icon: Users, color: "bg-blue-50 text-blue-700 border-blue-100" },
    { label: "الطلاب النشطون", value: stats?.activeStudents ?? 0, icon: TrendingUp, color: "bg-green-50 text-green-700 border-green-100" },
    { label: "مجموعات البطاقات", value: stats?.totalSets ?? 0, icon: BookOpen, color: "bg-purple-50 text-purple-700 border-purple-100" },
    { label: "الأرقام التسلسلية", value: stats?.totalSerials ?? 0, icon: Hash, color: "bg-amber-50 text-amber-700 border-amber-100" },
    { label: "إجمالي النقاط", value: stats?.totalPoints ?? 0, icon: Star, color: "bg-teal-50 text-teal-700 border-teal-100" },
  ];

  const PLANT_EMOJIS = ["🌰", "🌱", "🌿", "🌳", "🌸"];

  return (
    <div dir="rtl">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">لوحة التقارير</h1>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
        {cards.map((c, i) => (
          <div key={i} className={`rounded-2xl border p-4 flex flex-col gap-2 ${c.color}`}>
            <c.icon className="w-5 h-5" />
            <p className="text-2xl font-bold">{c.value}</p>
            <p className="text-xs opacity-70">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
        <h2 className="font-bold text-gray-800 mb-4">أعلى 10 طلاب</h2>
        {stats?.topStudents?.length === 0 ? (
          <p className="text-gray-400 text-center py-6">لا توجد بيانات بعد</p>
        ) : (
          <div className="space-y-2">
            {stats?.topStudents?.map((s) => (
              <div key={s.userId} className="flex items-center gap-3 py-2 px-3 rounded-xl hover:bg-gray-50">
                <span className="w-6 text-center font-bold text-gray-500 text-sm">{s.rank}</span>
                <span className="text-xl">{PLANT_EMOJIS[s.plantStage]}</span>
                <span className="flex-1 font-medium text-gray-800">{s.name}</span>
                <span className="font-bold text-teal-600 flex items-center gap-1">⭐ {s.points}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
