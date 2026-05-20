import { useState } from "react";
import { useGetAllSets, useRedeemSerial, getGetMyPurchasesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { ShoppingBag, CheckCircle, Lock, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import UmmQaisMap from "@/components/map/umm-qais-map";
import { useGetAllPlants } from "@workspace/api-client-react";

export default function Store() {
  const { data: sets, isLoading } = useGetAllSets();
  const { data: plants } = useGetAllPlants();
  const redeemMutation = useRedeemSerial();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [serial, setSerial] = useState("");

  const handleRedeem = () => {
    if (!serial.trim()) return;
    redeemMutation.mutate({ data: { serial: serial.trim().toUpperCase() } }, {
      onSuccess: () => {
        toast({ title: "تم فتح المجموعة بنجاح!", description: "أضيفت البطاقات إلى مجموعاتك 🌱" });
        queryClient.invalidateQueries({ queryKey: getGetMyPurchasesQueryKey() });
        setSerial("");
      },
      onError: (err: any) => {
        toast({ variant: "destructive", title: "خطأ", description: err?.data?.error || "رقم تسلسلي غير صالح أو مستخدم مسبقاً" });
      }
    });
  };

  const grouped: Record<string, typeof sets> = {};
  sets?.forEach((s) => {
    const key = s.subjectName || "أخرى";
    if (!grouped[key]) grouped[key] = [];
    grouped[key]!.push(s);
  });

  return (
    <div className="relative min-h-screen w-full" dir="rtl">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <UmmQaisMap plants={plants || []} interactive={false} />
        <div className="absolute inset-0 bg-background/70 backdrop-blur-sm" />
      </div>

      <div className="relative z-10 p-6 max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold text-foreground mb-2">جميع البطاقات</h1>
        <p className="text-muted-foreground mb-6">تصفح المجموعات المتاحة وأدرج رقمك التسلسلي لفتحها</p>

        {/* Serial Input */}
        <div className="bg-card/90 backdrop-blur-md border border-card-border rounded-[20px] p-5 mb-8 shadow-lg">
          <h2 className="font-bold text-card-foreground mb-3 flex items-center gap-2">
            <Lock className="w-5 h-5 text-primary" />
            أدرج رقمك التسلسلي
          </h2>
          <div className="flex gap-3">
            <Input
              value={serial}
              onChange={(e) => setSerial(e.target.value.toUpperCase())}
              placeholder="مثال: A3B-12-05-78-X9Y"
              className="flex-1 text-center tracking-widest font-mono uppercase bg-background/60 h-12 text-lg"
              onKeyDown={(e) => e.key === "Enter" && handleRedeem()}
              data-testid="input-serial"
            />
            <Button onClick={handleRedeem} disabled={redeemMutation.isPending || !serial.trim()} className="h-12 px-6 rounded-xl">
              {redeemMutation.isPending ? "جاري التحقق..." : "فتح"}
            </Button>
          </div>
        </div>

        {isLoading && (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {Object.entries(grouped).map(([subject, subjectSets]) => (
          <div key={subject} className="mb-8">
            <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-primary" />
              {subject}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {subjectSets?.map((s) => (
                <div key={s.id} className={`bg-card/90 backdrop-blur-md border border-card-border rounded-[20px] shadow-lg p-5 flex flex-col gap-3 ${s.isOwned ? "ring-2 ring-primary/40" : ""}`}>
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground">{s.chapterName}</p>
                      <h3 className="text-lg font-bold text-card-foreground">{s.name}</h3>
                    </div>
                    {s.isOwned ? (
                      <CheckCircle className="w-6 h-6 text-primary flex-shrink-0" />
                    ) : (
                      <ShoppingBag className="w-6 h-6 text-muted-foreground flex-shrink-0" />
                    )}
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">{s.cardCount} بطاقة</span>
                    {!s.isOwned && (
                      <span className="font-bold text-secondary">{s.price > 0 ? `${s.price} د.أ` : "مجاني"}</span>
                    )}
                  </div>
                  {s.isOwned ? (
                    <div className="bg-primary/10 text-primary text-center py-2 rounded-xl text-sm font-medium">
                      مملوكة ✓
                    </div>
                  ) : (
                    <div className="bg-muted text-muted-foreground text-center py-2 rounded-xl text-sm">
                      أدرج الرقم التسلسلي لفتحها
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}

        {!isLoading && sets?.length === 0 && (
          <div className="text-center py-20 bg-card/80 backdrop-blur-md rounded-[20px]">
            <ShoppingBag className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">لا توجد مجموعات متاحة حالياً</p>
          </div>
        )}
      </div>
    </div>
  );
}
