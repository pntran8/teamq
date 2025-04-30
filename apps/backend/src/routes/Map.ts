import express, { Router, Request, Response } from "express";
import { BFSStrategy } from "../pathfinding/BFS.ts";
import { DFSStrategy } from "../pathfinding/DFS.ts";
import { DijkstraStrategy } from "../pathfinding/Dijkstra.ts";
import { AStarStrategy } from "../pathfinding/AStar.ts";
import { PathfindingStrategy } from "../pathfinding/PathfindingStrategy.ts";
import { Point } from "../pathfinding/Point.ts";
import { Graph } from "../pathfinding/Graph.ts";
import { Direction } from "../pathfinding/PathfindingStrategy.ts";

const router: Router = express.Router();

// Map of available strategies
const strategies: Record<string, PathfindingStrategy> = {
  BFS: new BFSStrategy(),
  DFS: new DFSStrategy(),
  DIJKSTRA: new DijkstraStrategy(),
  ASTAR: new AStarStrategy(),
};

//Gets all employees and their requests from database
// request.body has 8 params: startname, startlat, startlong, destname, destlat, dest long, building, floor
// response will be a JSON of an array of nodes, each nodes have a lat long
// when calling, use [var name].data to get the json response as an array
router.post("/", async function (req: Request, res: Response) {
  try {
    const { algorithm = "BFS" } = req.body;
    const newGraph = new Graph();
    const response = await fetch(
      `http://localhost:3001/api/nodes?building=${req.body.building}&floor=${req.body.floor}`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
      },
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log("data is: ", data);

    // create the nodes
    for (const p1 of data) {
      const newPoint = new Point(p1.name, p1.lat, p1.lng);
      newGraph.addPoint(newPoint);
    }

    // set up the connections
    for (const p of data) {
      const newPoint = new Point(p.name, p.lat, p.lng);
      console.log("new point: ", newPoint);

      const neighborArr: Point[] = [];
      for (const n of p.connections) {
        const neighbor = newGraph.findPoint(n);
        console.log("neighbors: ", neighbor);
        neighborArr.push(neighbor);
      }
      newGraph.setConnections(newPoint, neighborArr);
    }
    console.log("new graph is: ", newGraph);

    const strategyKey = (algorithm || "BFS").toUpperCase();
    const strategy = strategies[strategyKey] || strategies["BFS"];
    console.log(`Using pathfinding strategy: ${strategyKey}`);

    const startPoint = newGraph.findPoint(req.body.startName);
    const endPoint = newGraph.findPoint(req.body.destName);
    const graphArrFull = strategy.findPath(newGraph, startPoint, endPoint);
    const fullDirections = strategy.getDirections(graphArrFull);

    const graphArr: Point[] = [];
    const directions: string[] = [];

    let lastStraight: boolean = false;

    for (let i = 0; i < graphArrFull.length; i++) {
      console.log("Current Direction: ", fullDirections[i]);
      if (lastStraight) {
        if (fullDirections[i] !== Direction.STRAIGHT) {
          graphArr.push(graphArrFull[i]);
          directions.push(fullDirections[i]);

          lastStraight = false;
        }
      } else {
        graphArr.push(graphArrFull[i]);
        directions.push(fullDirections[i]);

        if (fullDirections[i] === Direction.STRAIGHT) {
          lastStraight = true;
        }
      }
    }

    console.log("graph arr is: ", graphArr);
    console.log("original array is: ", graphArrFull);

    res.status(200).json({ graphArr, directions });
  } catch (error) {
    console.error("Error fetching requests:", error);
  }
});

export default router;
