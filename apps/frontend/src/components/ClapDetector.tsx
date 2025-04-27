import { useEffect } from "react";

export default function ClapDetector({ onClap }: { onClap: () => void }) {
    useEffect(() => {
        let audioContext: AudioContext | null = null;
        let analyser: AnalyserNode;
        let dataArray: Uint8Array;

        const handleSuccess = async (stream: MediaStream) => {
            audioContext = new AudioContext();
            const source = audioContext.createMediaStreamSource(stream);
            analyser = audioContext.createAnalyser();
            analyser.fftSize = 256;

            const bufferLength = analyser.frequencyBinCount;
            dataArray = new Uint8Array(bufferLength);

            source.connect(analyser);

            const detectClap = () => {
                analyser.getByteTimeDomainData(dataArray);
                const amplitude = dataArray.reduce((sum, val) => sum + Math.abs(val - 128), 0) / bufferLength;

                if (amplitude > 10) {  // Reduce this value to make it more sensitive to quieter sounds
                    console.log("Clap detected!");
                    onClap();  // Call the onClap callback when a clap is detected
                }

                requestAnimationFrame(detectClap);
            };

            detectClap();
        };

        navigator.mediaDevices.getUserMedia({ audio: true }).then(handleSuccess);

        return () => {
            if (audioContext) {
                audioContext.close();
            }
        };
    }, [onClap]);

    return null;
}