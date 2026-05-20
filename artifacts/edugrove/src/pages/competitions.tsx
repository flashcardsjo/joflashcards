import { useState } from "react";
import { useGetDailyChallenge, useGetDailyLeaderboard, useGetMonthlyLeaderboard, useGetAllTimeLeaderboard, useGetAllPlants } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Trophy, Star, Calendar, Sword } from "lucide-react";
import { Button } from "@/components/ui/button";
import UmmQaisMap from "@/components/map/umm-qais-map";

type Tab = "daily" | "monthly" | "alltime";

function PlantIcon({ stage }: { stage: number }) {
  const emojis = ["🌰", "🌱", "🌿", "🌳", "🌸"];
  return <span className="text-xl">{emojis[stage] || "🌰"}</span>;
}

export default function Competitions() {
  const [tab, setTab] = useState<Tab>("daily");
  const { data: challenge, isLoading: challengeLoading } = useGetDailyChallenge();
  const { data: daily } = useGetDailyLeaderboard();
  const { data: monthly } = useGetMonthlyLeaderboard();
  const { data: alltime } = useGetAllTimeLeaderboard();
  const { data: plants } = useGetAllPlants();

  const leaderboard = tab === "daily" ? daily : tab === "monthly" ? monthly : alltime;

  return (
    <div className="relative min-h-screen w-full" dir="rtl">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <UmmQaisMap plants={plants || []} interactive={false} />
        <div className="absolute inset-0 bg-background/75 backdrop-blur-sm" />
      </div>

      <div className="relative z-10 p-6 max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-foreground mb-2">المنافسات</h1>
        <p className="text-muted-foreground mb-6">تنافس مع زملائك واحصل على أعلى النقاط</p>

        {/* Daily Challenge */}
        <div className="bg-card/90 backdrop-blur-md border border-card-border rounded-[20px] p-6 mb-6 shadow-lg">
          <h2 className="font-bold text-card-foreground text-lg mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            تحدي اليوم
          </h2>
          {challengeLoading ? (
            <div className="flex justify-center py-6"><div className="w-6 h-6 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>
          ) : !challenge ? (
            <div className="text-center py-8 text-muted-foreground">
              <Sword className="w-12 h-12 mx-auto mb-3 opacity-40" />
              <p>لا يوجد تحدي اليوم</p>
            </div>
          ) : (
            <div className="flex flex-col md:flex-row items-center gap-4">
              <div className="flex-1">
                <p className="text-sm text-primary font-medium">{challenge.subjectName}</p>
                <h3 className="text-xl font-bold text-card-foreground mt-1">{challenge.setName}</h3>
                <p className="text-muted-foreground mt-1">{challenge.cardCount} بطاقة</p>
                <p className="text-sm text-muted-foreground mt-1">🗓 {challenge.date}</p>
              </div>
              <Link href={`/flip/${challenge.setId}`}>
                <Button className="gap-2 px-6 py-3 rounded-xl text-lg">
                  <Sword className="w-5 h-5" />
                  شارك الآن
                </Button>
              </Link>
            </div>
          )}
        </div>

        {/* Leaderboard */}
        <div className="bg-card/90 backdrop-blur-md border border-card-border rounded-[20px] p-6 shadow-lg">
          <h2 className="font-bold text-card-foreground text-lg mb-4 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500" />
            لوحة الصدارة
          </h2>
          <div className="flex gap-2 mb-6">
            {([["daily","اليوم"], ["monthly","هذا الشهر"], ["alltime","كل الوقت"]] as [Tab, string][]).map(([key, label]) => (
              <button key={key} onClick={() => setTab(key)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${tab === key ? "bg-primary text-primary-foreground shadow-md" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}>
                {label}
              </button>
            ))}
          </div>

          {!leaderboard || leaderboard.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">لا توجد بيانات بعد</p>
          ) : (
            <div className="space-y-3">
              {leaderboard.map((entry, idx) => (
                <div key={entry.userId} className={`flex items-center gap-3 p-3 rounded-[14px] ${idx === 0 ? "bg-amber-50 border border-amber-200" : idx === 1 ? "bg-gray-50 border border-gray-200" : idx === 2 ? "bg-orange-50 border border-orange-200" : "bg-muted/30"}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${idx === 0 ? "bg-amber-400 text-white" : idx === 1 ? "bg-gray-400 text-white" : idx === 2 ? "bg-orange-400 text-white" : "bg-muted text-muted-foreground"}`}>
                    {entry.rank}
                  </div>
                  <PlantIcon stage={entry.plantStage} />
                  <div className="flex-1">
                    <p className="font-bold text-card-foreground">{entry.name}</p>
                    {entry.badges && JSON.parse(entry.badges || "[]").includes("gold_medal") && (
                      <p className="text-xs text-amber-600">🏅 ميدالية ذهبية</p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-primary flex items-center gap-1">
                      <Star className="w-4 h-4 text-amber-500" />
                      {entry.points}
                    </p>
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
