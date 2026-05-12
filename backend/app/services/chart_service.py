"""Builds Plotly candlestick charts. Ported from hts_screener/chart.py."""
import json

import plotly.graph_objects as go
from plotly.subplots import make_subplots

import pandas as pd


def build_chart_json(df: pd.DataFrame, ticker: str, name: str, breakout_date: str | None = None) -> str:
    fig = make_subplots(rows=2, cols=1, shared_xaxes=True, row_heights=[0.7, 0.3], vertical_spacing=0.02)

    fig.add_trace(go.Candlestick(
        x=df.index, open=df["open"], high=df["high"], low=df["low"], close=df["close"],
        name=name, increasing_line_color="#ef5350", decreasing_line_color="#1976d2",
    ), row=1, col=1)

    for window, color in [(5, "#2196f3"), (20, "#ff9800"), (60, "#4caf50")]:
        ma = df["close"].rolling(window).mean()
        fig.add_trace(go.Scatter(x=df.index, y=ma, name=f"MA{window}", line=dict(color=color, width=1)), row=1, col=1)

    colors = ["#ef5350" if row["close"] >= row["open"] else "#1976d2" for _, row in df.iterrows()]
    fig.add_trace(go.Bar(x=df.index, y=df["volume"], name="Volume", marker_color=colors, showlegend=False), row=2, col=1)

    if breakout_date:
        fig.add_vline(x=breakout_date, line_dash="dash", line_color="gold", row=1, col=1)
        fig.add_annotation(x=breakout_date, y=df["high"].max(), text="🔺 Breakout", showarrow=False, font=dict(color="gold"), row=1, col=1)

    fig.update_layout(
        title=f"{name} ({ticker})",
        template="plotly_dark",
        xaxis_rangeslider_visible=False,
        height=500,
        margin=dict(l=40, r=20, t=40, b=20),
        legend=dict(orientation="h", y=1.02),
    )
    fig.update_xaxes(rangebreaks=[dict(bounds=["sat", "mon"])])
    return fig.to_json()
