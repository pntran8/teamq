import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useEffect, useRef, useState } from 'react';
import { bfs } from './BFS.ts'; // Adjust the import path according to your file structure
import Turtle from '../lib/./Turtle.tsx';
import { parsePointsFromFile } from "./parsePointsFromFile.ts"; // Adjust path if necessary
// Initialize nodes without resolving connections
//const nodes = pathfindingNodes.map(
//    (node) => new Point(node.name, node.x, node.y, [])
//);
var pointGraph = parsePointsFromFile('./pathfindingNodes.json');
var imageMap = {
    wards: "/22_Patriot_Place.png",
    imaging: "/20_Patriot_Place_Map_Overlay.png",
    urgent: "/20_Patriot_Place_Map_Overlay.png",
    phlebotomy: "/20_Patriot_Place_Map_Overlay.png",
    pharmacy: "/20_Patriot_Place_Map_Overlay.png",
    specialty: "/20_Patriot_Place_Map_Overlay.png"
};
var MyrtleTurtle = function (_a) {
    var startNode = _a.startNode, endNode = _a.endNode, department = _a.department;
    var canvasRef = useRef(null);
    var _b = useState([]), path = _b[0], setPath = _b[1];
    var _c = useState(false), imageLoaded = _c[0], setImageLoaded = _c[1]; // State to track image load status
    var mapImage = useRef(new Image()); // Create a reference for the map image
    var _d = useState({ x: 0, y: 0 }), mouseCoords = _d[0], setMouseCoords = _d[1]; // Track mouse position
    var _e = useState(false), frozen = _e[0], setFrozen = _e[1];
    console.log("department: ", department);
    // Step 1: Resolve connections after nodes are initialized
    useEffect(function () {
        var start = pointGraph.findPoint(startNode);
        var end = pointGraph.findPoint(endNode);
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
            var foundPath = bfs(pointGraph, start, end);
            console.log("found path is: ", foundPath);
            setPath(foundPath || []); // Update the path state
        }
        else {
            setPath([]); // If no path found, set path to empty
        }
    }, [startNode, endNode]); // Re-run effect when startNode or endNode change
    // Handle the drawing logic on the canvas
    useEffect(function () {
        if (canvasRef.current && path.length > 0 && imageLoaded) {
            var ctx_1 = canvasRef.current.getContext('2d');
            if (ctx_1) {
                ctx_1.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height); // Clear canvas before drawing
                // Draw the background map image when it's loaded
                if (imageLoaded && mapImage.current) {
                    ctx_1.drawImage(mapImage.current, 0, 0, canvasRef.current.width, canvasRef.current.height);
                }
                // Draw the path on top of the map
                ctx_1.beginPath();
                ctx_1.moveTo(path[0].getX(), path[0].getY());
                path.forEach(function (point) {
                    ctx_1.lineTo(point.getX(), point.getY());
                });
                ctx_1.strokeStyle = 'blue'; // Change path color to blue
                ctx_1.lineWidth = 5; // Increase the line width for better visibility
                ctx_1.lineJoin = 'round'; // Make the joins between lines smoother
                ctx_1.stroke();
                // Draw labels for each point
                ctx_1.font = '14px Arial'; // Set font for labels
                ctx_1.fillStyle = 'black'; // Set label color
                path.forEach(function (point) {
                    var labelX = point.getX() + 5; // Offset the label slightly for better readability
                    var labelY = point.getY() - 5; // Same for vertical offset
                    ctx_1.fillText(point.getName(), labelX, labelY); // Draw the point name near the point
                });
            }
        }
    }, [path, imageLoaded]); // Re-run this effect whenever path or imageLoaded change
    // Track mouse movement to display coordinates
    var handleMouseMove = function (e) {
        if (frozen || !canvasRef.current)
            return;
        var rect = canvasRef.current.getBoundingClientRect();
        var x = e.clientX - rect.left;
        var y = e.clientY - rect.top;
        setMouseCoords({ x: x, y: y });
    };
    var handleCanvasClick = function () {
        setFrozen(function (prev) { return !prev; });
    };
    useEffect(function () {
        //console.log("image map dept: ", imageMap[department]);
        var src = imageMap[department] || "../../public/20_22_Patriot_Place_Map.png";
        //const finalSrc = !imageLoaded ? `${src}?_=${new Date().getTime()}` : src;
        setImageLoaded(false);
        if (mapImage.current) {
            //mapImage.current.src = finalSrc;
            var img = new Image();
            //console.log("image is supposed to be: ", mapImage.current);
            mapImage.current.onload = function () { return setImageLoaded(true); };
            mapImage.current.src = src;
        }
        try {
            console.log("Setting image source for department:", department, src);
            mapImage.current.src = src; // Set the new image source
        }
        catch (error) {
            console.error("Error setting image source:", error);
        }
    }, [department]);
    return (_jsxs("div", { style: {
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            width: 'auto',
            height: 'auto',
            position: 'relative' // Make sure the canvas can be absolutely positioned within this div
        }, children: [_jsx("canvas", { ref: canvasRef, width: 600, height: 600, style: {
                    position: 'absolute',
                    zIndex: 2, // Ensure canvas is on top of the image
                } }), _jsx(Turtle, { width: 600, height: 600, draw: function (turtle) {
                    // If path is available, draw it
                    if (path.length > 0) {
                        turtle.penup();
                        turtle.setcolor('blue'); // Path color
                        console.log('Turtle draw: ', turtle);
                        console.log('Path to be drawn: ', path);
                        // Set turtle's starting position at the center of the canvas
                        turtle.goto(300, 300); // (600 / 2, 600 / 2) - center of the canvas
                        for (var i = 0; i < path.length - 1; i++) {
                            var currentNode = path[i];
                            var nextNode = path[i + 1];
                            console.log("Drawing from ".concat(currentNode.getName(), " to ").concat(nextNode.getName()));
                            turtle.goto(currentNode.getX(), currentNode.getY());
                            turtle.pendown();
                            turtle.goto(nextNode.getX(), nextNode.getY());
                        }
                    }
                    else {
                        console.log("No path found.");
                    }
                } }), _jsx("div", { style: {
                    position: 'absolute',
                    top: 20,
                    left: 20,
                    fontSize: '16px',
                    color: 'black',
                    zIndex: 3,
                } })] }));
};
export { MyrtleTurtle };
