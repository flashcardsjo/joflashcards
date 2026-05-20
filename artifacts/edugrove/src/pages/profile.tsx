import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useUpdateProfile, useGetAllPlants, getGetMeQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { User, Mail, Lock, Award } from "lucide-react";
import UmmQaisMap from "@/components/map/umm-qais-map";

const profileSchema = z.object({
  name: z.string().min(2, "الاسم قصير جداً"),
  email: z.string().email("بريد إلكتروني غير صالح"),
  password: z.string().optional(),
});

const PLANT_EMOJIS = ["🌰", "🌱", "🌿", "🌳", "🌸"];
const PLANT_NAMES = ["بذرة", "برعم", "شجرة صغيرة", "شجرة متوسطة", "شجرة مزهرة"];
const BADGE_NAMES: Record<string, string> = {
  gold_medal: "🏅 الميدالية الذهبية (1000 نقطة)",
  quick_mind: "⚡ سريع البديهة",
};

export default function Profile() {
  const { user } = useAuth();
  const { data: plants } = useGetAllPlants();
  const updateProfile = useUpdateProfile();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name ?? "", email: user?.email ?? "", password: "" },
  });

  const onSubmit = (data: any) => {
    const payload: any = { name: data.name, email: data.email };
    if (data.password) payload.password = data.password;
    updateProfile.mutate({ data: payload }, {
      onSuccess: () => {
        toast({ title: "تم التحديث بنجاح" });
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
      },
      onError: () => toast({ variant: "destructive", title: "حدث خطأ", description: "فشل تحديث البيانات" }),
    });
  };

  const badges: string[] = user?.badges ? JSON.parse(user.badges) : [];

  return (
    <div className="relative min-h-screen w-full" dir="rtl">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <UmmQaisMap plants={plants || []} interactive={false} />
        <div className="absolute inset-0 bg-background/75 backdrop-blur-sm" />
      </div>

      <div className="relative z-10 p-6 max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-foreground mb-6">حسابي</h1>

        {/* Plant Card */}
        <div className="bg-card/90 backdrop-blur-md border border-card-border rounded-[20px] p-6 mb-6 shadow-lg flex items-center gap-6">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center text-5xl">
            {PLANT_EMOJIS[user?.plantStage ?? 0]}
          </div>
          <div>
            <h2 className="text-xl font-bold text-card-foreground">{user?.name}</h2>
            <p className="text-muted-foreground text-sm">{user?.email}</p>
            <div className="flex gap-3 mt-2">
              <span className="bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-sm font-medium">⭐ {user?.totalPoints} نقطة</span>
              <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium">
                {PLANT_NAMES[user?.plantStage ?? 0]}
              </span>
            </div>
          </div>
        </div>

        {/* Badges */}
        {badges.length > 0 && (
          <div className="bg-card/90 backdrop-blur-md border border-card-border rounded-[20px] p-5 mb-6 shadow-lg">
            <h2 className="font-bold text-card-foreground mb-3 flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              الأوسمة
            </h2>
            <div className="flex flex-wrap gap-2">
              {badges.map((b) => (
                <span key={b} className="bg-amber-50 border border-amber-200 text-amber-800 px-3 py-1.5 rounded-xl text-sm font-medium">
                  {BADGE_NAMES[b] ?? b}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Edit Form */}
        <div className="bg-card/90 backdrop-blur-md border border-card-border rounded-[20px] p-6 shadow-lg">
          <h2 className="font-bold text-card-foreground mb-5 flex items-center gap-2">
            <User className="w-5 h-5 text-primary" />
            تعديل البيانات
          </h2>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem>
                  <FormLabel>الاسم</FormLabel>
                  <FormControl><Input {...field} className="h-11 bg-background/60" data-testid="input-name" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="email" render={({ field }) => (
                <FormItem>
                  <FormLabel>البريد الإلكتروني</FormLabel>
                  <FormControl><Input type="email" {...field} className="h-11 bg-background/60" data-testid="input-email" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="password" render={({ field }) => (
                <FormItem>
                  <FormLabel>كلمة مرور جديدة (اختياري)</FormLabel>
                  <FormControl><Input type="password" placeholder="اتركه فارغاً لعدم التغيير" {...field} className="h-11 bg-background/60" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <Button type="submit" disabled={updateProfile.isPending} className="w-full h-11 rounded-xl" data-testid="button-save-profile">
                {updateProfile.isPending ? "جاري الحفظ..." : "حفظ التغييرات"}
              </Button>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
}
