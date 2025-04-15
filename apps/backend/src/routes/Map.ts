import express, { Router, Request, Response } from 'express';
import { bfs } from '../pathfinding/BFS.ts';
import { Point } from '../pathfinding/Point.ts';
import { parsePointsFromFile } from '../pathfinding/parsePointsFromFile.ts';
import {Graph} from "../pathfinding/Graph.ts";
const router: Router = express.Router();

//Gets all employees and their requests from database
// request.body has 5 params: filepath (to json file of nodes), startlat, startlong, destlat, dest long
// response will be a JSON of an array of nodes, each nodes have a lat long
// when calling, use [var name].data to get the json response as an array
router.post('/', async function (req: Request, res: Response) {
    try {
        const newGraph = new Graph();
        for(const [key, value] in )

        const graphArr = bfs(
            parsePointsFromFile(req.body.filePath),
            new Point('AB', req.body.startLat, req.body.startLong),
            new Point('AM', req.body.destLat, req.body.destLong)
        );
        //console.log('req body in Map.ts: ', req.body);
        //console.log('parse point from file: ', parsePointsFromFile(req.body.filePath));
        console.log('graph arr: ', graphArr);
        res.status(200).json({ graphArr }); // This must be done in one line. Doing setStatus, then Json will give an error
    } catch (error) {
        console.error('Error fetching requests:', error);
    }
});

export default router;
