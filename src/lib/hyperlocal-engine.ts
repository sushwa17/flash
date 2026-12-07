import {
  ClusterRunner,
  ClusterState,
  Order,
  OrderItem,
  Product,
  Store,
} from "./types";
import { evaluateCartDispatchAndEconomics } from "./dispatch-calc";

export { evaluateCartDispatchAndEconomics };

function formatNow(): string {
  return new Date().toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function createInitialState(): ClusterState {
  const stores: Store[] = [
    {
      id: "store-krishna",
      name: "Sri Krishna Dairy & Batter",
      type: "Dairy & Batter",
      ownerName: "Suresh Bhat",
      distanceMeters: 140,
      baseEtaMins: 6,
      helperName: "Ramesh (Shop Helper)",
      helperAvailable: true,
      posConnected: false,
      rating: 4.9,
      trustTag: "Fresh 5:30 AM stone-ground batter • Trusted by 600+ flats",
    },
    {
      id: "store-annapurna",
      name: "Annapurna Kirana & Supermart",
      type: "Mini-Supermarket",
      ownerName: "Mahesh Agarwal",
      distanceMeters: 210,
      baseEtaMins: 8,
      helperName: "Deepak (Shop Helper)",
      helperAvailable: false,
      posConnected: true,
      posName: "Vyapar POS Live Sync",
      rating: 4.8,
      trustTag: "Full mini-supermarket 210m from Main Gate",
    },
    {
      id: "store-iyengar",
      name: "Hassan Iyengar Hot Bakery",
      type: "Hot Bakery",
      ownerName: "Venkatesh R",
      distanceMeters: 165,
      baseEtaMins: 7,
      helperName: "Manju (Counter Boy)",
      helperAvailable: false,
      posConnected: false,
      rating: 4.9,
      trustTag: "Oven-fresh morning milk bread, bun & rusk",
    },
    {
      id: "store-raju",
      name: "Raju Fresh Greens & Coconut",
      type: "Produce Cart",
      ownerName: "Raju Gowda",
      distanceMeters: 120,
      baseEtaMins: 6,
      helperName: "Self-Counter Only",
      helperAvailable: false,
      posConnected: false,
      rating: 4.7,
      trustTag: "20m next to Sri Krishna Dairy • ₹0 Strip Bundle Add-on",
    },
  ];

  const products: Product[] = [
    {
      id: "prod-local-batter",
      storeId: "store-krishna",
      name: "Sri Krishna Stone-Ground Dosa Batter (1 kg)",
      subtitle: "Ground at 5:30 AM today • Fermented naturally, zero soda",
      category: "Batter & Dairy",
      emoji: "🥣",
      mrp: 55,
      blinkitItemPrice: 65,
      storeMarginPct: 28,
      flashCommissionPct: 11,
      stock: "plenty",
      isLocalTrust: true,
      backupStoreProductId: "prod-annapurna-id-batter",
    },
    {
      id: "prod-id-batter-krishna",
      storeId: "store-krishna",
      name: "iD Fresh Idli & Dosa Batter (1 kg)",
      subtitle: "Chilled pouch • Today's morning batch",
      category: "Batter & Dairy",
      emoji: "🥞",
      mrp: 65,
      blinkitItemPrice: 68,
      storeMarginPct: 15,
      flashCommissionPct: 8,
      stock: "low",
      substituteProductId: "prod-local-batter",
      backupStoreProductId: "prod-annapurna-id-batter",
    },
    {
      id: "prod-nandini-milk",
      storeId: "store-krishna",
      name: "Nandini Toned Fresh Milk (500 ml)",
      subtitle: "Morning crate • Sold strictly at MRP",
      category: "Batter & Dairy",
      emoji: "🥛",
      mrp: 24,
      blinkitItemPrice: 25,
      storeMarginPct: 4,
      flashCommissionPct: 2,
      stock: "plenty",
    },
    {
      id: "prod-malai-paneer",
      storeId: "store-krishna",
      name: "Sri Krishna Soft Malai Paneer (200 g)",
      subtitle: "Freshly pressed dairy block",
      category: "Batter & Dairy",
      emoji: "🧀",
      mrp: 85,
      blinkitItemPrice: 95,
      storeMarginPct: 24,
      flashCommissionPct: 10,
      stock: "plenty",
      isLocalTrust: true,
    },
    {
      id: "prod-annapurna-id-batter",
      storeId: "store-annapurna",
      name: "iD Fresh Idli & Dosa Batter (1 kg)",
      subtitle: "Vyapar POS Verified • 14 pouches in chiller",
      category: "Batter & Dairy",
      emoji: "🥞",
      mrp: 65,
      blinkitItemPrice: 68,
      storeMarginPct: 15,
      flashCommissionPct: 8,
      stock: "plenty",
    },
    {
      id: "prod-brown-eggs",
      storeId: "store-annapurna",
      name: "Farm Fresh Brown Eggs (Pack of 6)",
      subtitle: "Checked zero-crack tray",
      category: "Bakery & Breakfast",
      emoji: "🥚",
      mrp: 52,
      blinkitItemPrice: 60,
      storeMarginPct: 18,
      flashCommissionPct: 9,
      stock: "plenty",
    },
    {
      id: "prod-filter-coffee",
      storeId: "store-annapurna",
      name: "Cothas Filter Coffee Powder (200 g)",
      subtitle: "80:20 Classic Bengaluru blend",
      category: "Kirana Staples",
      emoji: "☕",
      mrp: 115,
      blinkitItemPrice: 120,
      storeMarginPct: 16,
      flashCommissionPct: 8,
      stock: "plenty",
    },
    {
      id: "prod-peanut-chutney",
      storeId: "store-annapurna",
      name: "Brahmins Instant Chutney Powder (100 g)",
      subtitle: "Pairs with hot dosa & idli",
      category: "Kirana Staples",
      emoji: "🌶️",
      mrp: 48,
      blinkitItemPrice: 52,
      storeMarginPct: 18,
      flashCommissionPct: 9,
      stock: "plenty",
    },
    {
      id: "prod-iyengar-bread",
      storeId: "store-iyengar",
      name: "Iyengar Oven-Fresh Milk Bread Loaf",
      subtitle: "Baked 7:00 AM • Soft crustless slices",
      category: "Bakery & Breakfast",
      emoji: "🍞",
      mrp: 42,
      blinkitItemPrice: 50,
      storeMarginPct: 32,
      flashCommissionPct: 12,
      stock: "plenty",
      isLocalTrust: true,
    },
    {
      id: "prod-khara-bun",
      storeId: "store-iyengar",
      name: "Spiced Khara Bun (Pack of 2)",
      subtitle: "Local bakery classic with green chilli & cumin",
      category: "Bakery & Breakfast",
      emoji: "🥯",
      mrp: 30,
      blinkitItemPrice: 40,
      storeMarginPct: 35,
      flashCommissionPct: 12,
      stock: "plenty",
      isLocalTrust: true,
    },
    {
      id: "prod-chutney-greens",
      storeId: "store-raju",
      name: "Dosa Chutney Kit (Fresh Coconut + Coriander + Curry Leaves)",
      subtitle: "Washed morning bunch • 20m next to batter shop",
      category: "Fresh Greens",
      emoji: "🌿",
      mrp: 35,
      blinkitItemPrice: 52,
      storeMarginPct: 35,
      flashCommissionPct: 12,
      stock: "plenty",
      isLocalTrust: true,
    },
    {
      id: "prod-ginger-chilli",
      storeId: "store-raju",
      name: "Fresh Coriander, Ginger & Green Chilli Pack",
      subtitle: "Quick ₹18 strip add-on • Zero extra delivery fee",
      category: "Fresh Greens",
      emoji: "🥬",
      mrp: 18,
      blinkitItemPrice: 30,
      storeMarginPct: 35,
      flashCommissionPct: 12,
      stock: "plenty",
    },
  ];

  const runners: ClusterRunner[] = [
    {
      id: "runner-1",
      name: "Karthik M",
      vehicle: "E-Cycle #04 (Zero Fuel)",
      gatePassId: "MyGate Fast-Pass #PG-882",
      status: "AVAILABLE_AT_STRIP",
      dropsToday: 28,
    },
    {
      id: "runner-2",
      name: "Naveen K",
      vehicle: "E-Cycle #07 (Zero Fuel)",
      gatePassId: "MyGate Fast-Pass #PG-889",
      status: "AVAILABLE_AT_STRIP",
      dropsToday: 24,
    },
  ];

  return {
    clusterName: "Gate-Strip Cluster #12 (120m–210m)",
    societyName: "Prestige Lakeside Habitat (1,850 Flats)",
    nearestDarkStoreKm: 2.9,
    blinkitCurrentEtaMins: 22,
    simulatePeakSurgeRunnersBusy: false,
    stores,
    products,
    runners,
    orders: [],
  };
}

const globalForCluster = globalThis as unknown as {
  flashClusterState?: ClusterState;
};

export function getClusterState(): ClusterState {
  if (!globalForCluster.flashClusterState) {
    globalForCluster.flashClusterState = createInitialState();
  }
  return globalForCluster.flashClusterState;
}

export function resetClusterState(): ClusterState {
  globalForCluster.flashClusterState = createInitialState();
  return globalForCluster.flashClusterState;
}

export function createOrder(
  cartItems: { productId: string; qty: number }[],
  options?: {
    residentFlat?: string;
    preferRapido3PL?: boolean;
    hasFlashPass?: boolean;
  }
): Order {
  const state = getClusterState();
  const evalResult = evaluateCartDispatchAndEconomics(state, cartItems, options);

  const items: OrderItem[] = cartItems
    .map((ci) => {
      const prod = state.products.find((p) => p.id === ci.productId);
      if (!prod || ci.qty <= 0) return null;
      const store = state.stores.find((s) => s.id === prod.storeId);
      return {
        productId: prod.id,
        storeId: prod.storeId,
        storeName: store?.name ?? "Gate Shop",
        name: prod.name,
        emoji: prod.emoji,
        mrp: prod.mrp,
        qty: ci.qty,
        flashCommissionPct: prod.flashCommissionPct,
      };
    })
    .filter((x): x is OrderItem => Boolean(x));

  if (items.length === 0) {
    throw new Error("Cart cannot be empty");
  }

  const now = Date.now();
  const orderId = `FL-${Math.floor(1000 + Math.random() * 9000)}`;

  if (evalResult.runnerId && evalResult.recommendedTier === "CLUSTER_ECYCLE") {
    const runner = state.runners.find((r) => r.id === evalResult.runnerId);
    if (runner) {
      runner.status = "ON_DROP";
      runner.activeOrderId = orderId;
    }
  }

  const tierDesc =
    evalResult.recommendedTier === "SHOP_HELPER"
      ? "Tier 1 (Shop Helper Direct)"
      : evalResult.recommendedTier === "CLUSTER_ECYCLE"
      ? "Tier 2 (Shared Gate E-Cycle Runner)"
      : "Tier 3 (Opt-in Rapido Parcel 3PL)";

  const order: Order = {
    id: orderId,
    residentFlat:
      options?.residentFlat ?? "Tower B • Flat 402 (Prestige Lakeside)",
    items,
    storeIds: evalResult.storeIds,
    primaryStoreId: evalResult.storeIds[0],
    dispatchTier: evalResult.recommendedTier,
    assignedWorkerLabel: evalResult.workerLabel,
    runnerId: evalResult.runnerId,
    status: "PENDING_STORE",
    createdAt: now,
    slaDeadlineAt: now + 45 * 1000,
    economics: evalResult.economics,
    hopHistory: [],
    timeline: [
      {
        time: formatNow(),
        actor: "Dispatch",
        label: `Matched ${tierDesc}: ${evalResult.workerLabel} (45s Store SLA started)`,
      },
      {
        time: formatNow(),
        actor: "Resident",
        label: `Order placed at MRP (₹${evalResult.economics.itemsMrpTotal}) — saving ₹${evalResult.economics.customerSavingsVsBlinkit} vs Blinkit/Zepto`,
      },
    ],
  };

  state.orders.unshift(order);
  return order;
}

export function performOrderAction(
  orderId: string,
  action:
    | "STORE_ACCEPT"
    | "STORE_MARK_READY"
    | "STORE_PROPOSE_SWAP"
    | "RESIDENT_ACCEPT_SWAP"
    | "STORE_HOP_NEIGHBOR"
    | "RUNNER_PICKUP"
    | "RUNNER_DELIVER"
): Order {
  const state = getClusterState();
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) {
    throw new Error("Order not found");
  }

  const primaryStore = state.stores.find((s) => s.id === order.primaryStoreId);

  if (action === "STORE_ACCEPT") {
    order.status = "PACKING";
    order.timeline.unshift({
      time: formatNow(),
      actor: "Store",
      label: `${primaryStore?.name ?? "Store"} confirmed stock & started 60-sec counter pack`,
    });
  } else if (action === "STORE_PROPOSE_SWAP") {
    const targetItem =
      order.items.find((it) => {
        const p = state.products.find((pr) => pr.id === it.productId);
        return Boolean(p?.substituteProductId);
      }) ?? order.items[0];

    const origProd = state.products.find((p) => p.id === targetItem.productId);
    const subProd =
      state.products.find((p) => p.id === origProd?.substituteProductId) ??
      state.products.find(
        (p) =>
          p.storeId === order.primaryStoreId && p.id !== targetItem.productId
      );

    if (origProd) {
      origProd.stock = "out";
    }

    if (subProd) {
      order.status = "SWAP_PROPOSED";
      order.swapProposal = {
        originalProductId: targetItem.productId,
        originalItemName: targetItem.name,
        originalMrp: targetItem.mrp,
        substituteProductId: subProd.id,
        substituteName: subProd.name,
        substituteMrp: subProd.mrp,
        reason:
          "Last pouch bought by walk-in customer 2 mins ago. Fresh morning batch substitute ready now!",
      };
      order.timeline.unshift({
        time: formatNow(),
        actor: "Store",
        label: `Walk-in stock-out on ${targetItem.name} — proposed 1-Tap Swap to ${subProd.name} (₹${subProd.mrp})`,
      });
    }
  } else if (action === "RESIDENT_ACCEPT_SWAP" && order.swapProposal) {
    const swap = order.swapProposal;
    const subProd = state.products.find(
      (p) => p.id === swap.substituteProductId
    );
    order.items = order.items.map((it) =>
      it.productId === swap.originalProductId && subProd
        ? {
            ...it,
            productId: subProd.id,
            name: subProd.name,
            emoji: subProd.emoji,
            mrp: subProd.mrp,
            flashCommissionPct: subProd.flashCommissionPct,
          }
        : it
    );
    const newMrp = order.items.reduce((s, it) => s + it.mrp * it.qty, 0);
    const newComm = Number(
      order.items
        .reduce(
          (s, it) => s + (it.mrp * it.qty * it.flashCommissionPct) / 100,
          0
        )
        .toFixed(2)
    );
    order.economics.itemsMrpTotal = newMrp;
    order.economics.customerTotalPaid =
      newMrp + order.economics.customerDeliveryFee;
    order.economics.customerSavingsVsBlinkit = Math.max(
      0,
      order.economics.blinkitEquivalentTotal - order.economics.customerTotalPaid
    );
    order.economics.flashCommissionEarned = newComm;
    order.economics.flashNetMargin = Number(
      (
        newComm +
        order.economics.customerDeliveryFee -
        order.economics.deliveryLogisticsCost -
        order.economics.paymentGatewayCost
      ).toFixed(2)
    );
    order.swapProposal = undefined;
    order.status = "PACKING";
    order.timeline.unshift({
      time: formatNow(),
      actor: "Resident",
      label: `Approved 1-Tap Swap -> ${swap.substituteName} (₹${swap.substituteMrp}). Store packing immediately!`,
    });
  } else if (action === "STORE_HOP_NEIGHBOR") {
    const backupStore =
      state.stores.find((s) => s.id !== order.primaryStoreId) ??
      state.stores[1];
    const oldStoreName = primaryStore?.name ?? "Primary Shop";

    order.primaryStoreId = backupStore.id;
    order.storeIds = Array.from(
      new Set(
        order.storeIds.map((sid) =>
          sid === primaryStore?.id ? backupStore.id : sid
        )
      )
    );
    order.items = order.items.map((it) =>
      it.storeId === primaryStore?.id
        ? { ...it, storeId: backupStore.id, storeName: backupStore.name }
        : it
    );

    if (order.dispatchTier === "SHOP_HELPER") {
      const freeRunner = state.runners.find(
        (r) => r.status === "AVAILABLE_AT_STRIP"
      );
      order.dispatchTier = "CLUSTER_ECYCLE";
      order.assignedWorkerLabel = freeRunner
        ? `${freeRunner.name} • ${freeRunner.vehicle}`
        : "Karthik M • E-Cycle #04";
      if (freeRunner) {
        freeRunner.status = "ON_DROP";
        freeRunner.activeOrderId = order.id;
        order.runnerId = freeRunner.id;
      }
      order.economics.estimatedEtaMins = backupStore.baseEtaMins + 1;
    }

    const hopMsg = `Auto-hopped from ${oldStoreName} to ${backupStore.name} (70m away on same strip) — zero cancellation!`;
    order.hopHistory.push(hopMsg);
    order.status = "PACKING";
    order.timeline.unshift({
      time: formatNow(),
      actor: "Dispatch",
      label: hopMsg,
    });
  } else if (action === "STORE_MARK_READY") {
    order.status = "READY_FOR_PICKUP";
    order.timeline.unshift({
      time: formatNow(),
      actor: "Store",
      label: `Bag sealed at counter — ready for ${order.assignedWorkerLabel}`,
    });
  } else if (action === "RUNNER_PICKUP") {
    order.status = "OUT_FOR_DELIVERY";
    const gateNote =
      order.dispatchTier === "RAPIDO_3PL"
        ? "Waiting for MyGate visitor call approval at main gate"
        : "Cleared security in 0s via Pre-Approved MyGate Fast-Pass";
    order.timeline.unshift({
      time: formatNow(),
      actor: "Runner",
      label: `Picked up from strip (${order.storeIds.length} shop${
        order.storeIds.length > 1 ? "s" : ""
      }) • ${gateNote}`,
    });
  } else if (action === "RUNNER_DELIVER") {
    order.status = "DELIVERED";
    order.deliveredAt = Date.now();
    if (order.runnerId) {
      const r = state.runners.find((ru) => ru.id === order.runnerId);
      if (r) {
        r.status = "AVAILABLE_AT_STRIP";
        r.activeOrderId = undefined;
        r.dropsToday += 1;
      }
    }
    order.timeline.unshift({
      time: formatNow(),
      actor: "Runner",
      label: `Delivered to ${order.residentFlat} in ~${order.economics.estimatedEtaMins} mins! Net Flash Profit: +₹${order.economics.flashNetMargin}`,
    });
  }

  return order;
}
