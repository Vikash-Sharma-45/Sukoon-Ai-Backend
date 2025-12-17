import mongoose, { Document, Schema, model } from "mongoose";

export interface IChatMessage {
    role: "User" | "Assistant";
    content: string;
    timestamp: Date;
    metadata?: {
        technique: string;
        goal: string;
        progress: any[];
    };
}

export interface IChatSession {
    sessionId: string;
    message: IChatMessage[];
    createdAt: Date;
    updatedAt: Date; 
}


const chatMessageSchema = new Schema<IChatMessage>({
    role: {
        type: String,
        enum: ["User", "Assistant"],
        required: true,
    },
    content: {
        type: String,
        required: true,
    },
    timestamp: {
        type: Date,
        default: Date.now,
    },
    metadata: {
        technique: String,
        goal: String,
        progress: [Schema.Types.Mixed],
    },
});

const chatSessionSchema = new Schema<IChatSession> (
    {
        sessionId: {
            type: String,
            required: true,
            unique: true,
        },
        message: [chatMessageSchema],
},
{
    timestamps: true,
}
);

export const ChatSession = model<IChatSession>(
    "ChatSession",
    chatSessionSchema
);