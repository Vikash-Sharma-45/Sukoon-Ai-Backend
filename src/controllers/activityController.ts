import { Request, Response, NextFunction } from "express";
import { Activity, IActivity } from "../models/Activity";
import { logger } from "../utils/logger";

export const logActivity = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try{
        const {type, name, description, duration, difficulty, feedback} = req.body;
        const userId = req.user._id;
        if(!userId) {
            return res.status(401).json({message: "User is not authenticated"});
        }

        const activity = new Activity({
            userId,
            type,
            name,
            description,
            duration,
            difficulty,
            feedback,
            timestamp: new Date(),
        });

        await activity.save();
        logger.info(`Activity logged for user ${userId}`);

        res.status(202).json({
            success: true,
            data: activity,
        });
    } catch(error) {
        next(error);
    }
};