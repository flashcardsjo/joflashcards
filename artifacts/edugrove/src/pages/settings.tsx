import { useEffect } from "react";
import { useGetUserSettings, useUpdateUserSettings, useGetAllPlants, getGetUserSettingsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { Settings2 } from "lucide-react";
import UmmQaisMap from "@/components/map/umm-qais-map";

export default function Settings() {
  const { data: settings, isLoading } = useGetUserSettings();
  const { data: plants } = useGetAllPlants();
  const updateSettings = useUpdateUserSettings();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { register, handleSubmit, watch, setValue, reset } = useForm({
    defaultValues: { menuSide: "right", animationIntensity: "medium", defaultCardOpacity: 0.85 },
  });

  useEffect(() => {
    if (settings) reset(settings);
  }, [settings, reset]);

  const opacity = watch("defaultCardOpacity");
  const menuSide = watch("menuSide");
  const anim = watch("animationIntensity");

  const onSubmit = (data: any) => {
    updateSettings.mutate({ data }, {
      onSuccess: () => {
        toast({ title: "تم حفظ الإعدادات" });
        queryClient.invalidateQueries({ queryKey: getGetUserSettingsQueryKey() });
      },
      onError: () => toast({ variant: "destructive", title: "فشل الحفظ" }),
    });
  };

  return (
    <div className="relative min-h-screen w-full" dir="rtl">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <UmmQaisMap plants={plants || []} interactive={false} />
        <div className="absolute inset-0 bg-background/75 backdrop-blur-sm" />
      </div>

      <div className="relative z-10 p-6 max-w-xl mx-auto">
        <h1 className="text-3xl font-bold text-foreground mb-6">الإعدادات</h1>

        {isLoading ? (
          <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Menu Side */}
            <div className="bg-card/90 backdrop-blur-md border border-card-border rounded-[20px] p-5 shadow-lg">
              <h2 className="font-bold text-card-foreground mb-3 flex items-center gap-2">
                <Settings2 className="w-5 h-5 text-primary" />
                جانب القائمة
              </h2>
              <div className="flex gap-3">
                {[["right", "يمين"], ["left", "يسار"]].map(([val, label]) => (
                  <button key={val} type="button" onClick={() => setValue("menuSide", val)}
                    className={`flex-1 py-3 rounded-xl font-medium transition-all ${menuSide === val ? "bg-primary text-primary-foreground shadow-md" : "bg-muted text-muted-foreground"}`}>
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Animation Intensity */}
            <div className="bg-card/90 backdrop-blur-md border border-card-border rounded-[20px] p-5 shadow-lg">
              <h2 className="font-bold text-card-foreground mb-3">شدة الحركات</h2>
              <div className="flex gap-2">
                {[["none", "بدون"], ["low", "خفيف"], ["medium", "متوسط"], ["high", "قوي"]].map(([val, label]) => (
                  <button key={val} type="button" onClick={() => setValue("animationIntensity", val)}
                    className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all ${anim === val ? "bg-primary text-primary-foreground shadow-md" : "bg-muted text-muted-foreground"}`}>
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Card Opacity */}
            <div className="bg-card/90 backdrop-blur-md border border-card-border rounded-[20px] p-5 shadow-lg">
              <h2 className="font-bold text-card-foreground mb-3">شفافية البطاقات الافتراضية</h2>
              <div className="px-2">
                <Slider min={0} max={1} step={0.05} value={[opacity]} onValueChange={([v]) => setValue("defaultCardOpacity", v)} className="mb-3" />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>شفاف كلياً 0%</span>
                  <span className="font-bold text-primary">{Math.round(opacity * 100)}%</span>
                  <span>مغطى 100%</span>
                </div>
              </div>
              {/* Preview */}
              <div className="mt-4 relative h-20 bg-gradient-to-r from-primary to-secondary rounded-xl overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center" style={{ opacity }}>
                  <div className="bg-white text-gray-800 rounded-xl px-4 py-2 font-bold text-sm shadow-lg">معاينة البطاقة</div>
                </div>
              </div>
            </div>

            <Button type="submit" disabled={updateSettings.isPending} className="w-full h-12 rounded-xl text-lg">
              {updateSettings.isPending ? "جاري الحفظ..." : "حفظ الإعدادات"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
