"use client";
import { Download, Loader2 } from "lucide-react";
import p5 from "p5";
import { useEffect, useRef, useState } from "react";

interface p5WrapperProps{
    sketchCode: string;
    dimensions: {width: number, height: number};
    duration?: number; // duration in seconds
    fps?: number;
}

export default function P5Wrapper({ sketchCode, dimensions, duration=10, fps=30 }: p5WrapperProps) {
    const canvasRef = useRef<HTMLDivElement>(null);
    const p5Ref = useRef<p5 | null>(null);
    const [isRecording, setIsRecording] = useState(false);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<Blob[]>([]);

    useEffect(() => {
        if (!canvasRef.current || !sketchCode) return;

        if(p5Ref.current){
            p5Ref.current.remove();
            p5Ref.current = null;
        }

        const sketchFn = new Function('p', `
            p.setup = function() {
                p.createCanvas(${dimensions.width}, ${dimensions.height});
                p.frameRate(${fps});
            };

            p.draw = function() {
                ${sketchCode}
            };

            p.windowResized = function() {
                p.resizeCanvas(${dimensions.width}, ${dimensions.height});
            };
        `) as (p: p5) => void;

        const p5Instance = new p5(sketchFn, canvasRef.current);
        p5Ref.current = p5Instance;

        return () => {
            p5Instance.remove();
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
        
        // Reset animation to beginning
        if(p5Ref.current) {
            p5Ref.current.frameCount = 0;
        }
        
        mediaRecorder.start();
        setIsRecording(true);
        
        // Auto-stop after duration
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
                <button 
                    onClick={startRecording}
                    disabled={isRecording}
                    className="absolute top-2 right-2 cursor-pointer text-white bg-zinc-800/50 rounded-full p-2 px-4 flex items-center justify-center text-xs font-extralight hover:bg-zinc-700/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                    {isRecording ? (
                        <>
                            <Loader2 className="w-3 h-3 mr-2 animate-spin" />
                            Recording...
                        </>
                    ) : (
                        <>
                            <Download className="w-3 h-3 mr-2" />
                            Download
                        </>
                    )}
                </button>
            </div>
        </div>
    );
};
