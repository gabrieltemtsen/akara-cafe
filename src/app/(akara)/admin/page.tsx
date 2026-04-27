"use client";

import { useMemo, useState } from "react";
import { ConvexProvider, ConvexReactClient, useMutation, useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;

function AdminInner() {
  const pending = useQuery(api.orders.listPendingVerification, {});
  const approve = useMutation(api.orders.approvePayment);
  const reject = useMutation(api.orders.rejectPayment);

  const [note, setNote] = useState<string>("");

  return (
    <div style={{ padding: 24, fontFamily: "system-ui" }}>
      <h1 style={{ fontSize: 22, fontWeight: 700 }}>Admin — Payment Approvals</h1>
      <p style={{ opacity: 0.8, marginTop: 6 }}>
        Orders only enter the queue after payment is approved.
      </p>

      <div style={{ marginTop: 18, display: "flex", gap: 10, alignItems: "center" }}>
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Optional note (used for approve/reject event)"
          style={{ padding: "10px 12px", border: "1px solid rgba(0,0,0,.15)", borderRadius: 10, width: 420 }}
        />
      </div>

      <div style={{ marginTop: 18 }}>
        {!pending && <div>Loading…</div>}
        {pending && pending.length === 0 && <div>No orders pending verification.</div>}

        {pending && pending.length > 0 && (
          <div style={{ display: "grid", gap: 12 }}>
            {pending.map((o) => (
              <div
                key={o._id}
                style={{
                  border: "1px solid rgba(0,0,0,.12)",
                  borderRadius: 14,
                  padding: 14,
                  display: "grid",
                  gap: 8,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", gap: 16 }}>
                  <div>
                    <div style={{ fontWeight: 700 }}>Order {o._id}</div>
                    <div style={{ opacity: 0.75, fontSize: 13 }}>
                      {o.orderType} · total {o.total} · {new Date(o.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <button
                      onClick={async () => {
                        await approve({ orderId: o._id, note: note || undefined });
                      }}
                      style={{
                        padding: "8px 12px",
                        borderRadius: 10,
                        border: "1px solid rgba(0,0,0,.15)",
                        background: "#2A5C2D",
                        color: "white",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      Approve
                    </button>
                    <button
                      onClick={async () => {
                        await reject({ orderId: o._id, reason: note || undefined });
                      }}
                      style={{
                        padding: "8px 12px",
                        borderRadius: 10,
                        border: "1px solid rgba(0,0,0,.15)",
                        background: "#C0392B",
                        color: "white",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      Reject
                    </button>
                  </div>
                </div>

                <div style={{ fontSize: 13, opacity: 0.8 }}>
                  Payment status: <b>{o.paymentStatus}</b> · Order status: <b>{o.orderStatus}</b>
                </div>
                <div style={{ fontSize: 13, opacity: 0.8 }}>
                  Receipt: <b>{o.receiptFilename ?? "(uploaded)"}</b>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminPage() {
  const client = useMemo(() => {
    if (!convexUrl) return null;
    return new ConvexReactClient(convexUrl);
  }, []);

  if (!convexUrl) {
    return (
      <div style={{ padding: 24, fontFamily: "system-ui" }}>
        Missing NEXT_PUBLIC_CONVEX_URL. Run <code>npx convex dev</code> locally or set env vars in Vercel.
      </div>
    );
  }

  // client is guaranteed non-null here because we early-return when convexUrl is missing.
  return (
    <ConvexProvider client={client as ConvexReactClient}>
      <AdminInner />
    </ConvexProvider>
  );
}
