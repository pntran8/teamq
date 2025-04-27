import React, { useEffect, useRef, useState, useCallback } from 'react'
import {useSpeech} from "./SpeechContext";
import ClapDetector from './ClapDetector';

// change & adjust settings
const GRAVITY = 0.5;
const JUMP_STRENGTH = 10;
const PIPE_WIDTH = 52;
const PIPE_GAP = 250;
const PIPE_SPEED = 2;
const BIRD_WIDTH = 45;
const BIRD_HEIGHT = 34;

interface Bird {
    y: number
    velocity: number
    frame: number
}

interface Pipe {
  x: number;
  topHeight: number;
}

export default function WongyBird() {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const [bird, setBird] = useState<Bird>({ y: 200, velocity: 0, frame: 0 })
    const [pipes, setPipes] = useState<Pipe[]>([])
    const [score, setScore] = useState(0)
    const [gameOver, setGameOver] = useState(false)
    const [gameStarted, setGameStarted] = useState(false)

    const birdSprites = useRef<HTMLImageElement[]>([])
    const backgroundImage = useRef<HTMLImageElement | null>(null)
    const numberSprites = useRef<HTMLImageElement[]>([])
    const gameOverImage = useRef<HTMLImageElement | null>(null)
    const starterImage = useRef<HTMLImageElement | null>(null)
    const pipeImage = useRef<HTMLImageElement | null>(null)
    const restartImage = useRef<HTMLImageElement | null>(null);
    const [assetsLoaded, setAssetsLoaded] = useState(false)
    const { transcript } = useSpeech();

    // audio refs
    const pointSound = useRef<HTMLAudioElement | null>(null)
    const hitSound = useRef<HTMLAudioElement | null>(null)
    const wingSound = useRef<HTMLAudioElement | null>(null)

    useEffect(() => {
        const birdImages = [
            '/wongybird/wongy_downflap.png',
            '/wongybird/wongy_midflap.png',
            '/wongybird/wongy_upflap.png',
        ]
        const numberImages = [
            '/wongybird/wongy_zero.png',
            '/wongybird/wongy_one.png',
            '/wongybird/wongy_two.png',
            '/wongybird/wongy_three.png',
            '/wongybird/wongy_four.png',
            '/wongybird/wongy_five.png',
            '/wongybird/wongy_six.png',
            '/wongybird/wongy_seven.png',
            '/wongybird/wongy_eight.png',
            '/wongybird/wongy_nine.png',
        ]
        // more images of game
        const backgroundPng = '/wongybird/wongy_background.png'
        const gameOverPng = '/wongybird/gameover.png'
        const startPng = '/wongybird/wongy_start.png'
        const pipePng = '/wongybird/pipe.png'
        const restartPng = '/wongybird/wongy_restart.png';

        const loadImage = (src: string) => {
            return new Promise<HTMLImageElement>((resolve, reject) => {
                const img = new Image();
                img.onload = () => resolve(img);
                img.onerror = reject;
                img.src = src;
            });
        };

        const loadAudio = (src: string) => {
            return new Promise<HTMLAudioElement>((resolve, reject) => {
                const audio = new Audio(src);
                audio.oncanplaythrough = () => resolve(audio);
                audio.onerror = reject;
            });
        };

        // sound effects
        Promise.all([
            ...birdImages.map(loadImage),
            ...numberImages.map(loadImage),
            loadImage(backgroundPng),
            loadImage(gameOverPng),
            loadImage(startPng),
            loadImage(pipePng),
            loadImage(restartPng),
            loadAudio('/wongybird/wongy_point.wav'),
            loadAudio('/wongybird/wongy_hit.wav'),
            loadAudio('/wongybird/wongy_flap.wav')
        ]).then((loadedAssets) => {
            birdSprites.current = loadedAssets.slice(0, 3) as HTMLImageElement[]
            numberSprites.current = loadedAssets.slice(3, 13) as HTMLImageElement[]
            backgroundImage.current = loadedAssets[13] as HTMLImageElement
            gameOverImage.current = loadedAssets[14] as HTMLImageElement
            starterImage.current = loadedAssets[15] as HTMLImageElement
            pipeImage.current = loadedAssets[16] as HTMLImageElement
            restartImage.current = loadedAssets[17] as HTMLImageElement;
            pointSound.current = loadedAssets[18] as HTMLAudioElement
            hitSound.current = loadedAssets[19] as HTMLAudioElement
            wingSound.current = loadedAssets[20] as HTMLAudioElement
            setAssetsLoaded(true)
        })
    }, [])

    const playSound = useCallback((sound: HTMLAudioElement | null) => {
        if (sound && !gameOver) {
            sound.currentTime = 0;
            sound.play().catch(error => console.error("Error playing sound:", error));
        }
    }, [gameOver]);

    const jump = useCallback(() => {
        if (!gameOver && gameStarted) {
            setBird(prevBird => ({ ...prevBird, velocity: -JUMP_STRENGTH }));
            playSound(wingSound.current);
        } else if (!gameStarted) {
            setGameStarted(true);
        }
    }, [gameOver, gameStarted, playSound]);

    useEffect(() => {
        const normalized = transcript.toLowerCase();

        if (normalized.includes("play")) {
            setGameStarted(true);
        }
        if (normalized.includes("restart")) {
            restartGame();
        }
    }, [transcript]);

    const restartGame = useCallback(() => {
        setBird({ y: 200, velocity: 0, frame: 0 });
        setPipes([]);
        setScore(0);
        setGameOver(false);
        setGameStarted(true);
    }, []);

    const isColliding = (
        rect1: { x: number; y: number; width: number; height: number },
        rect2: { x: number; y: number; width: number; height: number }
    ) => {
        return (
            rect1.x < rect2.x + rect2.width &&
            rect1.x + rect1.width > rect2.x &&
            rect1.y < rect2.y + rect2.height &&
            rect1.y + rect1.height > rect2.y
        );
    };

    useEffect(() => {
        const handleKeyPress = (e: KeyboardEvent) => {
            if (e.code === 'Space') {
                if (gameOver) {
                    restartGame();
                } else if (!gameStarted) {
                    setGameStarted(true);
                } else {
                    jump();
                }
            }
        }
        window.addEventListener('keydown', handleKeyPress)
        return () => window.removeEventListener('keydown', handleKeyPress)
    }, [jump, gameStarted, gameOver, restartGame])

    useEffect(() => {
        if (!assetsLoaded) return

        const canvas = canvasRef.current
        const ctx = canvas?.getContext('2d')
        if (!canvas || !ctx) return

        const gameLoop = setInterval(() => {
            // clear canvas
            ctx.clearRect(0, 0, canvas.width, canvas.height)

            // background image
            if (backgroundImage.current) {
                ctx.drawImage(backgroundImage.current, 0, 0, canvas.width, canvas.height)
            }

            if (!gameStarted) {
                // starter screen size
                if (starterImage.current) {
                    const starterWidth = 650
                    const starterHeight = 600
                    const starterX = (canvas.width - starterWidth) / 2
                    const starterY = (canvas.height - starterHeight) / 2
                    ctx.drawImage(starterImage.current, starterX, starterY, starterWidth, starterHeight)
                }
                return
            }

            // update bird position & animation frame
            setBird(prevBird => ({
                y: prevBird.y + prevBird.velocity,
                velocity: prevBird.velocity + GRAVITY,
                frame: (prevBird.frame + 1) % 3
            }))

            // move pipes
            setPipes(prevPipes => prevPipes.map(pipe => ({ ...pipe, x: pipe.x - PIPE_SPEED })))

            // generate new pipes
            setPipes(prevPipes => {
                const shouldSpawn = prevPipes.length === 0 || prevPipes[prevPipes.length - 1].x < canvas.width - 200;
                if (shouldSpawn) {
                    const topHeight = Math.random() * (canvas.height - PIPE_GAP - 100) + 50;
                    return [...prevPipes, { x: canvas.width, topHeight }];
                }
                return prevPipes;
            });

            // remove off-screen pipes
            setPipes(prevPipes => prevPipes.filter(pipe => pipe.x + PIPE_WIDTH > 0))

            // check for collisions
            const birdRect = { x: 50, y: bird.y, width: BIRD_WIDTH, height: BIRD_HEIGHT }
            for (const pipe of pipes) {
                const topPipeRect = { x: pipe.x, y: 0, width: PIPE_WIDTH, height: pipe.topHeight }
                const bottomPipeRect = { x: pipe.x, y: pipe.topHeight + PIPE_GAP, width: PIPE_WIDTH, height: canvas.height - pipe.topHeight - PIPE_GAP }

                if (isColliding(birdRect, topPipeRect) || isColliding(birdRect, bottomPipeRect)) {
                    setGameOver(true)
                    playSound(hitSound.current)
                }
            }

            // updates the score
            if (!gameOver && pipes.some(pipe => pipe.x + PIPE_WIDTH < 50 && pipe.x + PIPE_WIDTH >= 48)) {
                setScore(prevScore => prevScore + 1)
                playSound(pointSound.current)
            }

            // pipes
            pipes.forEach(pipe => {
                if (pipeImage.current) {
                    // top pipes (flipped vertically)
                    ctx.save()
                    ctx.scale(1, -1)
                    ctx.drawImage(pipeImage.current, pipe.x, -pipe.topHeight, PIPE_WIDTH, 320)
                    ctx.restore()

                    // bottom pipes
                    ctx.drawImage(pipeImage.current, pipe.x, pipe.topHeight + PIPE_GAP, PIPE_WIDTH, 320)
                }
            })

            // wongy bird
            ctx.save()
            ctx.translate(50 + BIRD_WIDTH / 2, bird.y + BIRD_HEIGHT / 2)
            ctx.rotate(Math.min(Math.PI / 4, Math.max(-Math.PI / 4, bird.velocity * 0.1)))
            ctx.drawImage(
                birdSprites.current[bird.frame],
                -BIRD_WIDTH / 2,
                -BIRD_HEIGHT / 2,
                BIRD_WIDTH,
                BIRD_HEIGHT
            )
            ctx.restore()

            // score
            const scoreString = score.toString()
            const digitWidth = 24
            const totalWidth = scoreString.length * digitWidth
            const startX = (canvas.width - totalWidth) / 2
            scoreString.split('').forEach((digit, index) => {
                const digitImage = numberSprites.current[parseInt(digit)]
                if (digitImage) {
                    ctx.drawImage(digitImage, startX + index * digitWidth, 20, digitWidth, 36)
                }
            })

            if (bird.y > canvas.height || bird.y < 0) {
                setGameOver(true)
                playSound(hitSound.current)
            }

            if (gameOver) {
                clearInterval(gameLoop)
                if (gameOverImage.current) {
                    const gameOverWidth = 400
                    const gameOverHeight = 100
                    const gameOverX = (canvas.width - gameOverWidth) / 2
                    const gameOverY = (canvas.height - gameOverHeight) / 2
                    ctx.drawImage(gameOverImage.current, gameOverX, gameOverY, gameOverWidth, gameOverHeight)

                    // restart button
                    if (restartImage.current) {
                        const restartWidth = 250;
                        const restartHeight = 250;
                        const restartX = (canvas.width - restartWidth) / 2;
                        const restartY = canvas.height / 2   + 100;
                        ctx.drawImage(restartImage.current, restartX, restartY, restartWidth, restartHeight);
                    }
                }
            }
        }, 1000 / 60) // 60 fps

        return () => clearInterval(gameLoop)
    }, [bird, gameOver, score, jump, gameStarted, assetsLoaded, restartGame, playSound])

    const handleCanvasClick = useCallback((event: React.MouseEvent<HTMLCanvasElement>) => {
        const canvas = canvasRef.current
        if (!canvas) return

        const rect = canvas.getBoundingClientRect()
        const x = event.clientX - rect.left
        const y = event.clientY - rect.top

        if (gameOver) {
            // check if click is within restart button area
            const restartX = (canvas.width - 440) / 2;
            const restartY = canvas.height / 2 + 100;
            if (
                x >= restartX &&
                x <= restartX + 250 &&
                y >= restartY &&
                y <= restartY + 250
            ) {
                restartGame()
            }
        } else {
            jump()
        }
    }, [gameOver, jump, restartGame])

    // sizing of screen to fit in pop-up
    // also you can clap or say jump to jump
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
            <canvas
                ref={canvasRef}
                width={850}
                height={600}
                className="border border-gray-300"
                onClick={handleCanvasClick}
            />
            <ClapDetector onClap={jump} />
            <p className="mt-4 text-lg">Press Space or Click to Start</p>
        </div>
    )
}
