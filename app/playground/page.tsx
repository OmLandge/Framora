"use client";

import { Chat } from "@/components/chat";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const P5Wrapper = dynamic(() => import("@/components/p5wrapper"), { ssr: false });

export default function Playground() {

    const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
    const containerRef = useRef<HTMLDivElement>(null);

    const llmResponse = `
        let angle = 0;
        p.setup = function() {
        p.createCanvas(400, 400);
        };
        p.draw = function() {
        p.background(220);
        p.translate(200, 200);
        p.rotate(angle);
        p.triangle(-50, 50, 50, 50, 0, -50);
        angle += 0.05;
        };
    `;

    useEffect(() => {
        function updateDimensions(){
            if(containerRef.current){
                const {width, height} = containerRef.current.getBoundingClientRect();
                setDimensions({width: width-50, height: height-50});
            }
        }

        updateDimensions();
        window.addEventListener('resize', updateDimensions);
        return () => {
            window.removeEventListener('resize', updateDimensions);
        }
    }, [])

    return (
        <div className="relative min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
        <div className="min-h-[calc(100vh-4.01rem)] absolute bottom-0 w-full bg-zinc-900 grid grid-cols-6">
            <div className="col-span-2 bg-zinc-800">
                <Chat />
            </div>
            <div className="col-span-4" ref={containerRef}>
                <P5Wrapper sketchCode={llmResponse} dimensions={dimensions} />
            </div>
        </div>
        </div>
    )
}