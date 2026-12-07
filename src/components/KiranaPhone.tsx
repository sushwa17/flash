"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRightLeft,
  BellRing,
  Check,
  PackageCheck,
  Store as StoreIcon,
  UserCheck,
} from "lucide-react";
import { ClusterState, Order, StockLevel } from "@/lib/types";

interface KiranaPhoneProps {
  state: ClusterState;
  onToggleHelper: (storeId: string) => Promise<void>;
  onUpdateStock: (productId: string, stock: StockLevel) => Promise<void>;
  onOrderAction: (
    orderId: string,
    action:
      | "STORE_ACCEPT"
      | "STORE_MARK_READY"
      | "STORE_PROPOSE_SWAP"
      | "STORE_HOP_NEIGHBOR"
      | "RUNNER_PICKUP"
      | "RUNNER_DELIVER"
  ) => Promise<void>;
}

export default function KiranaPhone({
  state,
  onToggleHelper,
  onUpdateStock,
  onOrderAction,
}: KiranaPhoneProps) {
  const [selectedStoreId, setSelectedStoreId] = useState<string>(
    state.stores[0]?.id ?? "store-krishna"
  );
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  // Automatically focus store that receives a brand-new PENDING_STORE order
  const newestPending = state.orders.find((o) => o.status === "PENDING_STORE");
  useEffect(() => {
    if (newestPending?.primaryStoreId) {
      setSelectedStoreId(newestPending.primaryStoreId);
    }
  }, [newestPending?.id, newestPending?.primaryStoreId]);

  const activeStore =
    state.stores.find((s) => s.id === selectedStoreId) ?? state.stores[0];

  const storeProducts = state.products.filter(
    (p) => p.storeId === activeStore.id
  );

  const storeOrders: Order[] = state.orders.filter(
    (o) =>
      o.storeIds.includes(activeStore.id) &&
      o.status !== "DELIVERED" &&
      o.status !== "CANCELLED"
  );

  return (
    <div className="flex flex-col h-[760px] bg-slate-50 rounded-3xl border-2 border-slate-200 shadow-xl overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white px-4 pt-3.5 pb-3 shrink-0">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-400 text-slate-950">
            <StoreIcon className="w-3 h-3" /> Kirana 1-Tap Counter App
          </span>
          <span className="text-[11px] text-indigo-200 font-medium">
            {activeStore.posConnected
              ? `🟢 ${activeStore.posName}`
              : "☀️ Morning Fresh 75 Mode"}
          </span>
        </div>

        {/* Store Selector Pills */}
        <div className="flex items-center gap-1.5 mt-2.5 overflow-x-auto pb-0.5">
          {state.stores.map((st) => {
            const pendingCount = state.orders.filter(
              (o) =>
                o.storeIds.includes(st.id) &&
                o.status !== "DELIVERED" &&
                o.status !== "CANCELLED"
            ).length;
            const isSelected = st.id === activeStore.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setSelectedStoreId(st.id)}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap flex items-center gap-1.5 transition cursor-pointer ${
                  isSelected
                    ? "bg-white text-slate-950 shadow-sm"
                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                <span>{st.name.split(" ")[0]}</span>
                {pendingCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[10px] font-extrabold">
                    {pendingCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-2 flex items-center justify-between text-xs">
          <div>
            <h2 className="font-bold text-sm">{activeStore.name}</h2>
            <p className="text-[11px] text-slate-300">
              {activeStore.distanceMeters}m from Society Gate • Owner:{" "}
              {activeStore.ownerName}
            </p>
          </div>
        </div>
      </div>

      {/* Tier 1: Shop's Own Delivery Helper Toggle */}
      <div className="bg-white border-b border-slate-200 px-3.5 py-2.5 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <div
            className={`w-8 h-8 rounded-xl flex items-center justify-center ${
              activeStore.helperAvailable
                ? "bg-emerald-100 text-emerald-800"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            <UserCheck className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900">
              {activeStore.helperName}
            </p>
            <p className="text-[10px] text-slate-500">
              {activeStore.helperAvailable
                ? "Tier 1 Active: Own boy delivers (<300m) -> Shop earns ₹5"
                : "Busy at Counter -> Flash Gate E-Cycle picks up"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onToggleHelper(activeStore.id)}
          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer shrink-0 ${
            activeStore.helperAvailable
              ? "bg-emerald-600 text-white shadow-xs"
              : "bg-slate-200 text-slate-700 hover:bg-slate-300"
          }`}
        >
          {activeStore.helperAvailable ? "Helper: FREE" : "Helper: BUSY"}
        </button>
      </div>

      {/* Main Scroll Area */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {/* Live Incoming Orders Section */}
        <div>
          <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-2 flex items-center justify-between">
            <span>Live Counter Orders ({storeOrders.length})</span>
            <span className="text-[10px] font-semibold text-indigo-700">
              45s SLA Auto-Hop Enabled
            </span>
          </h3>

          {storeOrders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-4 text-center">
              <p className="text-xs font-semibold text-slate-600">
                No pending orders at {activeStore.name}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Place an order on the Resident App to test 1-tap counter flow,
                stock-out swap, or neighbor-shop auto-hop.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {storeOrders.map((order) => {
                const secsLeft = Math.max(
                  0,
                  Math.ceil((order.slaDeadlineAt - nowMs) / 1000)
                );
                const myItems = order.items.filter(
                  (it) => it.storeId === activeStore.id
                );

                return (
                  <div
                    key={order.id}
                    className="rounded-2xl bg-white border-2 border-indigo-500 p-3 shadow-md"
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold text-slate-900">
                        <BellRing className="w-3.5 h-3.5 text-indigo-600" />#
                        {order.id} • {order.residentFlat.split("(")[0]}
                      </span>
                      {order.status === "PENDING_STORE" ? (
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-extrabold">
                          Accept in {secsLeft}s
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-900 text-[10px] font-bold">
                          {order.status.replaceAll("_", " ")}
                        </span>
                      )}
                    </div>

                    {/* Items for this shop */}
                    <div className="mt-2 bg-slate-50 rounded-xl p-2 space-y-1 border border-slate-200/80">
                      {myItems.map((it) => (
                        <div
                          key={it.productId}
                          className="flex items-center justify-between text-xs font-bold text-slate-800"
                        >
                          <span>
                            {it.emoji} {it.qty} × {it.name}
                          </span>
                          <span>₹{it.mrp * it.qty}</span>
                        </div>
                      ))}
                    </div>

                    <p className="mt-1.5 text-[11px] text-slate-600">
                      Pickup by: <strong>{order.assignedWorkerLabel}</strong>
                    </p>

                    {/* Action Buttons by Order State */}
                    {order.status === "PENDING_STORE" && (
                      <div className="mt-2.5 space-y-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            onOrderAction(order.id, "STORE_ACCEPT")
                          }
                          className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                        >
                          <Check className="w-4 h-4" /> Accept & Pack (60s)
                        </button>
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              onOrderAction(order.id, "STORE_PROPOSE_SWAP")
                            }
                            className="py-1.5 px-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                            Sold Out → Swap
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onOrderAction(order.id, "STORE_HOP_NEIGHBOR")
                            }
                            className="py-1.5 px-2 rounded-xl bg-indigo-100 hover:bg-indigo-200 text-indigo-950 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <ArrowRightLeft className="w-3.5 h-3.5 shrink-0" />
                            Hop to Neighbor
                          </button>
                        </div>
                      </div>
                    )}

                    {order.status === "SWAP_PROPOSED" && (
                      <div className="mt-2 rounded-xl bg-amber-50 border border-amber-200 p-2 text-[11px] text-amber-900 font-semibold">
                        ⏳ Waiting for resident to approve 1-Tap Substitute on
                        their phone...
                      </div>
                    )}

                    {order.status === "PACKING" && (
                      <button
                        type="button"
                        onClick={() =>
                          onOrderAction(order.id, "STORE_MARK_READY")
                        }
                        className="mt-2.5 w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <PackageCheck className="w-4 h-4" /> Seal Bag — Mark
                        Ready on Counter
                      </button>
                    )}

                    {order.status === "READY_FOR_PICKUP" &&
                      order.dispatchTier === "SHOP_HELPER" && (
                        <button
                          type="button"
                          onClick={() =>
                            onOrderAction(order.id, "RUNNER_PICKUP")
                          }
                          className="mt-2.5 w-full py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-extrabold cursor-pointer"
                        >
                          🏃 Dispatch {activeStore.helperName} to Gate →
                        </button>
                      )}

                    {order.status === "OUT_FOR_DELIVERY" &&
                      order.dispatchTier === "SHOP_HELPER" && (
                        <button
                          type="button"
                          onClick={() =>
                            onOrderAction(order.id, "RUNNER_DELIVER")
                          }
                          className="mt-2.5 w-full py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-extrabold cursor-pointer"
                        >
                          🏠 Confirm Doorstep Handover
                        </button>
                      )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 1-Tap Morning Fresh Inventory Guardrail */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
              1-Tap Stock Toggle (Prevents Cancellations)
            </h3>
          </div>

          <div className="space-y-2">
            {storeProducts.map((prod) => (
              <div
                key={prod.id}
                className="rounded-2xl bg-white border border-slate-200 p-2.5 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">
                    {prod.emoji} {prod.name}
                  </p>
                  <p className="text-[10px] text-slate-500">
                    MRP ₹{prod.mrp} • Store Margin {prod.storeMarginPct}% •
                    Flash Cut {prod.flashCommissionPct}%
                  </p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {(
                    [
                      { key: "plenty", label: "Plenty", cls: "bg-emerald-600 text-white" },
                      { key: "low", label: "<5", cls: "bg-amber-500 text-slate-950" },
                      { key: "out", label: "Out", cls: "bg-rose-600 text-white" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => onUpdateStock(prod.id, opt.key)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-extrabold transition cursor-pointer ${
                        prod.stock === opt.key
                          ? opt.cls
                          : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
