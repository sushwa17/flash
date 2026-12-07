# FLASH — Society-Gate 6–10 Min Kirana & Fresh Delivery MVP

Hyperlocal quick-commerce blueprint and interactive 3-role MVP built around **Gate-Side Store Clusters (`120m–210m` from apartment gates)**, **Store-Helper Tier-1 dispatch**, and **Shared E-Cycle Runners with pre-approved MyGate passes**.

## Included Deliverables

1. **[BUSINESS_BLUEPRINT.md](./BUSINESS_BLUEPRINT.md)** — Full business architecture, 3-tier dispatch math, 3-layer phantom-inventory solution, order/cluster P&L, and 90-day pilot launch playbook.
2. **Interactive 3-Role Next.js Web App** (`src/`):
   * **Resident App:** Search local favorites (e.g., *5:30 AM Stone-Ground Dosa Batter*), compare live landed cost & ETA against Blinkit/Zepto, bundle adjacent strip shops (*Raju Greens 20m next door*) at ₹0 extra delivery fee, and approve 1-tap stock-out substitutes.
   * **Kirana 1-Tap Counter POS:** Toggle own shop helper availability (`FREE` vs `BUSY`), manage `Morning Fresh 75` 1-tap stock levels (`Plenty` / `<5` / `Out`), accept & pack within a 45-second SLA, propose 1-tap swaps, or auto-hop orders to a neighbor shop 70m away with zero cancellations.
   * **Gate Runner & Unit Economics Lab:** Manage shared E-Cycle pickup & doorstep handover, simulate peak rain/surge (`Tier 3 Rapido Parcel 3PL` guardrail), and inspect live order-level net contribution margin.

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000` to use the **3-Role Live Split Simulator** or switch between individual mobile app views.
