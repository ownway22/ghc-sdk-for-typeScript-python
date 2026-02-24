/**
 * GitHub Copilot SDK for TypeScript - Interactive Chat with Streaming
 *
 * 互動式聊天範例，支援串流回覆與自訂工具 (Custom Tool)。
 * 使用方式：pnpm run chat
 */
import { CopilotClient, defineTool } from "@github/copilot-sdk";
import * as readline from "readline";

// 定義一個自訂工具：取得天氣資訊
const getWeather = defineTool("get_weather", {
    description: "Get the current weather for a city",
    parameters: {
        type: "object",
        properties: {
            city: { type: "string", description: "The city name" },
        },
        required: ["city"],
    },
    handler: async (args: { city: string }) => {
        const { city } = args;
        // 模擬天氣資料（實際應用中會呼叫天氣 API）
        const conditions = ["sunny", "cloudy", "rainy", "partly cloudy"];
        const temp = Math.floor(Math.random() * 30) + 50;
        const condition =
            conditions[Math.floor(Math.random() * conditions.length)];
        return { city, temperature: `${temp}°F`, condition };
    },
});

async function main() {
    const client = new CopilotClient();

    try {
        const session = await client.createSession({
            model: "gpt-4.1",
            streaming: true,
            tools: [getWeather],
        });

        // 監聽串流回覆（加上 null check 避免 undefined 寫入）
        session.on("assistant.message_delta", (event) => {
            const delta = event.data.deltaContent;
            if (delta) {
                process.stdout.write(delta);
            }
        });

        const rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout,
        });

        console.log("🤖 GitHub Copilot SDK - TypeScript Interactive Chat");
        console.log(
            "   Try: 'What's the weather in Taipei?' or type 'exit' to quit\n"
        );

        const prompt = () => {
            rl.question("You: ", async (input) => {
                if (input.toLowerCase() === "exit") {
                    rl.close();
                    await session.destroy();
                    await client.stop();
                    process.exit(0);
                    return;
                }

                try {
                    process.stdout.write("Assistant: ");
                    await session.sendAndWait({ prompt: input });
                    console.log("\n");
                } catch (err) {
                    console.error("\n[Error]", (err as Error).message);
                }
                prompt();
            });
        };

        prompt();
    } catch (err) {
        console.error("Failed to initialize:", (err as Error).message);
        await client.stop();
        process.exit(1);
    }
}

main();
