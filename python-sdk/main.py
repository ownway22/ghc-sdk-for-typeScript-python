"""
GitHub Copilot SDK for Python - Basic Example

這是最簡單的範例：送一則訊息並等待回覆。
使用方式：uv run main.py
"""
import asyncio
from copilot import CopilotClient


async def main():
    # 建立並啟動 client
    client = CopilotClient()
    await client.start()

    # 建立 session
    session = await client.create_session({"model": "gpt-4.1"})

    # 送出訊息並等待回覆
    response = await session.send_and_wait({"prompt": "What is 2 + 2?"})
    if response:
        print("Response:", response.data.content)

    # 清理資源
    await session.destroy()
    await client.stop()


if __name__ == "__main__":
    asyncio.run(main())
