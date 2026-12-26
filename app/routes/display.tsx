import { useState, useEffect } from "react";
import type { Route } from "./+types/display";
import { animated, useSpring } from "@react-spring/web"
import IonIconClient from "~/modules/IonIconClient";
import { socket } from "~/socket"

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Match Game Player Display" },
  ];
}

export default function Display({params}: Route.ComponentProps) {
    return <PlayerDisplay playerId={params.playerId} />;
}

export function PlayerDisplay({playerId}: {playerId: string}) {
    if(playerId.toLowerCase()==="all"){
        return(
        <>
            no.
        </>
        )
    }

    const [visible, setVisible] = useState(false)
    const [playerName, setPlayerName] = useState("Panelist "+playerId)
    const [cardText, setCardText] = useState("...")
    const [triangle, setTriangle] = useState(false)
    const [circle, setCircle] = useState(false)
    const [locked, setLocked] = useState(false)

    const buttonClass = "rounded-md bg-blue-400 p-2 "

    // Handle incoming commands from the server
    useEffect(()=>{
        const handleVisible = (room: string, visibility: boolean) => {
            if (room === playerId) setVisible(visibility)
        }
        const handleTriangle = (room: string, state: boolean) => {
            if (room === playerId) setTriangle(state)
        }
        const handleCircle = (room: string, state: boolean) => {
            if (room === playerId) setCircle(state)
        }
        const handleLocked = (room: string, state: boolean) => {
            if (room === playerId) setLocked(state)
        }
        const handleName = (room: string, text: string) => {
            if (room === playerId) setPlayerName(text)
        }
        const handleSubmit = (room: string, text: string) => {
            if (room === playerId) setCardText(text)
        }

        socket.emit("subscribe", playerId)
        socket.on("setVisible", handleVisible)
        socket.on("setTriangle", handleTriangle)
        socket.on("setCircle", handleCircle)
        socket.on("setLocked", handleLocked)
        socket.on("setName", handleName)
        socket.on("submit", handleSubmit)

        return () => {
            socket.off("setVisible", handleVisible)
            socket.off("setTriangle", handleTriangle)
            socket.off("setCircle", handleCircle)
            socket.off("setLocked", handleLocked)
            socket.off("setName", handleName)
            socket.off("submit", handleSubmit)
        }
    }, [playerId])

    // useSpring updates when `visible` changes if we pass an object that references it
    const props = useSpring({
        opacity: visible ? 1 : 0,
        y: visible ? 56 : -100,
        // optional: smoother animation config
        config: { tension: 170, friction: 26 },
        // only set initial from on mount
        from: { opacity: 0, y: -100 }
    })

  return(
    <div className="flex flex-col w-full h-screen justify-end items-center">
        <div className="h-[100px]"></div>
        <animated.div
            style={{
                opacity: props.opacity,
                transform: props.y.to((y: number) => `translateY(${y}px)`),
            }}
            className="flex w-[880px] h-[480px] bg-blue-300 p-10"
        >
            <div className="flex border-8 border-blue-800 w-full h-full justify-center items-center text-center text-9xl font-hand">
                {cardText}
            </div>
        </animated.div>
        <div className="flex w-[1920px] h-[280px] justify-center items-end">
            <div className="p-8 bg-black">
                <IonIconClient name="triangle" size="large" className={`text-8xl ${triangle ? "text-green-300" : "text-green-800"} `} />
            </div>
            <div className={`text-8xl w-[1080px] h-8/10 flex items-center justify-center ${locked ? "bg-amber-100" : "bg-amber-300"}`}>
                {playerName}
            </div>
            <div className="p-8 bg-black">
                <IonIconClient name="ellipse" size="large" className={`text-8xl ${circle ? "text-red-300" : "text-red-800"}`} />
            </div>
        </div>
        <div className="hidden gap-4">
            <button className={buttonClass} onClick={()=>{setVisible(!visible)}}>{visible ? "Hide Card" : "Show Card"}</button>
            <button className={buttonClass} onClick={()=>{setTriangle(!triangle)}}>{triangle ? "Triangle Off" : "Triangle On"}</button>
            <button className={buttonClass} onClick={()=>{setCircle(!circle)}}>{circle ? "Circle Off" : "Circle On"}</button>
            <button className={buttonClass} onClick={()=>{setLocked(!locked)}}>{locked ? "Lock Off" : "Lock On"}</button>
        </div>
    </div>
  )
}