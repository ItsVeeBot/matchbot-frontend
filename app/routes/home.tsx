import { useEffect, useRef, useState } from "react";
import type { Route } from "./+types/home";
import { PlayerDisplay } from "./display";
import Sfx from "./sfx";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "New React Router App" },
    { name: "description", content: "Welcome to React Router!" },
  ];
}

export default function Home() {

  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [moveHorizontal, setMoveHorizontal] = useState(0);
  const [moveVertical, setMoveVertical] = useState(0);

  useEffect(()=>{
    const updateScale = () => {
      if(!containerRef.current || !contentRef.current) return

      const containerWidth = containerRef.current.clientWidth
      const containerHeight = containerRef.current.clientHeight
      const contentWidth = contentRef.current.scrollWidth
      const contentHeight = contentRef.current.scrollHeight

      const scaleWidth = containerWidth/contentWidth
      const scaleHeight = containerHeight/contentHeight
      setScale(Math.min(scaleWidth, scaleHeight))
      setMoveHorizontal(-contentWidth/3)
      setMoveVertical(-contentHeight/1.5)
    }
    const observer = new ResizeObserver(updateScale)
    if(containerRef.current){
      observer.observe(containerRef.current)
    }
    updateScale();
    return () => {observer.disconnect()}
  }, [])
  
  return <div ref={containerRef}>
    <div ref={contentRef} style={{transform: `scale(${scale}) translate(${moveHorizontal}px, ${moveVertical}px)`}} className="flex flex-col">
      <div className="flex flex-row">
        <PlayerDisplay playerId="1" />
        <PlayerDisplay playerId="2" />
        <PlayerDisplay playerId="3" />
      </div>
      <div className="flex flex-row">
        <PlayerDisplay playerId="4" />
        <PlayerDisplay playerId="5" />
        <PlayerDisplay playerId="6" />
      </div>
    </div>
    <Sfx />
  </div>
}
