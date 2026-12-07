"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Bike,
  Columns3,
  FileText,
  RotateCcw,
  Smartphone,
  Sparkles,
  Store,
  Zap,
} from "lucide-react";
import { ClusterState, StockLevel } from "@/lib/types";
import ResidentPhone from "@/components/ResidentPhone";
import KiranaPhone from "@/components/KiranaPhone";
import RunnerAndEconomicsPanel from "@/components/RunnerAndEconomicsPanel";

type ActiveTab = "SPLIT" | "RESIDENT" | "KIRANA" | "RUNNER";

export default function FlashHomePage() {
  const [state, setState] = useState<ClusterState | null>(null);
  const [cart, setCart] = useState<Record<string, number>>({
    "prod-local-batter": 1,
  });
  const [viewMode, setViewMode] = useState<ActiveTab>("SPLIT");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchState = useCallback(async () => {
    const res = await fetch("/api/cluster", { cache: "no-store" });
    if (res.ok) {
      const data: ClusterState = await res.json();
      setState(data);
    }
  }, []);

  useEffect(() => {
    fetchState();
  }, [fetchState]);

  const postAction = async (payload: Record<string, unknown>) => {
    const res = await fetch("/api/cluster", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (json.state) {
      setState(json.state);
    }
    return json;
  };

  const handleUpdateCart = (productId: string, delta: number) => {
    setCart((prev) => {
      const nextQty = Math.max(0, (prev[productId] ?? 0) + delta);
      const copy = { ...prev };
      if (nextQty === 0) {
        delete copy[productId];
      } else {
        copy[productId] = nextQty;
      }
      return copy;
    });
  };

  const handlePlaceOrder = async (options: {
    preferRapido3PL: boolean;
    hasFlashPass: boolean;
  }) => {
    const cartItems = Object.entries(cart)
      .filter(([, qty]) => qty > 0)
      .map(([productId, qty]) => ({ productId, qty }));
    if (cartItems.length === 0) return;

    setIsSubmitting(true);
    try {
      await postAction({
        type: "CREATE_ORDER",
        cartItems,
        options,
      });
      setCart({});
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOrderAction = async (
    orderId: string,
    action:
      | "STORE_ACCEPT"
      | "STORE_MARK_READY"
      | "STORE_PROPOSE_SWAP"
      | "RESIDENT_ACCEPT_SWAP"
      | "STORE_HOP_NEIGHBOR"
      | "RUNNER_PICKUP"
      | "RUNNER_DELIVER"
  ) => {
    await postAction({
      type: "ORDER_ACTION",
      orderId,
      action,
    });
  };

  const handleToggleHelper = async (storeId: string) => {
    await postAction({ type: "TOGGLE_HELPER", storeId });
  };

  const handleUpdateStock = async (productId: string, stock: StockLevel) => {
    await postAction({ type: "UPDATE_STOCK", productId, stock });
  };

  const handleToggleSurge = async () => {
    await postAction({ type: "TOGGLE_SURGE" });
  };

  const handleResetDemo = async () => {
    await postAction({ type: "RESET_DEMO" });
    setCart({ "prod-local-batter": 1 });
  };

  const loadPresetScenario = async (preset: "BATTER_HELPER" | "MULTI_STRIP" | "STOCKOUT_SWAP") => {
    await postAction({ type: "RESET_DEMO" });
    if (preset === "BATTER_HELPER") {
      setCart({ "prod-local-batter": 1 });
    } else if (preset === "MULTI_STRIP") {
      setCart({ "prod-local-batter": 1, "prod-chutney-greens": 1, "prod-nandini-milk": 1 });
    } else if (preset === "STOCKOUT_SWAP") {
      setCart({ "prod-id-batter-krishna": 1 });
    }
  };

  if (!state) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="flex items-center gap-2.5 text-sm font-bold">
          <Zap className="w-5 h-5 text-amber-400 animate-pulse" />
          Loading Flash Society-Gate Cluster Engine...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 pb-8">
      {/* Top Control Bar */}
      <header className="bg-slate-950 text-white border-b border-slate-800 sticky top-0 z-30">
        <div className="max-w-[1440px] mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-amber-400 to-emerald-500 flex items-center justify-center text-slate-950 font-black shadow-md">
              <Zap className="w-5 h-5 fill-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-black tracking-tight">
                  FLASH
                </h1>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Society-Gate 6–10 Min MVP
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {state.societyName} • 4 Trusted Shops (120m–210m) • Zero Small-Cart Fees
              </p>
            </div>
          </div>

          {/* Role / Split View Switcher */}
          <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded-2xl border border-slate-800">
            {(
              [
                { id: "SPLIT", label: "3-Role Live Split", icon: Columns3 },
                { id: "RESIDENT", label: "1. Resident App", icon: Smartphone },
                { id: "KIRANA", label: "2. Kirana POS", icon: Store },
                { id: "RUNNER", label: "3. Runner & P&L", icon: Bike },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setViewMode(tab.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
                    viewMode === tab.id
                      ? "bg-emerald-500 text-slate-950 shadow-sm"
                      : "text-slate-300 hover:text-white hover:bg-slate-800"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleResetDemo}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1.5 border border-slate-700 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Simulator
          </button>
        </div>

        {/* Guided 1-Click Scenario Bar */}
        <div className="bg-slate-900/90 border-t border-slate-800/80">
          <div className="max-w-[1440px] mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold text-amber-300 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Test Scenarios:
              </span>
              <button
                type="button"
                onClick={() => loadPresetScenario("BATTER_HELPER")}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold border border-slate-700 cursor-pointer"
              >
                🥣 ₹55 Local Dosa Batter (Tier 1 Shop Boy • 6m)
              </button>
              <button
                type="button"
                onClick={() => loadPresetScenario("MULTI_STRIP")}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold border border-slate-700 cursor-pointer"
              >
                🌿 Multi-Shop Strip Bundle (Batter + Greens • Tier 2 E-Cycle)
              </button>
              <button
                type="button"
                onClick={() => loadPresetScenario("STOCKOUT_SWAP")}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold border border-slate-700 cursor-pointer"
              >
                🔄 Walk-In Stock-Out (Test 1-Tap Swap or Neighbor Hop)
              </button>
            </div>
            <span className="text-[11px] text-slate-400 flex items-center gap-1">
              <FileText className="w-3.5 h-3.5 text-emerald-400" />
              Blueprint saved in <code className="text-emerald-300">BUSINESS_BLUEPRINT.md</code>
            </span>
          </div>
        </div>
      </header>

      {/* Main Simulator Grid */}
      <main className="max-w-[1440px] mx-auto px-4 pt-5">
        {viewMode === "SPLIT" ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
            <ResidentPhone
              state={state}
              cart={cart}
              onUpdateCart={handleUpdateCart}
              onPlaceOrder={handlePlaceOrder}
              onAcceptSwap={(orderId) =>
                handleOrderAction(orderId, "RESIDENT_ACCEPT_SWAP")
              }
              isSubmitting={isSubmitting}
            />
            <KiranaPhone
              state={state}
              onToggleHelper={handleToggleHelper}
              onUpdateStock={handleUpdateStock}
              onOrderAction={handleOrderAction}
            />
            <RunnerAndEconomicsPanel
              state={state}
              cart={cart}
              onToggleSurge={handleToggleSurge}
              onOrderAction={handleOrderAction}
            />
          </div>
        ) : (
          <div className="max-w-md mx-auto">
            {viewMode === "RESIDENT" && (
              <ResidentPhone
                state={state}
                cart={cart}
                onUpdateCart={handleUpdateCart}
                onPlaceOrder={handlePlaceOrder}
                onAcceptSwap={(orderId) =>
                  handleOrderAction(orderId, "RESIDENT_ACCEPT_SWAP")
                }
                isSubmitting={isSubmitting}
              />
            )}
            {viewMode === "KIRANA" && (
              <KiranaPhone
                state={state}
                onToggleHelper={handleToggleHelper}
                onUpdateStock={handleUpdateStock}
                onOrderAction={handleOrderAction}
              />
            )}
            {viewMode === "RUNNER" && (
              <RunnerAndEconomicsPanel
                state={state}
                cart={cart}
                onToggleSurge={handleToggleSurge}
                onOrderAction={handleOrderAction}
              />
            )}
          </div>
        )}
      </main>
    </div>
  );
}
