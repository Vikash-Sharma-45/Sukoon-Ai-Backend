import { Request, Response, NextFunction } from "express";
const jwt =  require("jsonwebtoken");
import { User } from "../models/user"; 

// Extend express request type to include user

declare global {
    namespace Express {
        interface Request {
            user?: any;
        }
    }
}

export const auth = async (req: Request, res: Response, next: NextFunction) => {
    try{
        const token = req.header("Authorization")?.replace("Bearer ", "");
        if(!token) {
            return res.status(401).json({message: "Authentication Required"});
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET || "your-secret-key"
        ) as any;
        const user = await User.findById(decoded.userId);
        if(!user) {
            return res.status(401).json({message: "User not found"});
        }
        req.user = user;
        next();
    }catch(error) {
        res.status(401).json({message: "Invalid authentication token"});

    }
};