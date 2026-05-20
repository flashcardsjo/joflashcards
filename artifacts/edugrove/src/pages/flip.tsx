import { useState, useEffect, useRef } from "react";
import { useParams, useLocation } from "wouter";
import { useGetCards, useAnswerCard, useCompleteSet, useGetAllPlants, getGetMeQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import UmmQaisMap from "@/components/map/umm-qais-map";
import { ArrowLeft, RotateCcw, CheckCircle, XCircle, Eye } from "lucide-react";
import { Link } from "wouter";

export default function Flip() {
  const { setId } = useParams<{ setId: string }>();
  const numSetId = parseInt(setId ?? "0");
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: cards, isLoading } = useGetCards(numSetId, {
    query: { enabled: !!numSetId, queryKey: ["getCards", numSetId] as any },
  });
  const { data: plants } = useGetAllPlants();
  const answerMutation = useAnswerCard();
  const completeMutation = useCompleteSet();

  const [currentIdx, setCurrentIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [opacity, setOpacity] = useState(user?.plantStage !== undefined ? 0.92 : 0.92);
  const [showWrong, setShowWrong] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [localPoints, setLocalPoints] = useState(user?.totalPoints ?? 0);
  const [localStage, setLocalStage] = useState(user?.plantStage ?? 0);
  const [consecutiveCorrect, setConsecutiveCorrect] = useState(0);

  const wrongTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const orderedCards = cards ?? [];
  const currentCard = orderedCards[currentIdx];

  const handleCorrect = () => {
    if (!currentCard) return;
    answerMutation.mutate({ data: { cardId: currentCard.id, isCorrect: true } }, {
      onSuccess: (result) => {
        setLocalPoints(result.totalPoints);
        setLocalStage(result.plantStage);
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
        setConsecutiveCorrect(c => c + 1);

        const nextIdx = currentIdx + 1;
        if (nextIdx >= orderedCards.length) {
          // Set complete
          completeMutation.mutate({ setId: numSetId }, {
            onSuccess: (r) => {
              setLocalPoints(r.totalPoints);
              setLocalStage(r.plantStage);
              setCompleted(true);
              toast({ title: r.message });
            }
          });
        } else {
          setCurrentIdx(nextIdx);
          setFlipped(false);
          setShowWrong(false);
        }
      }
    });
  };

  const handleWrong = () => {
    if (!currentCard) return;
    answerMutation.mutate({ data: { cardId: currentCard.id, isCorrect: false } }, {
      onSuccess: () => {
        setConsecutiveCorrect(0);
        setShowWrong(true);
        setFlipped(true);
        clearTimeout(wrongTimerRef.current);
        wrongTimerRef.current = setTimeout(() => {
          setShowWrong(false);
          setFlipped(false);
        }, 3000);
      }
    });
  };

  useEffect(() => () => clearTimeout(wrongTimerRef.current), []);

  const plantEmojis = ["🌰", "🌱", "🌿", "🌳", "🌸"];
  const myPlants = plants?.filter(p => p.userId === user?.id) ?? [];

  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center bg-background" dir="rtl">
      <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!cards || cards.length === 0) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-4" dir="rtl">
      <p className="text-xl text-muted-foreground">لا توجد بطاقات في هذه المجموعة</p>
      <Link href="/my-cards"><Button>العودة</Button></Link>
    </div>
  );

  return (
    <div className="min-h-screen w-full relative overflow-hidden" dir="rtl">
      {/* Background map */}
      <div className="absolute inset-0 z-0">
        <UmmQaisMap plants={myPlants} interactive={false} />
      </div>
      <div className="absolute inset-0 z-0 bg-black/20" />

      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-4 py-3 bg-black/30 backdrop-blur-sm">
        <Link href="/my-cards">
          <Button variant="ghost" size="sm" className="text-white hover:bg-white/20 gap-1">
            <ArrowLeft className="w-4 h-4" />
            رجوع
          </Button>
        </Link>
        <div className="flex items-center gap-3">
          <span className="text-white text-sm font-medium bg-white/20 px-3 py-1 rounded-full">
            {currentIdx + 1} / {orderedCards.length}
          </span>
          <span className="text-white text-sm font-medium bg-amber-500/80 px-3 py-1 rounded-full flex items-center gap-1">
            ⭐ {localPoints}
          </span>
          <span className="text-white text-xl">{plantEmojis[localStage]}</span>
        </div>
      </div>

      {/* Completion Screen */}
      {completed && (
        <div className="absolute inset-0 z-30 flex items-center justify-center">
          <div className="bg-card/95 backdrop-blur-xl rounded-[24px] p-8 text-center shadow-2xl max-w-sm mx-4 border border-card-border" dir="rtl">
            <div className="text-6xl mb-4">{plantEmojis[localStage]}</div>
            <h2 className="text-2xl font-bold text-card-foreground mb-2">أنهيت المجموعة!</h2>
            <p className="text-muted-foreground mb-2">+5 نقاط مكافأة الإنهاء</p>
            <p className="text-primary font-bold text-lg mb-6">إجمالي نقاطك: {localPoints} ⭐</p>
            <div className="flex flex-col gap-3">
              <Button onClick={() => { setCurrentIdx(0); setFlipped(false); setCompleted(false); }} variant="outline" className="gap-2">
                <RotateCcw className="w-4 h-4" />
                مراجعة مرة أخرى
              </Button>
              <Link href="/my-cards"><Button className="w-full">العودة لبطاقاتي</Button></Link>
            </div>
          </div>
        </div>
      )}

      {/* Main card area */}
      {!completed && currentCard && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center px-4 pb-4 pt-16">
          {/* Transparency slider */}
          <div className="w-full max-w-sm mb-4 flex items-center gap-3">
            <Eye className="w-4 h-4 text-white/70 flex-shrink-0" />
            <Slider
              min={0.1} max={1} step={0.05}
              value={[opacity]}
              onValueChange={([v]) => setOpacity(v)}
              className="flex-1"
            />
            <span className="text-white/70 text-xs w-10 text-left">{Math.round(opacity * 100)}%</span>
          </div>

          {/* Card */}
          <div
            className="w-full max-w-sm perspective-1000 cursor-pointer"
            onClick={() => !showWrong && setFlipped(f => !f)}
          >
            <div className={`relative w-full transition-transform duration-500 transform-style-3d ${flipped ? "rotate-y-180" : ""}`} style={{ minHeight: 220 }}>
              {/* Front */}
              <div
                className="w-full rounded-[24px] shadow-2xl p-8 flex flex-col items-center justify-center text-center backface-hidden"
                style={{
                  backgroundColor: `rgba(255,255,255,${opacity})`,
                  minHeight: 220,
                  backdropFilter: "blur(8px)",
                }}
              >
                {showWrong && (
                  <div className="absolute top-3 left-0 right-0 text-center">
                    <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs font-medium">حاول مرة أخرى بعد 3 ثوان...</span>
                  </div>
                )}
                <p className="text-gray-700 text-xs mb-2 uppercase tracking-widest opacity-60">السؤال</p>
                <h2 className="text-2xl font-bold text-gray-900 leading-relaxed">{currentCard.frontText}</h2>
                <p className="text-xs text-gray-400 mt-4">اضغط للقلب</p>
              </div>

              {/* Back */}
              <div
                className="absolute inset-0 w-full rounded-[24px] shadow-2xl p-8 flex flex-col items-center justify-center text-center backface-hidden rotate-y-180"
                style={{
                  backgroundColor: `rgba(38,166,154,${opacity})`,
                  backdropFilter: "blur(8px)",
                }}
              >
                <p className="text-white/70 text-xs mb-2 uppercase tracking-widest">الجواب</p>
                <h2 className="text-2xl font-bold text-white leading-relaxed">{currentCard.backText}</h2>
              </div>
            </div>
          </div>

          {/* Answer buttons */}
          {flipped && !showWrong && (
            <div className="flex gap-4 mt-6 w-full max-w-sm">
              <Button
                onClick={handleWrong}
                disabled={answerMutation.isPending}
                className="flex-1 h-14 bg-red-500 hover:bg-red-600 text-white rounded-[16px] text-lg font-bold gap-2"
              >
                <XCircle className="w-6 h-6" />
                خطأ
              </Button>
              <Button
                onClick={handleCorrect}
                disabled={answerMutation.isPending}
                className="flex-1 h-14 bg-green-500 hover:bg-green-600 text-white rounded-[16px] text-lg font-bold gap-2"
              >
                <CheckCircle className="w-6 h-6" />
                صحيح
              </Button>
            </div>
          )}

          {!flipped && (
            <div className="flex gap-3 mt-6 w-full max-w-sm">
              <Button variant="ghost" onClick={() => setFlipped(true)} className="flex-1 h-12 bg-white/20 text-white hover:bg-white/30 rounded-[16px] font-medium gap-2">
                اكشف الإجابة
              </Button>
            </div>
          )}
        </div>
      )}

      {/* CSS for card flip */}
      <style>{`
        .perspective-1000 { perspective: 1000px; }
        .transform-style-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; -webkit-backface-visibility: hidden; }
        .rotate-y-180 { transform: rotateY(180deg); }
      `}</style>
    </div>
  );
}
