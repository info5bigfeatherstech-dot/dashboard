"use client";

import { Gift, User } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

const OCCASIONS = [
  { id: "birthday", label: "Birthday" },
  { id: "anniversary", label: "Anniversary" },
  { id: "festival", label: "Festival" },
  { id: "other", label: "Other Special Occasion" },
];

export default function CheckoutGiftSection({
  value,
  onChange,
  primaryColor = "#0B245B",
  radius = 8,
}) {
  const isGift = value?.type === "gift_other";
  const details = value?.giftDetails || {};

  const handleTypeChange = (type) => {
    onChange?.({
      type,
      giftDetails: type === "gift_other" ? { ...details } : {},
    });
  };

  const handleDetailChange = (field, val) => {
    onChange?.({
      type: "gift_other",
      giftDetails: {
        ...details,
        [field]: val,
      },
    });
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => handleTypeChange("personal")}
          className={cn(
            "flex items-center gap-3 border p-3.5 text-left transition-all cursor-pointer",
            !isGift
              ? "bg-blue-50/40 shadow-xs"
              : "border-gray-200 hover:border-gray-300"
          )}
          style={{
            borderColor: !isGift ? primaryColor : undefined,
            borderRadius: `${radius / 16}rem`,
          }}
        >
          <User className="h-4 w-4 shrink-0 text-gray-700" />
          <div>
            <p className="text-xs font-semibold text-gray-900">
              Ordering for Myself
            </p>
            <p className="text-[0.6875rem] text-gray-500">Standard delivery</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => handleTypeChange("gift_other")}
          className={cn(
            "flex items-center gap-3 border p-3.5 text-left transition-all cursor-pointer",
            isGift
              ? "bg-orange-50/40 shadow-xs"
              : "border-gray-200 hover:border-gray-300"
          )}
          style={{
            borderColor: isGift ? "#FF6B00" : undefined,
            borderRadius: `${radius / 16}rem`,
          }}
        >
          <Gift className="h-4 w-4 shrink-0 text-[#FF6B00]" />
          <div>
            <p className="text-xs font-semibold text-gray-900">
              Send as a Gift
            </p>
            <p className="text-[0.6875rem] text-gray-500">
              Add recipient & personal note
            </p>
          </div>
        </button>
      </div>

      {isGift && (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 gap-3 border border-gray-200 bg-gray-50/60 p-4"
          style={{ borderRadius: `${radius / 16}rem` }}
        >
          <div className="space-y-1">
            <Label className="text-xs">Recipient Name</Label>
            <Input
              maxLength={80}
              value={details.recipientName || ""}
              onChange={(e) =>
                handleDetailChange("recipientName", e.target.value)
              }
              placeholder="Who is receiving this?"
              className="bg-white h-9"
            />
          </div>

          <div className="space-y-1">
            <Label className="text-xs">From (Sender Name)</Label>
            <Input
              maxLength={80}
              value={details.senderName || ""}
              onChange={(e) => handleDetailChange("senderName", e.target.value)}
              placeholder="Your name"
              className="bg-white h-9"
            />
          </div>

          <div className="space-y-1 sm:col-span-2">
            <Label className="text-xs">Occasion</Label>
            <Select
              value={details.occasion || ""}
              onValueChange={(val) => handleDetailChange("occasion", val)}
            >
              <SelectTrigger className="w-full h-9 bg-white">
                <SelectValue placeholder="Select occasion (optional)" />
              </SelectTrigger>
              <SelectContent>
                {OCCASIONS.map((occ) => (
                  <SelectItem key={occ.id} value={occ.id}>
                    {occ.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1 sm:col-span-2">
            <Label className="text-xs">Gift Message</Label>
            <Textarea
              rows={2}
              maxLength={1000}
              value={details.message || ""}
              onChange={(e) => handleDetailChange("message", e.target.value)}
              placeholder="Write a personal note to include with the order..."
              className="bg-white text-sm"
            />
          </div>
        </div>
      )}
    </div>
  );
}
