"use client";
import { Download, Loader2 } from "lucide-react";
import p5 from "p5";
import { useEffect, useRef, useState } from "react";
import { Popover, PopoverContent } from "./ui/popover";
import { PopoverTrigger } from "@radix-ui/react-popover";
import { p5WrapperProps } from "@/lib/types";

export default function P5Wrapper({ sketchCode, dimensions, handleRetry, userTier = 'FREE' }: p5WrapperProps) {
    const canvasRef = useRef<HTMLDivElement>(null);
    const p5Ref = useRef<p5 | null>(null);
    const [isRecording, setIsRecording] = useState(false);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<Blob[]>([]);
    const [duration, setDuration] = useState(10);
    const [fps, setFps] = useState(30);
    const [error, setError] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [isDownloadDisabled, setIsDownloadDisabled] = useState(true);

    useEffect(() => {
        if (!canvasRef.current || !sketchCode) return;

        if(p5Ref.current){
            p5Ref.current.remove();
            p5Ref.current = null;
        }
        try {
            setError(false);
            const showWatermark = userTier === 'FREE';
        const sketchFn = new Function('p', `
            p.setup = function() {
                p.createCanvas(${dimensions.width}, ${dimensions.height});
                p.frameRate(${fps});
            };

            p.draw = function() {
                {
                    ` + sketchCode + `
                }

                // Add watermark for free tier users
                ${showWatermark ? `
                p.push();
                p.textAlign(p.RIGHT, p.BOTTOM);
                p.textSize(25);
                p.textStyle(p.BOLD);

                // Glass effect background
                p.fill(255, 255, 255, 40); // Very transparent white
                p.noStroke();
                p.rect(${dimensions.width} - 135, ${dimensions.height} - 45, 125, 35, 8);

                // Backdrop blur effect with multiple layers
                p.fill(200, 220, 255, 20);
                p.noStroke();
                p.rect(${dimensions.width} - 135, ${dimensions.height} - 45, 125, 35, 8);

                // White glow/highlight on top
                p.fill(255, 255, 255, 220);
                p.noStroke();
                p.textFont('Georgia');
                p.text('Framora', ${dimensions.width} - 13, ${dimensions.height} - 13);

                // Shadow/depth effect
                p.fill(100, 120, 150, 150);
                p.textFont('Georgia');
                p.text('Framora', ${dimensions.width} - 13, ${dimensions.height} - 13);

                // Border for glass effect
                p.noFill();
                p.stroke(255, 255, 255, 60);
                p.strokeWeight(1);
                p.rect(${dimensions.width} - 135, ${dimensions.height} - 45, 125, 35, 8);

                p.pop();
                ` : ''}
            };

            p.windowResized = function() {
                p.resizeCanvas(${dimensions.width}, ${dimensions.height});
            };
        `) as (p: p5) => void;

            const p5Instance = new p5(sketchFn, canvasRef.current);
            p5Ref.current = p5Instance;
        } catch (error) {
            setError(true);
            const errorMsg = error instanceof Error ? error.message : String(error);
            setErrorMessage(errorMsg);
            console.error("Error creating p5 instance:", error);
        }

        setIsDownloadDisabled(false);
        return () => {
            p5Ref.current?.remove();
            p5Ref.current = null;
        }
    }, [sketchCode, dimensions, fps]);
    
    const startRecording = async () => {
        if(!p5Ref.current || isRecording) return;
        
        const canvas = (p5Ref.current as any).canvas as HTMLCanvasElement;
        const stream = canvas.captureStream(fps);
        
        chunksRef.current = [];
        
        const mediaRecorder = new MediaRecorder(stream, {
            mimeType: 'video/webm;codecs=vp9',
            videoBitsPerSecond: 5000000
        });
        
        mediaRecorderRef.current = mediaRecorder;
        
        mediaRecorder.ondataavailable = (e) => {
            if (e.data.size > 0) {
                chunksRef.current.push(e.data);
            }
        };
        
        mediaRecorder.onstop = () => {
            const blob = new Blob(chunksRef.current, { type: 'video/webm' });
            
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `animation-${Date.now()}.webm`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            
            setTimeout(() => URL.revokeObjectURL(url), 100);
            setIsRecording(false);
        };
        
        if(p5Ref.current) {
            //@ts-ignore
            p5Ref.current.frameCount = 0;
        }
        
        mediaRecorder.start();
        setIsRecording(true);
        
        setTimeout(() => {
            if(mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
                mediaRecorderRef.current.stop();
            }
        }, duration * 1000);
    };
    return (
        <div className="flex justify-center items-center w-full h-full">
            <div className="w-[calc(100%-50px)] h-[calc(100%-50px)] rounded-lg overflow-hidden mt-2 relative">
                <div className="w-full h-full" ref={canvasRef}></div>
                {error && <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-zinc-300">Error creating animation <button className="bg-zinc-600/50 border border-zinc-500/50 rounded-full p-2 px-4 hover:bg-zinc-500/50 hover:text-zinc-200 transition-colors ml-2" onClick={() => handleRetry(errorMessage)}>Retry</button></div>}
                <div className="absolute top-2 left-1/2 -translate-x-1/2">
                <Popover>
                    <PopoverTrigger className="cursor-pointer text-white bg-zinc-800/50 border border-zinc-600/50 shadow-lg rounded-full p-2 px-4 flex items-center justify-center text-xs font-extralight hover:bg-zinc-700/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed" disabled={isDownloadDisabled}>
                        <Download className="w-3 h-3 mr-2" />
                        Download
                    </PopoverTrigger>
                    <PopoverContent className="text-white border border-zinc-600/50 shadow-lg bg-zinc-700/50 rounded-lg p-4">
                        <div className="flex justify-between gap-2">
                            <div className="flex justify-center items-center gap-2 text-xs p-2">
                                <span>Duration (s) :</span>
                                <input
                                    id="duration"
                                    type="number"
                                    disabled={isRecording}
                                    className="w-12 focus:outline-none bg-zinc-600/50 border border-zinc-500/50 rounded-md p-2 text-center"
                                    value={duration}
                                    onChange={(e) => setDuration(Number(e.target.value))}
                                />
                            </div>
                            <div className="flex justify-center items-center gap-2 text-xs p-2">
                                <span>FPS:</span>
                                <input
                                    id="fps"
                                    type="number"
                                    disabled={isRecording}
                                    className="w-12 focus:outline-none bg-zinc-600/50 border border-zinc-500/50 rounded-md p-2 text-center"
                                    value={fps}
                                    onChange={(e) => setFps(Number(e.target.value))}
                                />
                            </div>
                        </div>
                        <div className="flex justify-center items-center text-xs">
                            <button 
                                onClick={startRecording}
                                disabled={isRecording}
                                className="cursor-pointer text-white bg-zinc-600/50 border border-zinc-500/50 rounded-full p-2 px-4 flex items-center justify-center text-xs font-extralight hover:bg-zinc-500/50 mt-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                                {isRecording ? (
                                <>
                                    <Loader2 className="w-3 h-3 mr-2 animate-spin" />
                                    Recording...
                                </>
                            ) : (
                                <>
                                <div className="flex justify-center items-center text-xs">
                                    <Download className="w-3 h-3 mr-2" />
                                    Download
                                </div>
                                </>
                            )}
                        </button>
                        </div>
                    </PopoverContent>
                </Popover>
                </div>
            </div>
        </div>
    );
};
