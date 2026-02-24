"""
GitHub Copilot SDK for Python - Interactive Chat with Streaming

互動式聊天範例，支援串流回覆與自訂工具 (Custom Tool)。
使用方式：uv run chat.py
"""
import asyncio
from pydantic import BaseModel, Field
from copilot import CopilotClient, define_tool
import random


# 定義自訂工具的參數模型
class WeatherParams(BaseModel):
    city: str = Field(description="The city name")


# 使用 @define_tool 裝飾器定義自訂工具
@define_tool(description="Get the current weather for a city")
async def get_weather(params: WeatherParams) -> str:
    """模擬天氣資料（實際應用中會呼叫天氣 API）"""
    conditions = ["sunny", "cloudy", "rainy", "partly cloudy"]
    temp = random.randint(50, 80)
    condition = random.choice(conditions)
    return f"{params.city}: {temp}°F, {condition}"


async def main():
    client = CopilotClient()
    await client.start()

    session = await client.create_session({
        "model": "gpt-4.1",
        "streaming": True,
        "tools": [get_weather],
    })

    # 監聽串流回覆
    done = asyncio.Event()

    def on_event(event):
        if event.type.value == "assistant.message_delta":
            delta = event.data.delta_content or ""
            print(delta, end="", flush=True)
        elif event.type.value == "session.idle":
            done.set()

    session.on(on_event)

    print("🤖 GitHub Copilot SDK - Python Interactive Chat")
    print("   Try: 'What's the weather in Taipei?' or type 'exit' to quit\n")

    while True:
        try:
            user_input = input("You: ")
        except (EOFError, KeyboardInterrupt):
            break

        if user_input.lower() == "exit":
            break

        done.clear()
        print("Assistant: ", end="", flush=True)
        await session.send({"prompt": user_input})
        await done.wait()
        print("\n")

    await session.destroy()
    await client.stop()
    print("Goodbye!")


if __name__ == "__main__":
    asyncio.run(main())
