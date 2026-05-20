import { useEffect, useRef } from "react";
import { useAuth } from "@/lib/auth-context";

interface Plant {
  userId: number;
  plantStage: number;
  plantX: number;
  plantY: number;
  name?: string;
}

interface UmmQaisMapProps {
  plants: Plant[];
  onMapClick?: (x: number, y: number) => void;
  interactive?: boolean;
}

export default function UmmQaisMap({ plants, onMapClick, interactive = false }: UmmQaisMapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();
  
  // A simplified animation loop for the map
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    let animationFrameId: number;
    let time = 0;
    
    const draw = () => {
      time += 0.01;
      const width = canvas.width;
      const height = canvas.height;
      
      // Determine time of day based on real time
      const hour = new Date().getHours();
      let skyColor = "#87CEEB"; // Day
      if (hour >= 18 && hour < 19) skyColor = "#FF7F50"; // Sunset
      else if (hour >= 19 || hour < 5) skyColor = "#0A0A2A"; // Night
      else if (hour >= 5 && hour < 6) skyColor = "#DDA0DD"; // Sunrise
      
      ctx.fillStyle = skyColor;
      ctx.fillRect(0, 0, width, height);
      
      // Draw green hills
      const gradient = ctx.createLinearGradient(0, height * 0.3, 0, height);
      if (hour >= 19 || hour < 5) {
        gradient.addColorStop(0, "#1c2e1c");
        gradient.addColorStop(1, "#0a120a");
      } else {
        gradient.addColorStop(0, "#7CB342");
        gradient.addColorStop(1, "#33691E");
      }
      
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.moveTo(0, height * 0.4);
      ctx.quadraticCurveTo(width * 0.5, height * 0.2, width, height * 0.4);
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.fill();
      
      // Draw ruins
      ctx.fillStyle = (hour >= 19 || hour < 5) ? "#555" : "#D7CCC8";
      for (let i = 0; i < 5; i++) {
        ctx.fillRect(width * 0.2 + i * 40, height * 0.35, 20, 100);
      }
      ctx.fillRect(width * 0.15, height * 0.32, 220, 10);
      
      // Draw plants
      plants.forEach(plant => {
        const px = plant.plantX * width;
        const py = plant.plantY * height;
        
        ctx.save();
        ctx.translate(px, py);
        
        // Very basic plant rendering based on stage
        if (plant.plantStage === 0) {
          ctx.fillStyle = "#8D6E63";
          ctx.beginPath();
          ctx.arc(0, 0, 5, 0, Math.PI * 2);
          ctx.fill();
        } else if (plant.plantStage === 1) {
          ctx.strokeStyle = "#4CAF50";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(0, 10);
          ctx.lineTo(0, -10);
          ctx.stroke();
        } else if (plant.plantStage === 2) {
          ctx.fillStyle = "#4CAF50";
          ctx.beginPath();
          ctx.arc(0, -15, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#795548";
          ctx.fillRect(-2, -5, 4, 15);
        } else if (plant.plantStage >= 3) {
          ctx.fillStyle = "#2E7D32";
          ctx.beginPath();
          ctx.arc(0, -25, 20, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#5D4037";
          ctx.fillRect(-4, -10, 8, 20);
          
          if (plant.plantStage === 4) {
            ctx.fillStyle = "#FFC107";
            for(let j=0; j<5; j++) {
               ctx.beginPath();
               ctx.arc(Math.cos(j)*15, -25 + Math.sin(j)*15, 4, 0, Math.PI*2);
               ctx.fill();
            }
          }
        }
        
        // If current user, add a small indicator
        if (user && plant.userId === user.id) {
          ctx.strokeStyle = "#FFF";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, -30, 30, 0, Math.PI * 2);
          ctx.stroke();
        }
        
        ctx.restore();
      });
      
      animationFrameId = requestAnimationFrame(draw);
    };
    
    // Resize handler
    const handleResize = () => {
      if (containerRef.current) {
        canvas.width = containerRef.current.clientWidth;
        canvas.height = containerRef.current.clientHeight;
      }
    };
    
    window.addEventListener("resize", handleResize);
    handleResize();
    draw();
    
    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [plants, user]);
  
  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!interactive || !onMapClick || !canvasRef.current) return;
    
    const rect = canvasRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    
    // Only allow clicking on the lower half (the grass)
    if (y > 0.4) {
      onMapClick(x, y);
    }
  };
  
  return (
    <div ref={containerRef} className="w-full h-full absolute inset-0 -z-10 overflow-hidden bg-black">
      <canvas 
        ref={canvasRef}
        onClick={handleClick}
        className={interactive ? "cursor-pointer" : ""}
      />
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-background via-transparent to-transparent opacity-80" />
    </div>
  );
}
