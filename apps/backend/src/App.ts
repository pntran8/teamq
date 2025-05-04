import createError, { HttpError } from "http-errors";
import express, { Express, NextFunction, Request, Response } from "express";
import cookieParser from "cookie-parser";
import logger from "morgan";
import dotenv from "dotenv";

dotenv.config();

import employeeRouter from "./routes/Employee.ts";
import assignedRouter from "./routes/Assigned.ts";
import directoryRouter from "./routes/Directory.ts";
import InterpreterRouter from "./routes/InterpreterRequest.ts";
import EquipmentRouter from "./routes/EquipmentRequest.ts";
import TransportationRouter from "./routes/TransportationRequest.ts";
import MaintenanceRouter from "./routes/MaintenanceRequest.ts";
import serviceRouter from "./routes/ServiceRequest.ts";
import SanitationRouter from "./routes/SanitationRequest.ts";
import deleteCardRouter from "./routes/DeleteCard";
import { API_ROUTES } from "common/src/constants.ts";
import mapRouter from "./routes/Map.ts";
import nodeRouter from "./routes/PathFindingNodes.ts";
import messagesRouter from "./routes/Messages.ts";
import handMotionRouter from "./routes/HandMotion.ts";

const app: Express = express(); // Set up the backend
var cors = require("cors");
// Define the CORS options
const corsOptions = {
  credentials: true,
  origin: [
    "http://localhost:3001",
    "http://localhost:3000",
    "http://localhost:5000",
    "http://d5u6jefaiu7o6.cloudfront.net:443",
  ], // Whitelist the domains you want to allow
};
app.use(cors(corsOptions));
app.use(express.json());

// Setup generic middlewear
app.use(
  logger("dev", {
    stream: {
      // This is a "hack" that gets the output to appear in the remote debugger :)
      write: (msg) => console.info(msg),
    },
  }),
); // This records all HTTP requests

app.use(express.json()); // This processes requests as JSON
app.use(express.urlencoded({ extended: false })); // URL parser
app.use(cookieParser()); // Cookie parser

// Setup routers. ALL ROUTERS MUST use /api as a start point, or they
// won't be reached by the default proxy and prod setup
app.use(API_ROUTES.EMPLOYEE, employeeRouter);
app.use(API_ROUTES.ASSIGNED, assignedRouter);
app.use(API_ROUTES.INTERPRETERREQUEST, InterpreterRouter);
app.use(API_ROUTES.EQUIPMENTREQUEST, EquipmentRouter);
app.use(API_ROUTES.MAINTTENANCEREQUEST, MaintenanceRouter);
app.use(API_ROUTES.TRANSPORTATIONREQUEST, TransportationRouter);
app.use(API_ROUTES.SANITATIONREQUEST, SanitationRouter);
app.use(API_ROUTES.SERVICEREQUEST, serviceRouter);
app.use(API_ROUTES.DIRECTORY, directoryRouter);
app.use(API_ROUTES.DELETE, deleteCardRouter);
app.use(API_ROUTES.MAPPING, mapRouter);
app.use(API_ROUTES.NODES, nodeRouter);
app.use(API_ROUTES.MESSAGES, messagesRouter);
app.use(API_ROUTES.HANDMOTION, handMotionRouter);

// gg maps api key endpoint
app.get("/api/maps/key", (req: Request, res: Response, next: NextFunction) => {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey) {
    console.error(
      "Google Maps API Key not found in backend environment variables.",
    );
    return next(createError(500, "Maps API Key configuration error."));
  }
  res.json({ apiKey });
});

// auth0 domain key
app.get(
  "/api/authodom/key",
  (req: Request, res: Response, next: NextFunction) => {
    const authDomain = process.env.REACT_APP_AUTH0_DOMAIN;

    if (!authDomain) {
      console.error(
        "Auth0 Domain API Key not found in backend environment variables.",
      );
      return next(
        createError(500, "Auth0 Domain API Key configuration error :("),
      );
    }
    res.json({ authDomain });
  },
);

// auth0 client key
app.get(
  "/api/authocli/key",
  (req: Request, res: Response, next: NextFunction) => {
    const authCli = process.env.REACT_APP_AUTH0_CLIENT_ID;

    if (!authCli) {
      console.error(
        "Auth0 Client API Key not found in backend environment variables.",
      );
      return next(
        createError(500, "Auth0 Client API Key configuration error :("),
      );
    }
    res.json({ authCli });
  },
);

//console.log(API_ROUTES);
/*
backend:dev:   HEALTHCHECK: '/api/healthcheck',
backend:dev:   SCORE: '/api/score',
backend:dev:   EMPLOYEE: '/api/employee',
backend:dev:   REQUESTS: '/api/servicereqs',
backend:dev:   ASSIGNED: '/api/assigned',
backend:dev:   INTERPRETER: '/api/interpreter'
 */
//Note, link will be http://localhost:3000:/api/*   Replacing * with name

//app.use(API_ROUTES.SERVICEREQUEST, serviceRequest);
/**
 * Catch all 404 errors, and forward them to the error handler
 */
app.use((req: Request, res: Response, next: NextFunction) => {
  // Have the next (generic error handler) process a 404 error
  next(createError(404));
});

/**
 * Generic error handler
 */
app.use((err: HttpError, req: Request, res: Response) => {
  // Provide the error message
  res.statusMessage = err.message;

  res.locals.error = req.app.get("env") === "development" ? err : {};

  // Reply with the error
  res.status(err.status || 500);
});

// Export the backend, so that www.ts can start it
export default app;
