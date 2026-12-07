"use client";

import React, { useMemo } from "react";
import {
  Bike,
  CloudRain,
  IndianRupee,
  KeyRound,
  Navigation,
  TrendingUp,
} from "lucide-react";
import { ClusterState, Order } from "@/lib/types";
import { evaluateCartDispatchAndEconomics } from "@/lib/dispatch-calc";

interface RunnerAndEconomicsPanelProps {
  state: ClusterState;
  cart: Record<string, number>;
  onToggleSurge: () => Promise<void>;
  onOrderAction: (
    orderId: string,
    action: "RUNNER_PICKUP" | "RUNNER_DELIVER"
  ) => Promise<void>;
}

export default function RunnerAndEconomicsPanel({
  state,
  cart,
  onToggleSurge,
  onOrderAction,
}: RunnerAndEconomicsPanelProps) {
  const cartItemsList = useMemo(
    () =>
      Object.entries(cart)
        .filter(([, qty]) => qty > 0)
        .map(([productId, qty]) => ({ productId, qty })),
    [cart]
  );

  const livePreview = useMemo(() => {
    if (cartItemsList.length > 0) {
      return evaluateCartDispatchAndEconomics(state, cartItemsList);
    }
    // Default sample ₹55 Dosa Batter preview if cart is empty & no orders yet
    return evaluateCartDispatchAndEconomics(state, [
      { productId: "prod-local-batter", qty: 1 },
    ]);
  }, [state, cartItemsList]);

  const latestOrder: Order | undefined = state.orders[0];
  const econToShow =
    cartItemsList.length > 0
      ? livePreview.economics
      : latestOrder?.economics ?? livePreview.economics;
  const tierToShow =
    cartItemsList.length > 0
      ? livePreview.recommendedTier
      : latestOrder?.dispatchTier ?? livePreview.recommendedTier;

  const runnerActiveOrders = state.orders.filter(
    (o) => o.status === "READY_FOR_PICKUP" || o.status === "OUT_FOR_DELIVERY"
  );

  const totalProfitToday = state.orders
    .filter((o) => o.status === "DELIVERED")
    .reduce((sum, o) => sum + o.economics.flashNetMargin, 0);

  return (
    <div className="flex flex-col h-[760px] bg-slate-50 rounded-3xl border-2 border-slate-200 shadow-xl overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-400 text-slate-950 px-4 pt-3.5 pb-3 shrink-0">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-slate-950 text-amber-300">
            <Bike className="w-3 h-3" /> Gate Runner + Unit Economics
          </span>
          <span className="text-[11px] font-bold text-slate-900">
            Session Profit: ₹{totalProfitToday.toFixed(2)}
          </span>
        </div>
        <h2 className="text-sm font-extrabold mt-1">
          {state.clusterName} Dispatch
        </h2>
        <p className="text-[11px] text-slate-800 font-medium">
          Tier 1: Shop Boy (₹0) • Tier 2: Gate E-Cycle (₹8.50) • Tier 3: Rapido 3PL
        </p>
      </div>

      {/* Peak Rain / Surge Simulator Bar */}
      <div className="bg-white border-b border-slate-200 px-3.5 py-2.5 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <div
            className={`w-8 h-8 rounded-xl flex items-center justify-center ${
              state.simulatePeakSurgeRunnersBusy
                ? "bg-rose-100 text-rose-700"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            <CloudRain className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900">
              Peak Rush / All E-Cycles Busy?
            </p>
            <p className="text-[10px] text-slate-500">
              Forces Tier 3 Rapido Parcel fallback when shop boy is busy
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onToggleSurge}
          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer shrink-0 ${
            state.simulatePeakSurgeRunnersBusy
              ? "bg-rose-600 text-white"
              : "bg-slate-200 text-slate-700 hover:bg-slate-300"
          }`}
        >
          {state.simulatePeakSurgeRunnersBusy ? "Surge: ON" : "Normal"}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {/* Active Pickup / Doorstep Drop Tasks */}
        <div>
          <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-2">
            Runner Pickup & Gate Fast-Pass Queue ({runnerActiveOrders.length})
          </h3>

          {runnerActiveOrders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-3 text-center">
              <p className="text-xs font-semibold text-slate-600">
                Waiting for store to seal bag...
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Once Kirana taps &ldquo;Seal Bag&rdquo;, runner picks up & clears
                MyGate in 0 seconds.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {runnerActiveOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="rounded-2xl bg-white border-2 border-amber-500 p-3 shadow-md"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-extrabold text-slate-900">
                      #{ord.id} → {ord.residentFlat.split("(")[0]}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-950 text-[10px] font-bold">
                      {ord.dispatchTier.replaceAll("_", " ")}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-1">
                    Assigned: <strong>{ord.assignedWorkerLabel}</strong>
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Pickup from {ord.storeIds.length} strip shop
                    {ord.storeIds.length > 1 ? "s" : ""}:{" "}
                    {Array.from(new Set(ord.items.map((i) => i.storeName))).join(
                      " + "
                    )}
                  </p>

                  {ord.status === "READY_FOR_PICKUP" && (
                    <button
                      type="button"
                      onClick={() => onOrderAction(ord.id, "RUNNER_PICKUP")}
                      className="mt-2.5 w-full py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Navigation className="w-3.5 h-3.5" /> Pick Up & Clear
                      MyGate Fast-Pass
                    </button>
                  )}

                  {ord.status === "OUT_FOR_DELIVERY" && (
                    <button
                      type="button"
                      onClick={() => onOrderAction(ord.id, "RUNNER_DELIVER")}
                      className="mt-2.5 w-full py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-extrabold cursor-pointer"
                    >
                      ✅ Complete Doorstep Drop ({ord.economics.estimatedEtaMins}
                      m)
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Stationed Gate-Strip E-Cycle Roster */}
        <div>
          <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-2">
            Dedicated Gate-Strip E-Cycle Roster
          </h3>
          <div className="grid grid-cols-1 gap-2">
            {state.runners.map((runner) => {
              const effectivelyBusy =
                state.simulatePeakSurgeRunnersBusy ||
                runner.status === "ON_DROP";
              return (
                <div
                  key={runner.id}
                  className="rounded-2xl bg-white border border-slate-200 p-2.5 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-slate-900">
                        {runner.name}
                      </span>
                      <span className="text-[10px] text-slate-500 font-medium">
                        • {runner.vehicle}
                      </span>
                    </div>
                    <div className="text-[10px] text-emerald-800 font-semibold flex items-center gap-1 mt-0.5">
                      <KeyRound className="w-3 h-3" /> {runner.gatePassId} •{" "}
                      {runner.dropsToday} drops today
                    </div>
                  </div>
                  <span
                    className={`px-2 py-1 rounded-lg text-[10px] font-extrabold ${
                      effectivelyBusy
                        ? "bg-amber-100 text-amber-900"
                        : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    {effectivelyBusy ? "ON DROP" : "AT GATE STRIP"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Live Unit Economics P&L Card */}
        <div className="rounded-2xl bg-slate-900 text-white p-3.5 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" /> Live Order Unit Economics
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-semibold">
              {cartItemsList.length > 0
                ? "Live Cart"
                : latestOrder
                ? `Order #${latestOrder.id}`
                : "Sample ₹55 Batter"}
            </span>
          </div>

          <div className="mt-2.5 space-y-1.5 text-xs">
            <div className="flex justify-between text-slate-300">
              <span>Cart MRP Total ({tierToShow.replaceAll("_", " ")})</span>
              <span className="font-bold text-white">
                ₹{econToShow.itemsMrpTotal.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between text-emerald-300">
              <span>+ Merchant Commission (8–12% local fresh)</span>
              <span className="font-bold">
                +₹{econToShow.flashCommissionEarned.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between text-emerald-300">
              <span>+ Resident Gate-Drop Fee</span>
              <span className="font-bold">
                +₹{econToShow.customerDeliveryFee.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between text-rose-300">
              <span>− Runner / Logistics Cost</span>
              <span className="font-bold">
                −₹{econToShow.deliveryLogisticsCost.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between text-slate-400 text-[11px]">
              <span>− UPI / Gateway Blended Cost</span>
              <span>−₹{econToShow.paymentGatewayCost.toFixed(2)}</span>
            </div>

            <div className="pt-2 mt-1 border-t border-slate-700 flex items-center justify-between">
              <span className="font-extrabold text-xs flex items-center gap-1">
                <IndianRupee className="w-3.5 h-3.5 text-amber-400" />
                Flash Net Contribution
              </span>
              <span
                className={`text-sm font-extrabold px-2 py-0.5 rounded-lg ${
                  econToShow.flashNetMargin >= 0
                    ? "bg-emerald-500/20 text-emerald-300"
                    : "bg-rose-500/20 text-rose-300"
                }`}
              >
                {econToShow.flashNetMargin >= 0 ? "+" : ""}₹
                {econToShow.flashNetMargin.toFixed(2)} / order
              </span>
            </div>
          </div>

          {/* Why Unprotected Free Rapido Fails */}
          <div className="mt-2.5 rounded-xl bg-slate-800/90 border border-slate-700 p-2 text-[10px] text-slate-300">
            <span className="font-bold text-rose-300">
              Why blind Rapido fallback fails:
            </span>{" "}
            Absorbing a ₹32 Rapido bike fare on this cart without our Tier-3
            guardrail would yield{" "}
            <strong className="text-rose-400">
              ₹{econToShow.unprotectedRapidoNetMargin.toFixed(2)} loss/order
            </strong>{" "}
            and take ~17–20 mins.
          </div>
        </div>

        {/* Live Dispatch Event Audit Log */}
        {latestOrder && (
          <div className="rounded-2xl bg-white border border-slate-200 p-3">
            <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-2">
              Live Order #{latestOrder.id} Stopwatch Log
            </h4>
            <div className="space-y-1.5">
              {latestOrder.timeline.map((entry, idx) => (
                <div
                  key={`${entry.time}-${idx}`}
                  className="text-[11px] flex items-start gap-2"
                >
                  <span className="font-mono text-[10px] text-slate-400 shrink-0 mt-0.5">
                    {entry.time}
                  </span>
                  <span className="text-slate-700">
                    <strong className="text-slate-900">[{entry.actor}]</strong>{" "}
                    {entry.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
