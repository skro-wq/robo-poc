export interface Holding {
  ticker: string;
  name: string;
  quantity: number;
  avg_cost: number;
  current_price: number | null;
  pnl_pct: number | null;
  pnl_krw: number | null;
}

export interface ScreenerResult {
  회사명: string;
  종목코드: string;
  업종: string;
  시장: string;
  yf_ticker: string;
  종가: number;
  등락률: number;
  거래량: number;
  거래량배율: number;
  돌파일?: string;
  돌파종가?: number;
  조정률?: number;
}

export interface StrategyParams {
  type: "breakout" | "pullback" | "both";
  market: "KOSPI" | "KOSDAQ" | "both";
  lookback: number;
  vol_multiplier: number;
  max_drawdown_pct: number;
  breakout_window: number;
  sector_bias: string;
  min_price: number;
}

export interface Strategy {
  id: number;
  name: string;
  description: string;
  params: StrategyParams;
  is_preset: boolean;
  is_public: boolean;
  upvotes: number;
  forked_from_id: number | null;
  author_name: string;
  is_mine: boolean;
  has_voted: boolean;
  created_at: string;
}

export interface IndexSnapshot {
  name: string;
  ticker: string;
  close: number;
  change_pct: number;
  above_ma20: boolean;
  above_ma60: boolean;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}
