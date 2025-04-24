import React, { useState, useEffect, useRef } from 'react';

const HandMotion: React.FC = () => {
    // Initialize the ref correctly
    const videoRef = useRef<HTMLImageElement>(null);
    const [isStreaming, setIsStreaming] = useState(false);

    // Move the stream start to useEffect to ensure DOM is ready
    useEffect(() => {
        if (isStreaming && videoRef.current) {
            const streamUrl = `http://localhost:5000/video_feed?${new Date().getTime()}`;
            console.log("Setting video source to:", streamUrl);
            videoRef.current.src = streamUrl;
        }
    }, [isStreaming]);

    const startStream = () => {
        console.log("Start stream clicked");
        console.log("Video ref exists:", videoRef.current !== null);
        setIsStreaming(true);
    };

    const stopStream = () => {
        setIsStreaming(false);
        if (videoRef.current) {
            videoRef.current.src = '';
        }
    };

    return (
        <div className="p-4 max-w-md mx-auto">
            <h1 className="text-2xl font-bold mb-4">Hand Motion Detection</h1>

            <div className="mb-6">
                <div className="flex space-x-2 mb-4">
                    {!isStreaming ? (
                        <button
                            className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
                            onClick={startStream}
                        >
                            Start Camera
                        </button>
                    ) : (
                        <button
                            className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
                            onClick={stopStream}
                        >
                            Stop Camera
                        </button>
                    )}
                </div>

                <div className="border rounded p-2 bg-gray-100">
                    {/* Always render the img element but control its visibility */}
                    <img
                        ref={videoRef}
                        className="w-full h-auto"
                        alt="Video stream"
                        style={{ display: isStreaming ? 'block' : 'none' }}
                    />

                    {!isStreaming && (
                        <div className="h-64 flex items-center justify-center bg-gray-200 text-gray-500">
                            Camera off
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default HandMotion;