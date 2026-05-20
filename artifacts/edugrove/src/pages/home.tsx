import { useAuth } from "@/lib/auth-context";
import UmmQaisMap from "@/components/map/umm-qais-map";
import { useGetAllPlants, useGetSubjects, useUpdatePlantPosition } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function Home() {
  const { user } = useAuth();
  const { data: plants } = useGetAllPlants();
  const { data: subjects } = useGetSubjects();
  const updatePlant = useUpdatePlantPosition();
  
  const [showPlacementModal, setShowPlacementModal] = useState(false);
  
  useEffect(() => {
    if (user && user.plantX === null) {
      setShowPlacementModal(true);
    }
  }, [user]);

  const handleMapClick = (x: number, y: number) => {
    if (user && user.plantX === null) {
      updatePlant.mutate({ data: { plantX: x, plantY: y } }, {
        onSuccess: () => {
          setShowPlacementModal(false);
        }
      });
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col items-center">
      <div className="absolute inset-0 z-0">
        <UmmQaisMap plants={plants || []} onMapClick={handleMapClick} interactive={user?.plantX === null} />
      </div>
      
      <div className="relative z-10 w-full max-w-5xl mx-auto px-4 pt-8 mt-auto mb-16">
        <h2 className="text-3xl font-serif font-bold text-white mb-6 drop-shadow-md">ماذا تود أن تتعلم اليوم؟</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {subjects?.map((subject) => (
            <Link key={subject.id} href={`/subjects/${subject.id}/chapters`}>
              <div className="bg-card/90 hover:bg-card border-card-border backdrop-blur-md p-6 rounded-[20px] shadow-lg transition-all hover:-translate-y-1 cursor-pointer">
                {subject.imageUrl && (
                  <div className="w-full h-32 rounded-xl mb-4 overflow-hidden">
                    <img src={subject.imageUrl} alt={subject.name} className="w-full h-full object-cover" />
                  </div>
                )}
                <h3 className="text-xl font-bold text-card-foreground mb-2">{subject.name}</h3>
                <p className="text-muted-foreground">{subject.chapterCount} فصول</p>
              </div>
            </Link>
          ))}
          
          {(!subjects || subjects.length === 0) && (
            <div className="col-span-full text-center p-8 bg-card/80 backdrop-blur-md rounded-[20px]">
              <p className="text-muted-foreground">لا توجد مواد متاحة حالياً</p>
            </div>
          )}
        </div>
      </div>

      <Dialog open={showPlacementModal} onOpenChange={setShowPlacementModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>ازرع نبتتك الأولى 🌱</DialogTitle>
            <DialogDescription>
              مرحباً بك في أم قيس! انقر على أي مساحة خضراء في الخريطة لتزرع نبتتك الخاصة. ستنمو النبتة كلما تعلمت أكثر!
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end mt-4">
            <Button onClick={() => setShowPlacementModal(false)}>حسناً، فهمت</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
