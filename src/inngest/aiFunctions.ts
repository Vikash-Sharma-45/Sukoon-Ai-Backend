import { inngest } from "./index";
import { logger } from "../utils/logger";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const genAI = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY || "AIzaSyAqoZrLTlifr7H7QniScDYYnuRGNjGacRI"
});

export const processChatMesssage = inngest.createFunction(
    {id: "process-chat-message"},
    {event: "therapy/session.message"},
    async ({event, step}) => {
        try {
            const {
                message,
                history,
                memory = {
                    userProfile:{
                        emotionalState: [],
                        riskLevel: 0,
                        preferences: {}
                    },
                    sessionContext:{
                        currentTechnique: [],
                    }, 
                },
                goals = [],
                systemPrompt,
            } = event.data;

            logger.info("Processing chat message:", {
                message,
                historyLength: history?.length,
            });

            const analysis = await step.run("analyze-message", async ()=> {
                try{
                    const prompt = `Analyze this therapy message and provide insights. Return ONLY a valid JSON object with no markdown formating or additional text.
                    Message: ${message}
                    Context: ${JSON.stringify({ memory, goals })}
                    Required JSON structure:
                        {
                            "emotionalState": "string",
                            "themes": ["string"],
                            "riskLevel": number,
                            "recommendedApproach": "string",
                            "progressIndicators": ["string"]
                        }
                    `;


                    const response = await genAI.models.generateContent({
                        model: "gemini-2.0-flash",
                        contents: "Explain How Ai works in a few words",
                    });

                    const text = response.text;
                    logger.info("Recieved analysis from Gemini:", { text });

                    const cleanText = text?.replace(/```json\n|\n```/g, "").trim();
                    const parsedAnalysis = JSON.parse(cleanText || "{}");

                    logger.info("Successfully parsed analysis: ", parsedAnalysis);
                    return parsedAnalysis;


                }catch(error){
                    logger.error("Error in message analysis", {error, message});
                    return {
                        emotionalState: "neutral",
                        themes: [],
                        riskLevel: 0,
                        recommendedApproach: "supportive",
                        progressIndicator: [],
                    };
                }
            });


            // update memory
            const updatedMemory = await step.run("update-memory", async () => {
                if(analysis.emotionalState) {
                    memory.userProfile.emotionalState.push(analysis.emotionalState);
                }

                if(analysis.themes) {
                    memory.sessionContext.conversationThemes.push(...analysis.themes);
                }

                if(analysis.riskLevel) {
                    memory.userProfile.riskLevel = analysis.riskLevel;
                }
                return memory;
            });

            // if high risk is detected, trigger an alert
            if(analysis.riskLevel > 4) {
                await step.run("trigger-risk-alert", async () => {
                    logger.warn("High risk level detected in the chat message : ",{
                        message,
                        riskLevel: analysis.riskLevel,
                    });
                });
            }

            // generate a therapeutic response
            const response = await step.run("generate-response", async ()=> {
                try{
                    const prompt = `${systemPrompt}
          
                        Based on the following context, generate a therapeutic response:
                        Message: ${message}
                        Analysis: ${JSON.stringify(analysis)}
                        Memory: ${JSON.stringify(memory)}
                        Goals: ${JSON.stringify(goals)}
                        
                        Provide a response that:
                        1. Addresses the immediate emotional needs
                        2. Uses appropriate therapeutic techniques
                        3. Shows empathy and understanding
                        4. Maintains professional boundaries
                        5. Considers safety and well-being`;
                    const response = await genAI.models.generateContent({
                        model: "gemini-2.0-flash",
                        contents: prompt,
                    });

                    const results = response.text;
                    const responseText = results?.trim();
                    logger.info("Generated  response :", {responseText});
                    return responseText;

                }catch(error){
                    logger.error("Error generating response:", {error, message});
                    return "I'm here to support you. Could tell more about what's on your mind?";
                }
            })
        }catch(error) {}
    }
) 