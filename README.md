# ChainIntel — Multi-Chain Wallet & Token Intelligence

One dashboard to replace Etherscan, BscScan, Solscan, and mempool.space. Paste any wallet or token address and get a complete portfolio view or token report instantly.

## Features

- **Wallet portfolio** — native balance, token holdings with USD values, NFTs, and spam filtering across Ethereum, BNB Chain, Polygon, Base, Arbitrum, Solana, and Bitcoin.
- **Token scanner** — market cap, supply, holder count, top-10 distribution chart, verification status, and DEX metrics.
- **Security analysis** — GoPlus-powered risk score with honeypot detection, tax rates, mint authority, LP lock, and more.
- **Auto-detection** — paste any address; BTC/SOL/EVM is detected automatically.
- **Dark mode** by default with a light toggle.
- **Fully responsive** — mobile-friendly card layout on small screens.

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router), TypeScript |
| Styling | Tailwind CSS v4 + shadcn-style components |
| Data fetching | TanStack Query (React Query) |
| Charts | Recharts |
| Icons | lucide-react |
| Validation | Zod |

## Setup

### 1. Clone and install

```bash
git clone <repo>
cd <repo>
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env.local
# edit .env.local and fill in your API keys
```

| Variable | Source | Required |
|---|---|---|
| `ETHERSCAN_API_KEY` | [etherscan.io/apis](https://etherscan.io/apis) | Yes |
| `MORALIS_API_KEY` | [moralis.com](https://moralis.com) | Yes |
| `COINGECKO_API_KEY` | [coingecko.com/en/api](https://coingecko.com/en/api) | Yes |
| `GOPLUS_APP_KEY` | [gopluslabs.io](https://gopluslabs.io) | Optional |
| `GOPLUS_APP_SECRET` | [gopluslabs.io](https://gopluslabs.io) | Optional |
| `HELIUS_API_KEY` | [helius.dev](https://helius.dev) | Optional |

### 3. Run locally

```bash
npm run dev
# open http://localhost:3000
```

### 4. Deploy to Vercel

1. Push to GitHub
2. Import the repo in [vercel.com](https://vercel.com)
3. Add the same env vars in **Settings → Environment Variables**
4. Deploy

## Test addresses

| Type | Address |
|---|---|
| ETH wallet (vitalik.eth) | `0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045` |
| ERC-20 token (USDT on Ethereum) | `0xdAC17F958D2ee523a2206206994597C13D831ec7` |
| BNB Chain token (USDT on BSC) | `0x55d398326f99059fF775485246999027B3197955` |
| Bitcoin wallet | `bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh` |

## Architecture

```
app/
  page.tsx                    # Landing + search bar
  wallet/[address]/page.tsx   # Wallet portfolio dashboard
  token/[address]/page.tsx    # Token scanner
  api/
    detect/route.ts           # Address type detection
    wallet/route.ts           # Wallet portfolio data
    token/route.ts            # Token report data
    security/route.ts         # Security report
lib/
  adapters/
    types.ts                  # Core TypeScript types
    registry.ts               # Address detection + chain registry
    evm.ts                    # EVM adapter
    solana.ts                 # Solana adapter
    bitcoin.ts                # Bitcoin adapter
    security.ts               # GoPlus risk score computation
  providers/
    etherscan.ts              # Etherscan API V2 client
    moralis.ts                # Moralis wallet API client
    coingecko.ts              # CoinGecko market data client
    goplus.ts                 # GoPlus security API client
    geckoterminal.ts          # GeckoTerminal + DexScreener client
    bitcoin.ts                # mempool.space client
  format.ts                   # Number, USD, address formatting
  cache.ts                    # TTL in-memory cache
components/
  search-bar.tsx              # Search with recent history
  address-display.tsx         # Shortened address + copy + explorer link
  metric-card.tsx             # Stat card with skeleton
  risk-badge.tsx              # Security score gauge + flag list
  distribution-chart.tsx      # Donut + holder table
  token-holdings-table.tsx    # Sortable token table with spam filter
  error-card.tsx              # Error state with retry
  providers.tsx               # React Query + Tooltip providers
  theme-toggle.tsx            # Dark/light mode toggle
```

## Data sources

- **Etherscan API V2** — contract verification, token supply, holder count/list (all 60+ EVM chains with one key)
- **Moralis** — wallet balances with USD prices, spam flags, NFTs (EVM + Solana)
- **CoinGecko** — market cap, circulating supply, price by contract address
- **GoPlus** — honeypot, buy/sell tax, mint authority, LP lock, blacklist
- **GeckoTerminal / DexScreener** — DEX price, volume, liquidity for unlisted tokens
- **mempool.space** — Bitcoin address balance and UTXOs
