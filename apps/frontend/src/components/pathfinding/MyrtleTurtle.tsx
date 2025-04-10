import React, { useEffect, useRef, useState } from 'react';
import { bfs } from './BFS.ts';  // Adjust the import path according to your file structure
import { Point } from './Point.ts'
import pathfindingNodes from './pathfindingNodes.json'; // Ensure the import path is correct
import Turtle from '../lib/./Turtle.tsx';
import {parsePointsFromFile} from "./parsePointsFromFile.ts";  // Adjust path if necessary
import { Graph } from './Graph';

// Initialize nodes without resolving connections
//const nodes = pathfindingNodes.map(
//    (node) => new Point(node.name, node.x, node.y, [])
//);

const pointGraph = parsePointsFromFile('./pathfindingNodes.json');

const imageMap: Record<string, string> = {
    wards: "/22_Patriot_Place.png",
    imaging: "/20_Patriot_Place_Map_Overlay.png",
    urgent: "/20_Patriot_Place_Map_Overlay.png",
    phlebotomy: "/20_Patriot_Place_Map_Overlay.png",
    pharmacy: "/20_Patriot_Place_Map_Overlay.png",
    specialty: "/20_Patriot_Place_Map_Overlay.png"
};

const MyrtleTurtle = ({ startNode, endNode, department }: { startNode: string; endNode: string, department: string }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [path, setPath] = useState<Point[]>([]);
    const [imageLoaded, setImageLoaded] = useState(false); // State to track image load status
    const mapImage = useRef<HTMLImageElement>(new Image()); // Create a reference for the map image
    const [mouseCoords, setMouseCoords] = useState<{ x: number, y: number }>({ x: 0, y: 0 }); // Track mouse position
    const [frozen, setFrozen] = useState(false);
    console.log("department: ", department);

    // Step 1: Resolve connections after nodes are initialized
    useEffect(() => {
        const start:Point | undefined = pointGraph.findPoint(startNode);
        const end:Point | undefined = pointGraph.findPoint(endNode);

        /*
        nodes.forEach((node) => {
            node.connections = pathfindingNodes
                .find((n) => n.name === node.name)?.connections.map(
                    (connName) => nodes.find((n) => n.name === connName)
                ).filter((n) => n) || [];
        });

        const start = nodes.find((node) => node.name === startNode);
        const end = nodes.find((node) => node.name === endNode);
        */

        if (start && end) {
            const foundPath = bfs(pointGraph, start, end);
            console.log("found path is: ", foundPath);
            setPath(foundPath || []); // Update the path state
        } else {
            setPath([]); // If no path found, set path to empty
        }
    }, [startNode, endNode]); // Re-run effect when startNode or endNode change

    // Handle the drawing logic on the canvas
    useEffect(() => {
        if (canvasRef.current && path.length > 0 && imageLoaded) {
            const ctx = canvasRef.current.getContext('2d');
            if (ctx) {
                ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height); // Clear canvas before drawing

                // Draw the background map image when it's loaded
                if (imageLoaded && mapImage.current) {
                    ctx.drawImage(mapImage.current, 0, 0, canvasRef.current.width, canvasRef.current.height);
                }

                // Draw the path on top of the map
                ctx.beginPath();
                ctx.moveTo(path[0].getX(), path[0].getY());
                path.forEach((point) => {
                    ctx.lineTo(point.getX(), point.getY());
                });
                ctx.strokeStyle = 'blue';  // Change path color to blue
                ctx.lineWidth = 5;  // Increase the line width for better visibility
                ctx.lineJoin = 'round'; // Make the joins between lines smoother
                ctx.stroke();

                // Draw labels for each point
                ctx.font = '14px Arial'; // Set font for labels
                ctx.fillStyle = 'black'; // Set label color
                path.forEach((point) => {
                    const labelX = point.getX() + 5; // Offset the label slightly for better readability
                    const labelY = point.getY() - 5; // Same for vertical offset
                    ctx.fillText(point.getName(), labelX, labelY); // Draw the point name near the point
                });
            }
        }
    }, [path, imageLoaded]); // Re-run this effect whenever path or imageLoaded change

    // Track mouse movement to display coordinates
    const handleMouseMove = (e: React.MouseEvent) => {
        if (frozen || !canvasRef.current) return;

        const rect = canvasRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        setMouseCoords({ x, y });
    };
    const handleCanvasClick = () => {
        setFrozen((prev) => !prev);
    };

    useEffect(() => {
        //console.log("image map dept: ", imageMap[department]);
        const src = imageMap[department] || "../../public/20_22_Patriot_Place_Map.png";
        //const finalSrc = !imageLoaded ? `${src}?_=${new Date().getTime()}` : src;
        setImageLoaded(false);

        if (mapImage.current) {
            //mapImage.current.src = finalSrc;
            const img = new Image();

            //console.log("image is supposed to be: ", mapImage.current);
            mapImage.current.onload = () => setImageLoaded(true);
            mapImage.current.src = src
        }
        try {
            console.log("Setting image source for department:", department, src);
            mapImage.current.src = src; // Set the new image source
        } catch (error) {
            console.error("Error setting image source:", error);
        }
    }, [department]);

    return (
        <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            width: 'auto',
            height: 'auto',
            position: 'relative' // Make sure the canvas can be absolutely positioned within this div
        }}>
            <canvas
                ref={canvasRef}
                width={600} // Set the canvas width (same as the image's aspect ratio)
                height={600} // Set the canvas height (same as the image's aspect ratio)
                style={{
                    position: 'absolute',
                    zIndex: 2, // Ensure canvas is on top of the image
                }}
                //onMouseMove={handleMouseMove} // Add mouse move event listener
                //onClick={handleCanvasClick}
            />
            <Turtle
                width={600}
                height={600}
                draw={(turtle) => {
                    // If path is available, draw it
                    if (path.length > 0) {
                        turtle.penup();
                        turtle.setcolor('blue'); // Path color

                        console.log('Turtle draw: ', turtle);
                        console.log('Path to be drawn: ', path);

                        // Set turtle's starting position at the center of the canvas
                        turtle.goto(300, 300); // (600 / 2, 600 / 2) - center of the canvas
                        for (let i = 0; i < path.length - 1; i++) {
                            const currentNode = path[i];
                            const nextNode = path[i + 1];

                            console.log(`Drawing from ${currentNode.getName()} to ${nextNode.getName()}`);
                            turtle.goto(currentNode.getX(), currentNode.getY());
                            turtle.pendown();
                            turtle.goto(nextNode.getX(), nextNode.getY());
                        }
                    } else {
                        console.log("No path found.");
                    }
                }}
            />
            <div
                style={{
                    position: 'absolute',
                    top: 20,
                    left: 20,
                    fontSize: '16px',
                    color: 'black',
                    zIndex: 3,
                }}
            >
                {/*Mouse Coordinates: ({mouseCoords.x}, {mouseCoords.y})*/}
            </div>
        </div>
    );
};

export { MyrtleTurtle };
