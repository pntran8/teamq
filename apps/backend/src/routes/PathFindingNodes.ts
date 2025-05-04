import express, { Router, Request, Response, NextFunction } from "express";
import { Prisma } from "database";
import PrismaClient from "../bin/prisma-client";
import createError from "http-errors";

const router: Router = express.Router();

//Gets info from database with the correct employee ID
router.get("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const floor = parseInt(req.query.floor as string);
    const building = req.query.building as string;

    const nodes = await PrismaClient.nodes.findMany({
      where: {
        floor: isNaN(floor) ? undefined : floor,
        building,
      },
      orderBy: { name: "asc" },
    });
    console.log("Fetched all nodes:", nodes.length);
    res.status(200).json(nodes);
  } catch (error) {
    console.error("Error fetching nodes:", error);
    next(createError(500, "Internal server error fetching nodes"));
  }
});

/**
 * @route POST /
 * api/nodes
 * @desc Create a new node
 * @access Admin
 */
router.post("/", async (req: Request, res: Response, next: NextFunction) => {
  /**
   * Expected body: {
   *   name: string,
   *   lat: number,
   *   lng: number,
   *   connections: string[],
   *   building: string,
   *   floor: number
   * }
   */
  try {
    const { name, lat, lng, connections, building, floor } = req.body;
    if (
      !name ||
      lat === undefined ||
      lng === undefined ||
      !Array.isArray(connections) ||
      !building ||
      floor === undefined
    ) {
      return next(
        createError(
          400,
          "Missing required fields: name, lat, lng, connections, building, floor",
        ),
      );
    }
    const node = await PrismaClient.nodes.create({
      data: { name, lat, lng, connections, building, floor },
    });
    console.log("Node created successfully:", node.name);
    res.status(201).json(node);
  } catch (error) {
    console.error("Error creating node:", error);
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return next(
        createError(409, `A node with the name "${name}" already exists.`),
      );
    }
    next(createError(500, "Internal server error creating node"));
  }
});

/**
 * @route PUT /api/nodes/:name
 * @desc Update an existing node
 * @access Admin
 */
router.put(
  "/:name",
  async (req: Request, res: Response, next: NextFunction) => {
    /**
     * Expected body: {
     *   lat?: number,
     *   lng?: number,
     *   connections?: string[],
     *   building?: string,
     *   floor?: number
     * }
     */
    try {
      const { name } = req.params;
      const { lat, lng, connections, building, floor } = req.body;
      const node = await PrismaClient.nodes.update({
        where: { name },
        data: {
          ...(lat !== undefined && { lat }),
          ...(lng !== undefined && { lng }),
          ...(connections !== undefined && { connections }),
          ...(building !== undefined && { building }),
          ...(floor !== undefined && { floor }),
        },
      });
      console.log(`Node "${name}" updated successfully.`);
      res.status(200).json(node);
    } catch (error) {
      console.error("Error updating node:", error);
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2025"
      ) {
        return next(
          createError(404, `Node with name "${req.params.name}" not found.`),
        );
      }
      next(createError(500, "Internal server error updating node"));
    }
  },
);

/**
 * @route DELETE /api/nodes/:name
 * @desc Delete a node and remove it from all connections
 * @access Admin
 */
router.delete(
  "/:name",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { name } = req.params;
      const nodeToDelete = await PrismaClient.nodes.findUnique({
        where: { name },
      });
      if (!nodeToDelete) {
        return next(createError(404, `Node with name "${name}" not found.`));
      }

      await PrismaClient.$transaction(async (prisma) => {
        const nodesToUpdate = await prisma.nodes.findMany({
          where: { connections: { has: name } },
        });

        for (const node of nodesToUpdate) {
          const newConnections = node.connections.filter(
            (conn) => conn !== name,
          );
          await prisma.nodes.update({
            where: { name: node.name },
            data: { connections: newConnections },
          });
          console.log(
            `Removed connection to "${name}" from node "${node.name}"`,
          );
        }

        await prisma.nodes.delete({ where: { name } });
        console.log(`Node "${name}" deleted successfully.`);
      });

      res.status(200).json({
        message: `Node '${name}' deleted and removed from all connections.`,
      });
    } catch (error) {
      console.error("Error deleting node:", error);
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2025"
      ) {
        return next(
          createError(
            404,
            `Node with name "${req.params.name}" not found during deletion process.`,
          ),
        );
      }
      next(createError(500, "Internal server error deleting node"));
    }
  },
);

export default router;
