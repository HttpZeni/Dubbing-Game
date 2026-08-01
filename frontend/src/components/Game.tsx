import { useEffect, useRef, useState } from "react";
import type { Clip, Segment } from "../types";
import { clipUrl } from "../lib/api";

interface GameProps{
    lobbyId: string;
}

export default function Game({lobbyId}: GameProps){
    const [randomClip, setRandomClip] = useState<Clip | null>(null);
    const [segments, setSegments] = useState<Segment[]>([]);
    const [currentSegmentIndex, setCurrentSegmentIndex] = useState<number>(0);
    const clipRef = useRef<HTMLVideoElement>(null);

    useEffect(() => { 
        async function load(){
            const clip = await getRandomClip();
            const data = await clipify(clip.key);
            setRandomClip(clip);
            setSegments(data.segments);
            console.log(data.segments

            )
        }
        load();
    }, [])

    useEffect(() => {
        const video = clipRef.current;
        if (!video || segments.length === 0) return;

        const handleTimeUpdate = () => {
            if (video.currentTime >= segments[currentSegmentIndex].end){
                video.pause();
            }
        }

        video.addEventListener("timeupdate", handleTimeUpdate);
        return () => video.removeEventListener("timeupdate", handleTimeUpdate);
    }, [segments, currentSegmentIndex])

    async function clipify(clipKey: string) {
        const response = await fetch(`/clipify/${lobbyId}/${clipKey}`, {
            method: "POST",
        });

        if (!response.ok) {
            throw new Error(`Fehler: ${response.status}`);
        }

        return await response.json();
    }

    async function getRandomClip(): Promise<Clip> {
        const response = await fetch(`/get-random-clip/${lobbyId}`);

        if (!response.ok) {
            throw new Error(`Fehler: ${response.status}`);
        }

        return await response.json();
    }

    function playSegment(){
        if (clipRef.current === null) return;
        clipRef.current.currentTime = segments[currentSegmentIndex].start;
        clipRef.current.play();
    }

    const handleSubmit = () => {
        setCurrentSegmentIndex(prev => prev + 1);
    }

    return(
        <div className="w-full h-full flex flex-col gap-8 items-center justify-center">
            <video onClick={playSegment} ref={clipRef} src={clipUrl(lobbyId, randomClip?.key ?? "")} className="border border-gold bg-bg-elevated rounded-lg"></video>
            <div className="w-2/5 h-24 border border-gold bg-bg-elevated rounded-lg flex flex-row gap-4 items-center justify-between p-4">
                <div className="w-full h-full border border-bg-elevated bg-bg-inset rounded-lg"></div>
                <button onClick={handleSubmit} className="btn btn-primary">Submit</button>
            </div>
        </div>
    )
}