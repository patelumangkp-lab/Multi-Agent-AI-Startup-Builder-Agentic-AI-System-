import aiosqlite
from langgraph.checkpoint.sqlite.aio import AsyncSqliteSaver
from utils.logger import get_logger

logger = get_logger(__name__)

_saver = None
_conn = None

async def get_checkpointer() -> AsyncSqliteSaver:
    global _saver, _conn
    if _saver is None:
        db_path = "checkpoints.db"
        logger.info(f"Initializing LangGraph checkpointer at {db_path}")
        _conn = await aiosqlite.connect(db_path, check_same_thread=False)
        _saver = AsyncSqliteSaver(_conn)
        await _saver.setup()
    return _saver
