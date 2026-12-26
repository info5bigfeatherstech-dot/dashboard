"use client";

import { Suspense, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Pencil,
  Phone,
  User,
} from "lucide-react";
import { toast } from "@/lib/toast";
import PageShell from "@/components/layout/PageShell";
import ProductCell from "@/components/common/ProductCell";
import StatusBadge from "@/components/common/StatusBadge";
import ErrorState from "@/components/common/ErrorState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useOrder,
  useConfirmOrder,
  useUpdateOrderDetails,
} from "@/hooks/useOrders";
import { formatCurrency, formatDate } from "@/lib/formatters";

function OrderDetailContent() {
  const params = useParams();
  const router = useRouter();
  const orderId = params?.id;

  const { data: res, isLoading, isError, error, refetch } = useOrder(orderId);
  const confirmOrder = useConfirmOrder();
  const updateOrderDetails = useUpdateOrderDetails();
  const order = res?.data;

  const [isEditingCustomer, setIsEditingCustomer] = useState(false);
  const [customerForm, setCustomerForm] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    address: "",
  });

  const isConfirmed =
    String(order?.fulfillmentStatus || "").toUpperCase() === "CONFIRMED";
  const isCancelled =
    String(order?.fulfillmentStatus || "").toUpperCase() === "CANCELLED";

  const handleConfirm = () => {
    if (!order) return;
    confirmOrder.mutate(order.id, {
      onSuccess: () => {
        toast.success(`Order ${order.id} confirmed!`);
      },
      onError: (err) => {
        toast.error(err?.message || "Failed to confirm order.");
      },
    });
  };

  const startEditing = () => {
    if (!order) return;
    setCustomerForm({
      customerName: order.customerName || "",
      customerEmail: order.customerEmail || "",
      customerPhone: order.customerPhone || "",
      address: order.address || "",
    });
    setIsEditingCustomer(true);
  };

  const handleSaveCustomer = (e) => {
    e.preventDefault();
    if (!order) return;
    updateOrderDetails.mutate(
      { id: order.id, payload: customerForm },
      {
        onSuccess: () => {
          toast.success("Customer details updated.");
          setIsEditingCustomer(false);
        },
        onError: (err) => {
          toast.error(err?.message || "Failed to update customer details.");
        },
      }
    );
  };

  return (
    <PageShell>
      {/* Top Bar */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => router.back()}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Orders
          </button>

          {isLoading ? (
            <Skeleton className="h-8 w-56" />
          ) : order ? (
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                {order.id}
              </h1>
              <StatusBadge status={order.paymentStatus} />
              <StatusBadge status={order.fulfillmentStatus} />
              <span className="text-xs text-muted-foreground">
                • Placed on {formatDate(order.date)}
              </span>
            </div>
          ) : null}
        </div>

        {order && !isCancelled && (
          <div className="flex items-center gap-2">
            <Button
              type="button"
              onClick={handleConfirm}
              disabled={confirmOrder.isPending || isConfirmed}
              variant={isConfirmed ? "secondary" : "default"}
              className="gap-1.5"
            >
              <Check className="h-4 w-4" />
              {confirmOrder.isPending
                ? "Confirming..."
                : isConfirmed
                ? "Order Confirmed"
                : "Confirm Order"}
            </Button>
          </div>
        )}
      </div>

      {isError ? (
        <div className="rounded-lg border border-border bg-card">
          <ErrorState
            title="Order not found"
            message={error?.message || "Unable to load this order."}
            onRetry={refetch}
          />
        </div>
      ) : isLoading ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[2fr_1fr]">
          <Skeleton className="h-72 rounded-lg" />
          <Skeleton className="h-72 rounded-lg" />
        </div>
      ) : order ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[2fr_1fr]">
          {/* Left Column: Products, Pricing & Timeline */}
          <div className="space-y-6">
            <div className="rounded-lg border border-border bg-card p-5 shadow-[0_0.0625rem_0.125rem_rgba(16,24,40,0.04)]">
              <h2 className="text-sm font-semibold text-foreground mb-4">
                Product Details ({order.items?.length ?? order.itemsCount})
              </h2>

              <div className="rounded-lg border border-border divide-y divide-border">
                {(order.items || []).map((item, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between gap-4 px-4 py-3 text-sm"
                  >
                    <ProductCell
                      image={item.image}
                      title={item.name}
                      subtitle={`${item.sku ? `${item.sku} • ` : ""}${formatCurrency(item.price)} × ${item.qty}`}
                    />
                    <span className="font-semibold text-foreground shrink-0">
                      {formatCurrency(item.price * item.qty)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 space-y-2 rounded-lg bg-page p-4 text-sm">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Subtotal</span>
                  <span>{formatCurrency(order.subtotal ?? order.total)}</span>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Shipping</span>
                  <span>
                    {order.shippingFee ? formatCurrency(order.shippingFee) : "Free"}
                  </span>
                </div>
                <Separator className="my-2" />
                <div className="flex items-center justify-between font-semibold text-foreground">
                  <span>Order Total</span>
                  <span>{formatCurrency(order.total)}</span>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-border bg-card p-5 shadow-[0_0.0625rem_0.125rem_rgba(16,24,40,0.04)]">
              <h2 className="text-sm font-semibold text-foreground mb-4">
                Order Timeline
              </h2>
              <div className="space-y-3.5">
                {(order.timeline || []).map((step, i) => (
                  <div key={i} className="flex items-start gap-3">
                    {step.done ? (
                      <CheckCircle2 className="h-4 w-4 text-success shrink-0 mt-0.5" />
                    ) : (
                      <Clock className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                    )}
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {step.label}
                      </p>
                      <p className="text-xs text-muted-foreground">{step.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Editable Customer & Shipping Address */}
          <div className="space-y-6">
            {isEditingCustomer ? (
              <form
                onSubmit={handleSaveCustomer}
                className="rounded-lg border border-border bg-card p-5 shadow-[0_0.0625rem_0.125rem_rgba(16,24,40,0.04)] space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-foreground">
                    Edit Customer &amp; Address
                  </h2>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="cust-name" className="text-xs">
                    Customer Name
                  </Label>
                  <Input
                    id="cust-name"
                    value={customerForm.customerName}
                    onChange={(e) =>
                      setCustomerForm({
                        ...customerForm,
                        customerName: e.target.value,
                      })
                    }
                    className="h-9 text-sm"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="cust-email" className="text-xs">
                    Email
                  </Label>
                  <Input
                    id="cust-email"
                    type="email"
                    value={customerForm.customerEmail}
                    onChange={(e) =>
                      setCustomerForm({
                        ...customerForm,
                        customerEmail: e.target.value,
                      })
                    }
                    className="h-9 text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="cust-phone" className="text-xs">
                    Phone
                  </Label>
                  <Input
                    id="cust-phone"
                    value={customerForm.customerPhone}
                    onChange={(e) =>
                      setCustomerForm({
                        ...customerForm,
                        customerPhone: e.target.value,
                      })
                    }
                    className="h-9 text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="cust-address" className="text-xs">
                    Shipping Address
                  </Label>
                  <Textarea
                    id="cust-address"
                    value={customerForm.address}
                    onChange={(e) =>
                      setCustomerForm({
                        ...customerForm,
                        address: e.target.value,
                      })
                    }
                    rows={3}
                    className="text-sm"
                    required
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setIsEditingCustomer(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    size="sm"
                    disabled={updateOrderDetails.isPending}
                  >
                    {updateOrderDetails.isPending ? "Saving..." : "Save"}
                  </Button>
                </div>
              </form>
            ) : (
              <>
                <div className="rounded-lg border border-border bg-card p-5 shadow-[0_0.0625rem_0.125rem_rgba(16,24,40,0.04)]">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-sm font-semibold text-foreground">
                      Customer Details
                    </h2>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={startEditing}
                      className="h-7 gap-1 text-xs text-muted-foreground hover:text-primary"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                  </div>
                  <div className="space-y-2.5 text-sm">
                    <div className="flex items-center gap-2.5 font-medium text-foreground">
                      <User className="h-4 w-4 text-muted-foreground shrink-0" />
                      <span>{order.customerName}</span>
                    </div>
                    {order.customerEmail && (
                      <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
                        <Mail className="h-4 w-4 shrink-0" />
                        <span>{order.customerEmail}</span>
                      </div>
                    )}
                    {order.customerPhone && (
                      <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
                        <Phone className="h-4 w-4 shrink-0" />
                        <span>{order.customerPhone}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="rounded-lg border border-border bg-card p-5 shadow-[0_0.0625rem_0.125rem_rgba(16,24,40,0.04)]">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-sm font-semibold text-foreground">
                      Shipping Address
                    </h2>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={startEditing}
                      className="h-7 gap-1 text-xs text-muted-foreground hover:text-primary"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                  </div>
                  <div className="flex items-start gap-2.5 text-sm text-foreground">
                    <MapPin className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                    <span>{order.address}</span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      ) : null}
    </PageShell>
  );
}

export default function OrderDetailPage() {
  return (
    <Suspense
      fallback={
        <PageShell>
          <Skeleton className="h-8 w-56 mb-6" />
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[2fr_1fr]">
            <Skeleton className="h-72 rounded-lg" />
            <Skeleton className="h-72 rounded-lg" />
          </div>
        </PageShell>
      }
    >
      <OrderDetailContent />
    </Suspense>
  );
}
