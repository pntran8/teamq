import express, { Router, Request, Response } from "express";
import { BFS } from "../pathfinding/BFS.ts";
import { DFS } from "../pathfinding/DFS.ts";
import { Point } from "../pathfinding/Point.ts";
import { parsePointsFromFile } from "../pathfinding/parsePointsFromFile.ts";
import { Graph } from "../pathfinding/Graph.ts";
const router: Router = express.Router();

//Gets all employees and their requests from database
// request.body has 8 params: startname, startlat, startlong, destname, destlat, dest long, building, floor
// response will be a JSON of an array of nodes, each nodes have a lat long
// when calling, use [var name].data to get the json response as an array
router.post("/", async function (req: Request, res: Response) {
  try {
    const { algorithm = 'BFS' } = req.body;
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

    for (const p1 of data) {
      const newPoint = new Point(p1.name, p1.lat, p1.lng);
      newGraph.addPoint(newPoint);
    }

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

    let graphArr: Point[] = [];
    if (algorithm === 'DFS') {
      const dfsInstance = new DFS();
      console.log(`Finding path using DFS from ${req.body.startName} to ${req.body.destName}`);
      graphArr = dfsInstance.dfs(
        newGraph,
        newGraph.findPoint(req.body.startName),
        newGraph.findPoint(req.body.destName),
      );
    } else {
      const bfsInstance = new BFS();
      console.log(`Finding path using BFS from ${req.body.startName} to ${req.body.destName}`);
      graphArr = bfsInstance.bfs(
        newGraph,
        newGraph.findPoint(req.body.startName),
        newGraph.findPoint(req.body.destName),
      );
    }

    res.status(200).json({ graphArr });
  } catch (error) {
    console.error("Error fetching requests:", error);
  }
});

export default router;
