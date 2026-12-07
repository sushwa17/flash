import { NextRequest, NextResponse } from "next/server";
import {
  createOrder,
  getClusterState,
  performOrderAction,
  resetClusterState,
} from "@/lib/hyperlocal-engine";
import { StockLevel } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const state = getClusterState();
  return NextResponse.json(state);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const state = getClusterState();

    switch (body.type) {
      case "CREATE_ORDER": {
        const order = createOrder(body.cartItems ?? [], body.options);
        return NextResponse.json({ ok: true, order, state: getClusterState() });
      }

      case "ORDER_ACTION": {
        const order = performOrderAction(body.orderId, body.action);
        return NextResponse.json({ ok: true, order, state: getClusterState() });
      }

      case "TOGGLE_HELPER": {
        const store = state.stores.find((s) => s.id === body.storeId);
        if (!store) {
          return NextResponse.json(
            { ok: false, error: "Store not found" },
            { status: 404 }
          );
        }
        store.helperAvailable = !store.helperAvailable;
        return NextResponse.json({ ok: true, state });
      }

      case "UPDATE_STOCK": {
        const prod = state.products.find((p) => p.id === body.productId);
        if (!prod) {
          return NextResponse.json(
            { ok: false, error: "Product not found" },
            { status: 404 }
          );
        }
        prod.stock = body.stock as StockLevel;
        return NextResponse.json({ ok: true, state });
      }

      case "TOGGLE_SURGE": {
        state.simulatePeakSurgeRunnersBusy = !state.simulatePeakSurgeRunnersBusy;
        return NextResponse.json({ ok: true, state });
      }

      case "RESET_DEMO": {
        const fresh = resetClusterState();
        return NextResponse.json({ ok: true, state: fresh });
      }

      default:
        return NextResponse.json(
          { ok: false, error: "Unknown action type" },
          { status: 400 }
        );
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unexpected error";
    return NextResponse.json({ ok: false, error: message }, { status: 400 });
  }
}
