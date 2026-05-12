from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, SessionLocal, engine
from app.core.seed import run_seed
from app.routers import chat, charts, market, portfolio, screener, settings, strategies


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        run_seed(db)
    finally:
        db.close()
    yield


app = FastAPI(title="TradingPick API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "https://*.vercel.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(portfolio.router)
app.include_router(screener.router)
app.include_router(chat.router)
app.include_router(charts.router)
app.include_router(market.router)
app.include_router(strategies.router)
app.include_router(settings.router)


@app.get("/health")
def health():
    return {"status": "ok", "version": "0.1.0"}
