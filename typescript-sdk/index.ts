/**
 * GitHub Copilot SDK for TypeScript - Basic Example
 * 
 * 這是最簡單的範例：送一則訊息並等待回覆。
 */
import { CopilotClient } from "@github/copilot-sdk";

const client = new CopilotClient();
const session = await client.createSession({ model: "gpt-4.1" });

const response = await session.sendAndWait({ prompt: "What is 2 + 2?" });
console.log("Response:", response?.data.content);

await client.stop();
process.exit(0);
