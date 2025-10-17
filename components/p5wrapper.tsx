"use client";
import { Download } from "lucide-react";
import p5 from "p5";
import { useEffect, useRef } from "react";

interface p5WrapperProps{
    sketchCode: string;
    dimensions: {width: number, height: number};
}

export default function P5Wrapper({ sketchCode, dimensions }: p5WrapperProps) {
    const canvasRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!canvasRef.current || !sketchCode) return;

        const sketchFn = new Function('p', `
            p.setup = function() {
                p.createCanvas(${dimensions.width}, ${dimensions.height});
            };

            p.draw = function() {
                ${sketchCode}
            };

            p.windowResized = function() {
                p.resizeCanvas(${dimensions.width}, ${dimensions.height});
            };
        `) as (p: p5) => void;

        const p5Instance = new p5(sketchFn, canvasRef.current);
        return () => {
            p5Instance.remove();
        }
    }, [sketchCode, dimensions]);
    

    console.log(dimensions);

    return (
        <div className="flex justify-center items-center w-full h-full">
            <div className="w-[calc(100%-50px)] h-[calc(100%-50px)] rounded-lg overflow-hidden mt-2 relative">
                <div className="w-full h-full" ref={canvasRef}></div>
                <button className="absolute top-2 right-2 cursor-pointer text-white bg-zinc-800/50 rounded-full p-2 px-4 flex items-center justify-center text-xs font-extralight hover:bg-zinc-700/50 transition-colors">
                    <Download className="w-3 h-3 mr-2" /> Download
                </button>
            </div>
        </div>
    );
};