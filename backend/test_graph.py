import sys
import asyncio
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()
sys.path.insert(0, str(Path(__file__).resolve().parent))

from graph.startup_graph import get_startup_graph

async def main():
    try:
        print("Compiling graph...")
        graph = await get_startup_graph()
        print("Done!", graph)
    except Exception as e:
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(main())
