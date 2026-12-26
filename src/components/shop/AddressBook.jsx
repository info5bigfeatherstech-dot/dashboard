"use client";

import { useState } from "react";
import {
  Briefcase,
  CheckCircle2,
  Home,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { toast } from "@/lib/toast";
import {
  useAddAddress,
  useAddresses,
  useDeleteAddress,
  usePincodeLookup,
  usePincodeServiceability,
  useUpdateAddress,
} from "@/hooks/useAddresses";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

const EMPTY_FORM = {
  fullName: "",
  phone: "",
  postalCode: "",
  city: "",
  state: "",
  area: "",
  addressLine1: "",
  addressLine2: "",
  landmark: "",
  addressType: "home",
  isDefault: false,
};

const TYPE_ICONS = {
  home: Home,
  work: Briefcase,
  other: MapPin,
};

export default function AddressBook({
  selectable = false,
  selectedAddressId = null,
  onSelectAddress,
  primaryColor = "#0B245B",
  radius = 8,
}) {
  const { data: addrRes, isLoading } = useAddresses();
  const addAddress = useAddAddress();
  const updateAddress = useUpdateAddress();
  const deleteAddress = useDeleteAddress();
  const pincodeLookup = usePincodeLookup();
  const serviceability = usePincodeServiceability();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [areaOptions, setAreaOptions] = useState([]);
  const [deliveryInfo, setDeliveryInfo] = useState(null);

  const allAddresses = [
    ...(addrRes?.defaultAddress ? [addrRes.defaultAddress] : []),
    ...(addrRes?.addresses || []),
  ];

  const handleOpenAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setAreaOptions([]);
    setDeliveryInfo(null);
    setShowForm(true);
  };

  const handleOpenEdit = (addr) => {
    setEditingId(addr._id);
    setForm({
      fullName: addr.fullName || "",
      phone: addr.phone || "",
      postalCode: addr.postalCode || "",
      city: addr.city || "",
      state: addr.state || "",
      area: addr.area || "",
      addressLine1: addr.addressLine1 || "",
      addressLine2: addr.addressLine2 || "",
      landmark: addr.landmark || "",
      addressType: addr.addressType || "home",
      isDefault: Boolean(addr.isDefault),
    });
    setAreaOptions([]);
    setDeliveryInfo(null);
    setShowForm(true);
  };

  const handlePincodeChange = async (value) => {
    const clean = value.replace(/\D/g, "").slice(0, 6);
    setForm((prev) => ({ ...prev, postalCode: clean }));
    setDeliveryInfo(null);

    if (clean.length === 6) {
      pincodeLookup.mutate(clean, {
        onSuccess: (info) => {
          setForm((prev) => ({
            ...prev,
            city: info.city || prev.city,
            state: info.state || prev.state,
            area: prev.area || info.areas?.[0] || "",
          }));
          setAreaOptions(info.areas || []);
        },
        onError: (err) => {
          toast.error(err?.message || "Invalid pincode");
          setAreaOptions([]);
        },
      });

      serviceability.mutate(clean, {
        onSuccess: (res) => setDeliveryInfo(res),
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(form.postalCode)) {
      toast.error("Please enter a valid 6-digit pincode.");
      return;
    }

    if (editingId) {
      updateAddress.mutate(
        { id: editingId, ...form },
        {
          onSuccess: (updated) => {
            toast.success("Address updated");
            setShowForm(false);
            if (selectable && updated?._id) onSelectAddress?.(updated);
          },
          onError: (err) => toast.error(err?.message || "Failed to update address"),
        }
      );
    } else {
      addAddress.mutate(form, {
        onSuccess: (created) => {
          toast.success("Address added");
          setShowForm(false);
          if (selectable && created?._id) onSelectAddress?.(created);
        },
        onError: (err) => toast.error(err?.message || "Failed to add address"),
      });
    }
  };

  const handleDelete = (id) => {
    deleteAddress.mutate(id, {
      onSuccess: () => toast.success("Address deleted"),
      onError: (err) => toast.error(err?.message || "Failed to delete address"),
    });
  };

  const isSaving = addAddress.isPending || updateAddress.isPending;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-gray-900">
            Saved Addresses ({allAddresses.length})
          </h3>
          <p className="text-xs text-gray-500">
            Auto-fills city &amp; state via India Post Pincode API
          </p>
        </div>
        {!showForm && (
          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90 cursor-pointer"
            style={{ backgroundColor: primaryColor, borderRadius: `${radius / 16}rem` }}
          >
            <Plus className="h-3.5 w-3.5" />
            Add Address
          </button>
        )}
      </div>

      {/* Add / Edit Address Popup */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto bg-white p-0">
          <DialogHeader className="border-b border-gray-200 px-5 py-4">
            <DialogTitle className="text-base font-bold text-gray-900">
              {editingId ? "Edit Address" : "Add Delivery Address"}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div className="space-y-1">
                <Label className="text-xs">Full Name *</Label>
                <Input
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Vivek Joshi"
                  className="bg-white"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Phone Number *</Label>
                <Input
                  required
                  value={form.phone}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                    })
                  }
                  placeholder="10-digit mobile"
                  className="bg-white"
                />
              </div>

              <div className="space-y-1 sm:col-span-2">
                <Label className="text-xs">Address Line 1 *</Label>
                <Input
                  required
                  value={form.addressLine1}
                  onChange={(e) =>
                    setForm({ ...form, addressLine1: e.target.value })
                  }
                  placeholder="House No. / Flat No. / Building Name"
                  className="bg-white"
                />
              </div>

              <div className="space-y-1 sm:col-span-2">
                <Label className="text-xs">Address Line 2 *</Label>
                <Input
                  required
                  value={form.addressLine2}
                  onChange={(e) =>
                    setForm({ ...form, addressLine2: e.target.value })
                  }
                  placeholder="Street / Road / Colony / Area / Village"
                  className="bg-white"
                />
              </div>

              <div className="space-y-1 sm:col-span-2">
                <Label className="text-xs">Landmark (Optional)</Label>
                <Input
                  value={form.landmark}
                  onChange={(e) =>
                    setForm({ ...form, landmark: e.target.value })
                  }
                  placeholder="Near School, Temple, Hospital, etc."
                  className="bg-white"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Pincode *</Label>
                <div className="relative">
                  <Input
                    required
                    value={form.postalCode}
                    onChange={(e) => handlePincodeChange(e.target.value)}
                    placeholder="110045"
                    className="bg-white pr-8"
                  />
                  {pincodeLookup.isPending && (
                    <Loader2 className="absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-gray-400" />
                  )}
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Area / Locality</Label>
                {areaOptions.length > 0 ? (
                  <Select
                    value={form.area}
                    onValueChange={(val) => setForm({ ...form, area: val })}
                  >
                    <SelectTrigger className="w-full h-9 bg-white">
                      <SelectValue placeholder="Select area / locality" />
                    </SelectTrigger>
                    <SelectContent>
                      {areaOptions.map((a) => (
                        <SelectItem key={a} value={a}>
                          {a}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Input
                    value={form.area}
                    onChange={(e) => setForm({ ...form, area: e.target.value })}
                    placeholder="Locality / Sector"
                    className="bg-white"
                  />
                )}
              </div>

              <div className="space-y-1">
                <Label className="text-xs">City / District *</Label>
                <Input
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="South West Delhi"
                  className="bg-white"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs">State *</Label>
                <Input
                  required
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  placeholder="Delhi"
                  className="bg-white"
                />
              </div>
            </div>

          {deliveryInfo?.isDeliverable && (
            <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-xs text-green-800">
              <Truck className="h-4 w-4 text-green-600 shrink-0" />
              <span>
                Delivery available to <strong>{form.postalCode}</strong> in{" "}
                <strong>{deliveryInfo.estimatedDays}</strong> (Prepaid &amp; COD)
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              {["home", "work", "other"].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setForm({ ...form, addressType: t })}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-medium capitalize cursor-pointer",
                    form.addressType === t
                      ? "border-transparent text-white"
                      : "border-gray-200 bg-white text-gray-700"
                  )}
                  style={
                    form.addressType === t
                      ? { backgroundColor: primaryColor }
                      : undefined
                  }
                >
                  {t}
                </button>
              ))}
            </div>

            <label className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isDefault}
                onChange={(e) =>
                  setForm({ ...form, isDefault: e.target.checked })
                }
                className="rounded border-gray-300"
              />
              Set as default address
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700 rounded-md hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2 text-xs font-semibold text-white rounded-md hover:opacity-90 disabled:opacity-60 cursor-pointer"
              style={{ backgroundColor: primaryColor }}
            >
              {isSaving ? "Saving..." : editingId ? "Update Address" : "Save Address"}
            </button>
          </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Address List */}
      {isLoading ? (
        <div className="py-6 text-xs text-gray-500">Loading saved addresses...</div>
      ) : allAddresses.length === 0 ? (
        <div className="rounded-lg border border-dashed border-gray-300 p-6 text-center text-xs text-gray-500">
          No saved addresses yet. Click &quot;Add Address&quot; to add one.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {allAddresses.map((addr) => {
            const Icon = TYPE_ICONS[addr.addressType] || MapPin;
            const isSelected = selectable && selectedAddressId === addr._id;
            return (
              <div
                key={addr._id}
                onClick={() => selectable && onSelectAddress?.(addr)}
                className={cn(
                  "relative border bg-white p-4 transition-all",
                  selectable && "cursor-pointer hover:border-gray-400",
                  isSelected
                    ? "border-2 shadow-xs bg-blue-50/20"
                    : "border-gray-200"
                )}
                style={{
                  borderRadius: `${radius / 16}rem`,
                  borderColor: isSelected ? primaryColor : undefined,
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4 text-gray-500" />
                    <span className="text-xs font-bold uppercase tracking-wide text-gray-700">
                      {addr.addressType || "home"}
                    </span>
                    {addr.isDefault && (
                      <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[0.625rem] font-semibold text-amber-700">
                        Default
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    {isSelected && (
                      <CheckCircle2
                        className="h-4 w-4 mr-1"
                        style={{ color: primaryColor }}
                      />
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenEdit(addr);
                      }}
                      className="p-1 text-gray-400 hover:text-gray-700"
                      aria-label="Edit address"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(addr._id);
                      }}
                      className="p-1 text-gray-400 hover:text-red-500"
                      aria-label="Delete address"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-2 space-y-0.5 text-xs text-gray-600">
                  <p className="font-semibold text-gray-900 text-sm">
                    {addr.fullName}
                  </p>
                  <p>{addr.addressLine1}</p>
                  {addr.addressLine2 && <p>{addr.addressLine2}</p>}
                  <p>
                    {addr.city}, {addr.state} — <strong>{addr.postalCode}</strong>
                  </p>
                  <p className="text-gray-500 pt-0.5">Phone: {addr.phone}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
