import {
  ClusterState,
  DispatchTier,
  OrderEconomics,
  Product,
} from "./types";

export function evaluateCartDispatchAndEconomics(
  state: ClusterState,
  cartItems: { productId: string; qty: number }[],
  options?: { preferRapido3PL?: boolean; hasFlashPass?: boolean }
): {
  recommendedTier: DispatchTier;
  workerLabel: string;
  runnerId?: string;
  rapidoRequiredDueToSurge: boolean;
  economics: OrderEconomics;
  storeIds: string[];
} {
  const detailedItems = cartItems
    .map((ci) => {
      const prod = state.products.find((p) => p.id === ci.productId);
      if (!prod || ci.qty <= 0) return null;
      return { prod, qty: ci.qty };
    })
    .filter((x): x is { prod: Product; qty: number } => Boolean(x));

  const storeIds = Array.from(new Set(detailedItems.map((x) => x.prod.storeId)));
  const itemsMrpTotal = detailedItems.reduce(
    (sum, x) => sum + x.prod.mrp * x.qty,
    0
  );
  const blinkitItemsSubtotal = detailedItems.reduce(
    (sum, x) => sum + x.prod.blinkitItemPrice * x.qty,
    0
  );

  const flashCommissionEarned = Number(
    detailedItems
      .reduce(
        (sum, x) =>
          sum + (x.prod.mrp * x.qty * x.prod.flashCommissionPct) / 100,
        0
      )
      .toFixed(2)
  );

  const blinkitHandling = 11;
  const blinkitDelivery = itemsMrpTotal >= 199 ? 16 : 25;
  const blinkitSmallCart = itemsMrpTotal < 149 ? 25 : 0;
  const blinkitEquivalentTotal =
    itemsMrpTotal === 0
      ? 0
      : blinkitItemsSubtotal +
        blinkitHandling +
        blinkitDelivery +
        blinkitSmallCart;
  const blinkitFeeBreakdown =
    itemsMrpTotal < 149
      ? `Items ₹${blinkitItemsSubtotal} + ₹${blinkitDelivery} delivery + ₹${blinkitSmallCart} small-cart + ₹${blinkitHandling} handling`
      : `Items ₹${blinkitItemsSubtotal} + ₹${blinkitDelivery} delivery + ₹${blinkitHandling} handling`;

  const singleStore =
    storeIds.length === 1
      ? state.stores.find((s) => s.id === storeIds[0])
      : undefined;

  const availableRunner = state.simulatePeakSurgeRunnersBusy
    ? undefined
    : state.runners.find((r) => r.status === "AVAILABLE_AT_STRIP");

  let recommendedTier: DispatchTier = "CLUSTER_ECYCLE";
  let workerLabel = "Shared Cluster E-Cycle Runner";
  let runnerId: string | undefined;
  let estimatedEtaMins = 9;
  let customerDeliveryFee = options?.hasFlashPass ? 0 : 9;
  let deliveryLogisticsCost = 8.5;
  let rapidoRequiredDueToSurge = false;

  if (options?.preferRapido3PL) {
    recommendedTier = "RAPIDO_3PL";
    workerLabel = "Rapido Parcel 3PL Bike (Overflow API)";
    estimatedEtaMins = 17;
    customerDeliveryFee = itemsMrpTotal >= 400 ? 0 : 25;
    deliveryLogisticsCost = 32;
  } else if (
    singleStore &&
    singleStore.helperAvailable &&
    singleStore.distanceMeters <= 300
  ) {
    recommendedTier = "SHOP_HELPER";
    workerLabel = `${singleStore.helperName} @ ${singleStore.name}`;
    estimatedEtaMins = singleStore.baseEtaMins;
    customerDeliveryFee = options?.hasFlashPass ? 0 : 5;
    deliveryLogisticsCost = options?.hasFlashPass ? 0 : 5;
  } else if (availableRunner) {
    recommendedTier = "CLUSTER_ECYCLE";
    workerLabel = `${availableRunner.name.trim()} • ${availableRunner.vehicle}`;
    runnerId = availableRunner.id;
    const maxBaseEta = storeIds.reduce((max, sid) => {
      const s = state.stores.find((st) => st.id === sid);
      return Math.max(max, s?.baseEtaMins ?? 8);
    }, 7);
    estimatedEtaMins = maxBaseEta + (storeIds.length > 1 ? 2 : 1);
    customerDeliveryFee = options?.hasFlashPass ? 0 : 9;
    deliveryLogisticsCost = 8.5;
  } else {
    rapidoRequiredDueToSurge = true;
    recommendedTier = "RAPIDO_3PL";
    workerLabel = "Rapido Parcel 3PL Bike (Surge Overflow)";
    estimatedEtaMins = 17;
    customerDeliveryFee = itemsMrpTotal >= 400 ? 0 : 25;
    deliveryLogisticsCost = 32;
  }

  if (itemsMrpTotal === 0) {
    customerDeliveryFee = 0;
    deliveryLogisticsCost = 0;
  }

  const paymentGatewayCost = itemsMrpTotal > 0 ? 0.35 : 0;
  const customerTotalPaid = itemsMrpTotal + customerDeliveryFee;
  const customerSavingsVsBlinkit = Math.max(
    0,
    blinkitEquivalentTotal - customerTotalPaid
  );

  const flashNetMargin = Number(
    (
      flashCommissionEarned +
      customerDeliveryFee -
      deliveryLogisticsCost -
      paymentGatewayCost
    ).toFixed(2)
  );

  const unprotectedRapidoNetMargin = Number(
    (flashCommissionEarned + 0 - 32 - paymentGatewayCost).toFixed(2)
  );

  return {
    recommendedTier,
    workerLabel,
    runnerId,
    rapidoRequiredDueToSurge,
    storeIds,
    economics: {
      itemsMrpTotal,
      customerDeliveryFee,
      customerTotalPaid,
      blinkitEquivalentTotal,
      blinkitFeeBreakdown,
      customerSavingsVsBlinkit,
      estimatedEtaMins,
      blinkitEtaMins: state.blinkitCurrentEtaMins,
      flashCommissionEarned,
      deliveryLogisticsCost,
      paymentGatewayCost,
      flashNetMargin,
      unprotectedRapidoNetMargin,
    },
  };
}
