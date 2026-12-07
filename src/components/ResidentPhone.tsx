"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Bike,
  CheckCircle2,
  Clock,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store as StoreIcon,
  Zap,
} from "lucide-react";
import { ClusterState, Order } from "@/lib/types";
import { evaluateCartDispatchAndEconomics } from "@/lib/dispatch-calc";

interface ResidentPhoneProps {
  state: ClusterState;
  cart: Record<string, number>;
  onUpdateCart: (productId: string, delta: number) => void;
  onPlaceOrder: (options: {
    preferRapido3PL: boolean;
    hasFlashPass: boolean;
  }) => Promise<void>;
  onAcceptSwap: (orderId: string) => Promise<void>;
  isSubmitting: boolean;
}

const CATEGORIES = [
  "All",
  "Batter & Dairy",
  "Bakery & Breakfast",
  "Fresh Greens",
  "Kirana Staples",
] as const;

export default function ResidentPhone({
  state,
  cart,
  onUpdateCart,
  onPlaceOrder,
  onAcceptSwap,
  isSubmitting,
}: ResidentPhoneProps) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("All");
  const [hasFlashPass, setHasFlashPass] = useState(false);
  const [preferRapido3PL, setPreferRapido3PL] = useState(false);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const cartItemsList = useMemo(
    () =>
      Object.entries(cart)
        .filter(([, qty]) => qty > 0)
        .map(([productId, qty]) => ({ productId, qty })),
    [cart]
  );

  const totalItemsCount = useMemo(
    () => cartItemsList.reduce((acc, item) => acc + item.qty, 0),
    [cartItemsList]
  );

  const cartEval = useMemo(
    () =>
      evaluateCartDispatchAndEconomics(state, cartItemsList, {
        preferRapido3PL,
        hasFlashPass,
      }),
    [state, cartItemsList, preferRapido3PL, hasFlashPass]
  );

  const filteredProducts = useMemo(() => {
    return state.products.filter((p) => {
      const matchesCat = category === "All" || p.category === category;
      const q = search.trim().toLowerCase();
      if (!q) return matchesCat;
      const store = state.stores.find((s) => s.id === p.storeId);
      return (
        matchesCat &&
        (p.name.toLowerCase().includes(q) ||
          p.subtitle.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (store?.name.toLowerCase().includes(q) ?? false))
      );
    });
  }, [state.products, state.stores, category, search]);

  const hasBatterInCart = useMemo(
    () =>
      cartItemsList.some((ci) => ci.productId.includes("batter")) &&
      !cart["prod-chutney-greens"],
    [cartItemsList, cart]
  );

  const latestOrder: Order | undefined = state.orders[0];

  return (
    <div className="flex flex-col h-[760px] bg-slate-50 rounded-3xl border-2 border-slate-200 shadow-xl overflow-hidden">
      {/* Top Resident Header */}
      <div className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-900 text-white px-4 pt-3.5 pb-3 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-400 text-slate-950">
                <Zap className="w-3 h-3 fill-slate-950" /> 6–10 Min Gate Strip
              </span>
              <span className="text-[11px] text-emerald-200 font-medium">
                Resident App
              </span>
            </div>
            <h2 className="text-sm font-bold mt-1 leading-tight">
              Tower B • Flat 402, Prestige Lakeside
            </h2>
            <p className="text-[11px] text-emerald-200/90">
              4 Trusted Shops (120m–210m) • Blinkit is {state.nearestDarkStoreKm}km ({state.blinkitCurrentEtaMins}m) away
            </p>
          </div>

          <button
            type="button"
            onClick={() => setHasFlashPass((v) => !v)}
            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border transition cursor-pointer shrink-0 ${
              hasFlashPass
                ? "bg-amber-300 text-slate-950 border-amber-200 shadow-sm"
                : "bg-emerald-950/60 text-emerald-100 border-emerald-700 hover:bg-emerald-950"
            }`}
          >
            {hasFlashPass ? "★ Flash Pass ON (₹0 Drop)" : "Try Flash Pass ₹49/m"}
          </button>
        </div>

        {/* Search Input */}
        <div className="mt-2.5 relative">
          <Search className="w-4 h-4 text-emerald-300 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder='Search "dosa batter", milk, bread, coriander...'
            className="w-full pl-9 pr-16 py-2 rounded-xl bg-emerald-950/70 border border-emerald-700/80 text-xs text-white placeholder:text-emerald-300/70 focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
          {search ? (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] text-emerald-200 hover:text-white cursor-pointer"
            >
              Clear
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSearch("Dosa Batter")}
              className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-0.5 rounded-md bg-emerald-800 hover:bg-emerald-700 text-[10px] text-amber-200 font-semibold cursor-pointer"
            >
              Try &ldquo;Batter&rdquo;
            </button>
          )}
        </div>
      </div>

      {/* Category Pills */}
      <div className="bg-white border-b border-slate-200 px-3 py-2 flex items-center gap-1.5 overflow-x-auto shrink-0">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap transition cursor-pointer ${
              category === cat
                ? "bg-emerald-700 text-white shadow-xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Main Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {/* Live Active Order Tracker */}
        {latestOrder && (
          <div className="rounded-2xl border-2 border-emerald-500/80 bg-white p-3 shadow-md">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-extrabold text-slate-900">
                  Order #{latestOrder.id}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    latestOrder.status === "DELIVERED"
                      ? "bg-emerald-100 text-emerald-800"
                      : latestOrder.status === "SWAP_PROPOSED"
                      ? "bg-amber-100 text-amber-900 animate-pulse"
                      : "bg-blue-100 text-blue-800"
                  }`}
                >
                  {latestOrder.status.replaceAll("_", " ")}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                <Clock className="w-3.5 h-3.5" />~
                {latestOrder.economics.estimatedEtaMins} mins
              </span>
            </div>

            <div className="mt-1.5 text-[11px] text-slate-600 flex items-center justify-between">
              <span className="font-medium truncate">
                {latestOrder.assignedWorkerLabel}
              </span>
              {latestOrder.status === "PENDING_STORE" && (
                <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded">
                  Store SLA:{" "}
                  {Math.max(
                    0,
                    Math.ceil((latestOrder.slaDeadlineAt - nowMs) / 1000)
                  )}
                  s
                </span>
              )}
            </div>

            {/* 4-Stage Visual Progress */}
            <div className="grid grid-cols-4 gap-1 mt-2.5">
              {[
                { key: "PENDING_STORE", label: "1. Store SLA" },
                { key: "PACKING", label: "2. 60s Pack" },
                { key: "OUT_FOR_DELIVERY", label: "3. Gate Pass" },
                { key: "DELIVERED", label: "4. At Door" },
              ].map((step, idx) => {
                const rankMap: Record<string, number> = {
                  PENDING_STORE: 0,
                  SWAP_PROPOSED: 0,
                  PACKING: 1,
                  READY_FOR_PICKUP: 2,
                  OUT_FOR_DELIVERY: 2,
                  DELIVERED: 3,
                };
                const currentRank = rankMap[latestOrder.status] ?? 0;
                const active = idx <= currentRank;
                return (
                  <div key={step.key} className="text-center">
                    <div
                      className={`h-1.5 rounded-full ${
                        active ? "bg-emerald-600" : "bg-slate-200"
                      }`}
                    />
                    <span
                      className={`text-[10px] mt-1 block font-semibold ${
                        active ? "text-emerald-800" : "text-slate-400"
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Auto-Hop Notification */}
            {latestOrder.hopHistory.length > 0 && (
              <div className="mt-2 rounded-xl bg-indigo-50 border border-indigo-200 px-2.5 py-1.5 text-[11px] text-indigo-900 font-medium">
                ⚡ {latestOrder.hopHistory[latestOrder.hopHistory.length - 1]}
              </div>
            )}

            {/* 1-Tap Instant Swap Prompt */}
            {latestOrder.status === "SWAP_PROPOSED" &&
              latestOrder.swapProposal && (
                <div className="mt-2.5 rounded-xl bg-amber-50 border border-amber-300 p-2.5">
                  <div className="flex items-start gap-2">
                    <RefreshCw className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-xs font-bold text-amber-950">
                        1-Tap Fresh Substitute Proposed
                      </p>
                      <p className="text-[11px] text-amber-900 mt-0.5">
                        {latestOrder.swapProposal.reason}
                      </p>
                      <div className="mt-1.5 text-[11px] bg-white rounded-lg p-2 border border-amber-200">
                        <div className="line-through text-slate-400">
                          {latestOrder.swapProposal.originalItemName} (₹
                          {latestOrder.swapProposal.originalMrp})
                        </div>
                        <div className="font-bold text-emerald-800 mt-0.5">
                          → {latestOrder.swapProposal.substituteName} (₹
                          {latestOrder.swapProposal.substituteMrp})
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onAcceptSwap(latestOrder.id)}
                        className="mt-2 w-full py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition cursor-pointer"
                      >
                        Approve 1-Tap Swap & Pack Now
                      </button>
                    </div>
                  </div>
                </div>
              )}
          </div>
        )}

        {/* Adjacent Multi-Shop Strip Bundle Prompt */}
        {hasBatterInCart && (
          <div className="rounded-2xl bg-gradient-to-r from-amber-50 to-emerald-50 border border-emerald-200 p-2.5 flex items-center justify-between gap-2">
            <div>
              <span className="text-[10px] font-extrabold uppercase text-emerald-800 flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> 20m Next-Door Strip Bundle
              </span>
              <p className="text-xs font-bold text-slate-900 mt-0.5">
                Add Fresh Coconut + Coriander Chutney Kit (₹35)?
              </p>
              <p className="text-[11px] text-slate-600">
                Raju Greens is right next to Sri Krishna Dairy • ₹0 extra drop fee
              </p>
            </div>
            <button
              type="button"
              onClick={() => onUpdateCart("prod-chutney-greens", 1)}
              className="px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shrink-0 cursor-pointer"
            >
              + ₹35
            </button>
          </div>
        )}

        {/* Product List with Trusted Store Context */}
        {filteredProducts.map((product) => {
          const store = state.stores.find((s) => s.id === product.storeId);
          const qty = cart[product.id] ?? 0;
          const isOut = product.stock === "out";

          return (
            <div
              key={product.id}
              className={`rounded-2xl bg-white border p-3 transition ${
                isOut
                  ? "border-slate-200 opacity-60"
                  : qty > 0
                  ? "border-emerald-500 ring-1 ring-emerald-500/30"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              {/* Store & Distance Micro-Bar */}
              {store && (
                <div className="flex items-center justify-between gap-1 text-[10px] pb-2 mb-2 border-b border-slate-100">
                  <span className="font-bold text-slate-700 flex items-center gap-1 truncate">
                    <StoreIcon className="w-3 h-3 text-emerald-700 shrink-0" />
                    {store.name} ({store.distanceMeters}m)
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded font-semibold shrink-0 ${
                      store.helperAvailable
                        ? "bg-emerald-50 text-emerald-800"
                        : "bg-sky-50 text-sky-800"
                    }`}
                  >
                    {store.helperAvailable
                      ? `⚡ Shop Boy Free • ${store.baseEtaMins}m`
                      : `🚲 Gate E-Cycle • ${store.baseEtaMins + 1}m`}
                  </span>
                </div>
              )}

              <div className="flex items-start justify-between gap-2.5">
                <div className="flex items-start gap-2.5">
                  <div className="w-11 h-11 rounded-xl bg-slate-100 flex items-center justify-center text-2xl shrink-0">
                    {product.emoji}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-1">
                      {product.isLocalTrust && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-bold">
                          <ShieldCheck className="w-3 h-3" /> Trusted Local Fresh
                        </span>
                      )}
                      {product.stock === "low" && (
                        <span className="px-1.5 py-0.5 rounded bg-orange-100 text-orange-800 text-[10px] font-bold">
                          Only &lt;5 Left
                        </span>
                      )}
                      {product.stock === "out" && (
                        <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 text-[10px] font-bold">
                          Sold Out at Counter
                        </span>
                      )}
                    </div>
                    <h3 className="text-xs font-bold text-slate-900 mt-0.5 leading-snug">
                      {product.name}
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-tight">
                      {product.subtitle}
                    </p>
                    <div className="mt-1.5 flex items-baseline gap-2">
                      <span className="text-sm font-extrabold text-slate-900">
                        ₹{product.mrp}
                      </span>
                      <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                        Strict MRP
                      </span>
                      {product.blinkitItemPrice > product.mrp && (
                        <span className="text-[10px] text-slate-400 line-through">
                          QC ₹{product.blinkitItemPrice}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Add / Stepper Button */}
                <div className="shrink-0 self-center">
                  {isOut ? (
                    <span className="text-[11px] font-bold text-slate-400 px-2 py-1">
                      Unavailable
                    </span>
                  ) : qty === 0 ? (
                    <button
                      type="button"
                      onClick={() => onUpdateCart(product.id, 1)}
                      className="px-3.5 py-1.5 rounded-xl border-2 border-emerald-600 text-emerald-700 hover:bg-emerald-600 hover:text-white text-xs font-extrabold transition cursor-pointer"
                    >
                      + ADD
                    </button>
                  ) : (
                    <div className="flex items-center bg-emerald-700 text-white rounded-xl overflow-hidden shadow-xs">
                      <button
                        type="button"
                        onClick={() => onUpdateCart(product.id, -1)}
                        className="px-2.5 py-1.5 text-xs font-extrabold hover:bg-emerald-800 cursor-pointer"
                      >
                        −
                      </button>
                      <span className="px-2 text-xs font-extrabold">{qty}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateCart(product.id, 1)}
                        className="px-2.5 py-1.5 text-xs font-extrabold hover:bg-emerald-800 cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Sticky Bottom Checkout & Blinkit Savings Bar */}
      <div className="bg-white border-t-2 border-slate-200 p-3 shrink-0">
        {totalItemsCount === 0 ? (
          <div className="flex items-center justify-between text-xs text-slate-500 py-1">
            <span className="flex items-center gap-1.5 font-medium">
              <ShoppingBag className="w-4 h-4 text-emerald-700" />
              Add Dosa Batter or Milk to test 6–8 min Gate Drop
            </span>
            <span className="text-[11px] font-bold text-emerald-700">
              ₹0 Small-Cart Fee
            </span>
          </div>
        ) : (
          <div className="space-y-2">
            {/* Surge / Tier 3 Guardrail Notice */}
            {(cartEval.rapidoRequiredDueToSurge || preferRapido3PL) && (
              <div className="rounded-xl bg-amber-50 border border-amber-300 px-2.5 py-1.5 flex items-center justify-between gap-2 text-[11px]">
                <span className="text-amber-950 font-medium">
                  <strong className="font-bold">Tier 3 Rapido Bike:</strong>{" "}
                  {cartEval.economics.itemsMrpTotal >= 400
                    ? "Cart ≥₹400 -> Free 3PL!"
                    : "+₹25 Express 3PL Guardrail (protects margin)"}
                </span>
                {!cartEval.rapidoRequiredDueToSurge && (
                  <button
                    type="button"
                    onClick={() => setPreferRapido3PL(false)}
                    className="text-[10px] font-bold text-emerald-800 underline shrink-0 cursor-pointer"
                  >
                    Use Gate Runner
                  </button>
                )}
              </div>
            )}

            {/* Savings vs Blinkit/Zepto Comparison */}
            <div className="flex items-center justify-between text-[11px] bg-emerald-50 border border-emerald-200 rounded-xl px-2.5 py-1.5">
              <div>
                <span className="font-bold text-emerald-950">
                  Save ₹{cartEval.economics.customerSavingsVsBlinkit} &{" "}
                  {Math.max(
                    2,
                    cartEval.economics.blinkitEtaMins -
                      cartEval.economics.estimatedEtaMins
                  )}{" "}
                  mins
                </span>
                <span className="text-emerald-800 block text-[10px]">
                  Blinkit/Zepto would cost ₹
                  {cartEval.economics.blinkitEquivalentTotal} (
                  {cartEval.economics.blinkitEtaMins}m ETA)
                </span>
              </div>
              <button
                type="button"
                onClick={() => setPreferRapido3PL((v) => !v)}
                className="text-[10px] font-semibold px-2 py-1 rounded-lg bg-white border border-emerald-300 text-emerald-900 hover:bg-emerald-100 cursor-pointer shrink-0"
              >
                {preferRapido3PL ? "✓ Rapido 3PL" : "Test Rapido?"}
              </button>
            </div>

            {/* Place Order CTA */}
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() =>
                onPlaceOrder({ preferRapido3PL, hasFlashPass })
              }
              className="w-full py-2.5 px-4 rounded-2xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white flex items-center justify-between shadow-md transition cursor-pointer"
            >
              <div className="text-left">
                <div className="text-xs font-extrabold flex items-center gap-1.5">
                  <span>
                    Pay ₹{cartEval.economics.customerTotalPaid} ({totalItemsCount}{" "}
                    item{totalItemsCount > 1 ? "s" : ""})
                  </span>
                  <span className="text-[10px] font-normal text-emerald-100">
                    (MRP ₹{cartEval.economics.itemsMrpTotal} + ₹
                    {cartEval.economics.customerDeliveryFee} drop)
                  </span>
                </div>
                <div className="text-[10px] text-emerald-200 flex items-center gap-1">
                  <Bike className="w-3 h-3" />
                  {cartEval.workerLabel}
                </div>
              </div>
              <span className="text-xs font-extrabold bg-amber-400 text-slate-950 px-2.5 py-1 rounded-xl flex items-center gap-1">
                Book • {cartEval.economics.estimatedEtaMins}m →
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
