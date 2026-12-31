import { useEffect, useState } from 'react';
import { Activity, ArrowDownToLine, ArrowUpFromLine, CandlestickChart, ChevronDown, CircleHelp, Menu, Search, Settings2, ShieldCheck, Wallet } from 'lucide-react';

type Level = { price: number; amount: number };
type Trade = { price: number; amount: number; side: 'buy' | 'sell'; time: string };
const initialAsks: Level[] = [
  { price: 146.28, amount: 12.42 }, { price: 146.25, amount: 8.16 }, { price: 146.22, amount: 5.72 },
  { price: 146.19, amount: 18.05 }, { price: 146.16, amount: 3.84 }, { price: 146.13, amount: 9.31 },
];
const initialBids: Level[] = [
  { price: 146.10, amount: 7.22 }, { price: 146.07, amount: 14.16 }, { price: 146.04, amount: 6.52 },
  { price: 146.01, amount: 11.05 }, { price: 145.98, amount: 4.84 }, { price: 145.95, amount: 16.31 },
];
const initialTrades: Trade[] = [
  { price: 146.10, amount: 0.82, side: 'buy', time: '12:40:18' },
  { price: 146.08, amount: 1.24, side: 'sell', time: '12:40:12' },
  { price: 146.12, amount: 0.36, side: 'buy', time: '12:39:58' },
  { price: 146.11, amount: 2.10, side: 'buy', time: '12:39:41' },
  { price: 146.07, amount: 0.55, side: 'sell', time: '12:39:26' },
];
const money = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function App() {
  const [apiStatus, setApiStatus] = useState('checking');
  const [tab, setTab] = useState<'buy' | 'sell'>('buy');
  const [orderType, setOrderType] = useState<'limit' | 'market'>('limit');
  const [price, setPrice] = useState('146.10');
  const [amount, setAmount] = useState('');
  const [asks] = useState(initialAsks);
  const [bids] = useState(initialBids);
  const [trades] = useState(initialTrades);
  const [activePanel, setActivePanel] = useState('Open Orders');
  useEffect(() => {
    const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8787';
    fetch(`${base}/api/health`).then(r => r.ok ? r.json() : Promise.reject()).then(() => setApiStatus('online')).catch(() => setApiStatus('offline'));
  }, []);
  const total = Number(amount || 0) * (orderType === 'limit' ? Number(price || 0) : 146.10);
  return <div className="app-shell">
    <header className="topbar">
      <div className="brand"><div className="brand-mark">S</div><span>Solstice<span className="brand-light"> Exchange</span></span></div>
      <nav className="main-nav"><a className="selected">Markets</a><a>Trade</a><a>Assets</a><a>History</a></nav>
      <div className="top-actions"><span className={`api-pill ${apiStatus}`}><i/> API {apiStatus}</span><button className="icon-btn"><CircleHelp size={17}/></button><button className="outline-btn"><Wallet size={16}/> Connect wallet</button><button className="menu-btn"><Menu/></button></div>
    </header>
    <main>
      <section className="market-strip">
        <div className="pair"><div className="coin-icon">◎</div><div><div className="pair-name">SOL / USDC <ChevronDown size={14}/></div><div className="muted tiny">Solana <span className="dot-sep">•</span> Spot</div></div></div>
        <div className="ticker"><span className="muted tiny">Last price</span><strong className="green">146.10</strong><span className="green tiny">+2.41%</span></div>
        <div className="ticker"><span className="muted tiny">24h change</span><strong className="green">+3.44</strong></div>
        <div className="ticker"><span className="muted tiny">24h high</span><strong>148.92</strong></div>
        <div className="ticker"><span className="muted tiny">24h low</span><strong>141.08</strong></div>
        <div className="ticker"><span className="muted tiny">24h volume (SOL)</span><strong>82,491.62</strong></div>
      </section>
      <div className="notice"><ShieldCheck size={15}/> <span>DEVNET PREVIEW — Prices, balances, order book and trades below are illustrative demo data. No real orders or funds are processed.</span></div>
      <section className="workspace">
        <div className="chart-card panel">
          <div className="panel-heading"><div className="heading-title"><CandlestickChart size={17}/> Price chart <span className="muted">SOL/USDC</span></div><div className="timeframes"><button>1m</button><button className="active">15m</button><button>1H</button><button>4H</button><button>1D</button><button className="tool-btn"><Settings2 size={15}/></button></div></div>
          <div className="chart-summary"><strong>146.10</strong><span className="green">+2.41% (24h)</span><span className="muted">O 145.72&nbsp;&nbsp; H 146.44&nbsp;&nbsp; L 145.61&nbsp;&nbsp; C 146.10</span></div>
          <div className="chart-area"><div className="chart-grid">{[148,147,146,145,144].map(v=><div className="gridline" key={v}><span>{v.toFixed(2)}</span></div>)}</div><svg viewBox="0 0 900 300" preserveAspectRatio="none" className="candles" aria-label="Illustrative candlestick chart">
            <defs><linearGradient id="fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#20c997" stopOpacity=".18"/><stop offset="1" stopColor="#20c997" stopOpacity="0"/></linearGradient></defs>
            <path d="M0 225 L40 210 L80 224 L120 180 L160 193 L200 160 L240 174 L280 146 L320 158 L360 132 L400 150 L440 111 L480 125 L520 98 L560 120 L600 88 L640 105 L680 73 L720 88 L760 61 L800 80 L840 48 L900 58 L900 300 L0 300Z" fill="url(#fill)"/>
            {Array.from({length:42},(_,i)=>{const x=18+i*21;const y=220-i*3.8+Math.sin(i*1.7)*20;const up=Math.sin(i*2.4)>.05;const h=10+Math.abs(Math.sin(i*3.1))*18;return <g key={i}><line x1={x+5} y1={y-12} x2={x+5} y2={y+h+9} stroke={up?'#20c997':'#f05d6c'} strokeWidth="1.4"/><rect x={x} y={up?y:y+3} width="10" height={h} rx="1" fill={up?'#20c997':'#f05d6c'}/></g>})}
            <path d="M0 220 L40 210 L80 224 L120 180 L160 193 L200 160 L240 174 L280 146 L320 158 L360 132 L400 150 L440 111 L480 125 L520 98 L560 120 L600 88 L640 105 L680 73 L720 88 L760 61 L800 80 L840 48 L900 58" fill="none" stroke="#20c997" strokeWidth="2"/>
            <line x1="0" y1="110" x2="900" y2="110" stroke="#20c997" strokeDasharray="5 5" opacity=".7"/>
          </svg><div className="chart-times"><span>08:00</span><span>09:30</span><span>11:00</span><span>12:30</span><span>14:00</span><span>15:30</span></div></div>
          <div className="chart-foot"><span><i className="legend green-bg"/> Demo market data</span><span className="muted">Chart feed integration pending</span></div>
        </div>
        <div className="book-card panel">
          <div className="panel-heading"><div className="heading-title">Order book</div><button className="tool-btn"><Settings2 size={15}/></button></div>
          <div className="book-labels"><span>Price (USDC)</span><span>Amount (SOL)</span><span>Total</span></div>
          <div className="levels asks">{asks.map((l,i)=><div className="level" key={i}><span className="red">{money(l.price)}</span><span>{l.amount.toFixed(3)}</span><span>{(l.price*l.amount).toFixed(2)}</span><i style={{width:`${20+i*12}%`}}/></div>)}</div>
          <div className="mid-price"><strong>146.10</strong><span className="green">≈ $146.10</span></div>
          <div className="levels bids">{bids.map((l,i)=><div className="level" key={i}><span className="green">{money(l.price)}</span><span>{l.amount.toFixed(3)}</span><span>{(l.price*l.amount).toFixed(2)}</span><i style={{width:`${25+i*10}%`}}/></div>)}</div>
        </div>
        <div className="order-card panel">
          <div className="panel-heading"><div className="heading-title">Place order</div><button className="tool-btn"><Settings2 size={15}/></button></div>
          <div className="buy-sell"><button className={tab==='buy'?'buy-active':''} onClick={()=>setTab('buy')}>Buy SOL</button><button className={tab==='sell'?'sell-active':''} onClick={()=>setTab('sell')}>Sell SOL</button></div>
          <div className="order-types"><button className={orderType==='limit'?'chosen':''} onClick={()=>setOrderType('limit')}>Limit</button><button className={orderType==='market'?'chosen':''} onClick={()=>setOrderType('market')}>Market</button></div>
          <label className="field-label">Price <span>USDC</span></label><div className="input-wrap"><input value={orderType==='market'?'Market price':price} disabled={orderType==='market'} onChange={e=>setPrice(e.target.value)}/><span>USDC</span></div>
          <label className="field-label">Amount <span>SOL</span></label><div className="input-wrap"><input value={amount} onChange={e=>setAmount(e.target.value)} placeholder="0.00" inputMode="decimal"/><span>SOL</span></div>
          <div className="percent-row">{['25%','50%','75%','100%'].map(v=><button key={v}>{v}</button>)}</div>
          <div className="order-info"><span className="muted">Available</span><strong>— USDC</strong></div><div className="order-info"><span className="muted">Est. total</span><strong>{total?money(total):'—'} USDC</strong></div>
          <button className={`submit-btn ${tab}`} disabled>{tab==='buy'?'Buy SOL':'Sell SOL'} <span>— Demo only</span></button>
          <div className="fee-note">Trading fee: not configured</div>
        </div>
      </section>
      <section className="bottom-panel panel"><div className="bottom-tabs">{['Open Orders','Order History','Trade History','Assets'].map(p=><button key={p} className={activePanel===p?'active':''} onClick={()=>setActivePanel(p)}>{p}</button>)}</div><div className="empty-state"><Activity size={22}/><strong>{activePanel}</strong><span>No {activePanel.toLowerCase()} yet</span><small>Connect the account and backend services in a later development phase.</small></div></section>
      <footer><span>© 2026 Solstice Exchange · Phase 1 prototype</span><span>Solana Devnet target <i className="legend yellow-bg"/> Not connected</span></footer>
    </main>
  </div>;
}
