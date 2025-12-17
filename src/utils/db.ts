import mongoose from 'mongoose';
import { logger } from './logger';

const MONGO_URI = 
process.env.MONGO_URI || "mongodb+srv://vikashsharmavk58_db_user:fRmxAVAeEEqkznMN@ai-therapy-agent.vguzowi.mongodb.net/?appName=ai-therapy-agent";

export const connectDB = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        logger.info('Connected to MongoDB Atlas');
    } catch (error) {
        logger.error('Failed connecting to MongoDB Atlas', error);
        process.exit(1);
    }
}