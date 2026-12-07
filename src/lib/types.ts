export type StockLevel = "plenty" | "low" | "out";

export type DispatchTier = "SHOP_HELPER" | "CLUSTER_ECYCLE" | "RAPIDO_3PL";

export type OrderStatus =
  | "PENDING_STORE"
  | "SWAP_PROPOSED"
  | "PACKING"
  | "READY_FOR_PICKUP"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "CANCELLED";

export interface Product {
  id: string;
  storeId: string;
  name: string;
  subtitle: string;
  category: "Batter & Dairy" | "Bakery & Breakfast" | "Fresh Greens" | "Kirana Staples";
  emoji: string;
  mrp: number;
  blinkitItemPrice: number;
  storeMarginPct: number;
  flashCommissionPct: number;
  stock: StockLevel;
  isLocalTrust?: boolean;
  substituteProductId?: string;
  backupStoreProductId?: string;
}

export interface Store {
  id: string;
  name: string;
  type: "Dairy & Batter" | "Mini-Supermarket" | "Hot Bakery" | "Produce Cart";
  ownerName: string;
  distanceMeters: number;
  baseEtaMins: number;
  helperName: string;
  helperAvailable: boolean;
  posConnected: boolean;
  posName?: string;
  rating: number;
  trustTag: string;
}

export interface ClusterRunner {
  id: string;
  name: string;
  vehicle: string;
  gatePassId: string;
  status: "AVAILABLE_AT_STRIP" | "ON_DROP";
  activeOrderId?: string;
  dropsToday: number;
}

export interface OrderEconomics {
  itemsMrpTotal: number;
  customerDeliveryFee: number;
  customerTotalPaid: number;
  blinkitEquivalentTotal: number;
  blinkitFeeBreakdown: string;
  customerSavingsVsBlinkit: number;
  estimatedEtaMins: number;
  blinkitEtaMins: number;
  flashCommissionEarned: number;
  deliveryLogisticsCost: number;
  paymentGatewayCost: number;
  flashNetMargin: number;
  unprotectedRapidoNetMargin: number;
}

export interface OrderItem {
  productId: string;
  storeId: string;
  storeName: string;
  name: string;
  emoji: string;
  mrp: number;
  qty: number;
  flashCommissionPct: number;
}

export interface SwapProposal {
  originalProductId: string;
  originalItemName: string;
  originalMrp: number;
  substituteProductId: string;
  substituteName: string;
  substituteMrp: number;
  reason: string;
}

export interface TimelineEntry {
  time: string;
  label: string;
  actor: "Resident" | "Store" | "Dispatch" | "Runner";
}

export interface Order {
  id: string;
  residentFlat: string;
  items: OrderItem[];
  storeIds: string[];
  primaryStoreId: string;
  dispatchTier: DispatchTier;
  assignedWorkerLabel: string;
  runnerId?: string;
  status: OrderStatus;
  createdAt: number;
  slaDeadlineAt: number;
  deliveredAt?: number;
  economics: OrderEconomics;
  swapProposal?: SwapProposal;
  hopHistory: string[];
  timeline: TimelineEntry[];
}

export interface ClusterState {
  clusterName: string;
  societyName: string;
  nearestDarkStoreKm: number;
  blinkitCurrentEtaMins: number;
  simulatePeakSurgeRunnersBusy: boolean;
  stores: Store[];
  products: Product[];
  runners: ClusterRunner[];
  orders: Order[];
}
