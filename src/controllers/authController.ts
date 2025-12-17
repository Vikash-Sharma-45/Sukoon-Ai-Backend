import { Request, Response } from "express";
import { User } from "../models/user"
import { Session } from "../models/sessions"
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");


export const register = async (req: Request, res: Response) => {
    try{
        const { name, email, password} = req.body;
        if(!name || !email || !password) {
            return res.status(400).json({message: "name , email and password are required"});
        }

        //check if user already exists

        const existingUser = await User.findOne({email});
        if(existingUser) {
            return res.status(409).json({message: "Email is already in use"});
        }

        // hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // create new user

        const user = new User({name, email, password: hashedPassword});
        await user.save();

        res.status(201).json({
           user: {
                _id: user._id,
                name: user.name,
                email: user.email
           },
           message: "User registered successfully",
        });
    } catch (error) {
        return res.status(500).json({message: "Server Error", error});
    }
}

// Login 
export const login = async (req: Request, res: Response) => {
    try{
        const {email, password} = req.body;
        if(!email || !password) {
            return res.status(400).json({message: "Email and Password are required"});
        }

        //find user 
        const user = await User.findOne({email});
        if(!user) {
            return res.status(401).json({message: "Invalid Email or Password"});
        }

        // verify password
        const isPasswordVlid = await bcrypt.compare(password, user.password);
        if(!isPasswordVlid) {
            return res.status(401).json({message: "Invalid Email or Password"});
        }

        //generate JWT Token
        const token = jwt.sign(
            {userId: user._id},
            process.env.JWT_SECRET || "your-secret-key",
            {expiresIn : "24h"}
        );

        //create session
        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + 24);

        const session = new Session({
            userId: user._id,
            token,
            expiresAt,
            deviceInfo: req.headers["user-agent"],
        });
        await session.save();

        res.json({
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
            },
            token,
            message: "Login Successfull",
        });
    }catch(error){
        res.status(500).json({message: "Server Error", error});
    }
};

export const logout = async (req: Request, res: Response) => {
    try {
        const token = req.header("Authorization")?.replace("Bearer ", "");
        if(!token) {
            await Session.deleteOne({token});
        }
        res.json({message: "Logged out successfully"});
    } catch(error) {
        res.status(500).json({message: "Server Error", error});
    }
};

