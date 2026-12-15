"use client";

import { useState } from "react";
import { HelpCircle, Lock, Search, User, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import PageShell from "@/components/layout/PageShell";
import PageHeader from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useCreateCollection } from "@/hooks/useCollections";

const SHOWCASE_COLUMNS = [
  {
    title: "WOMEN",
    image:
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=480&h=280&fit=crop",
    links: [
      "Indian Wear",
      "Western Wear",
      "Footwear",
      "Jewellery",
      "Accessories",
    ],
  },
  {
    title: "MEN",
    image:
      "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=480&h=280&fit=crop",
    links: [
      "Topwear",
      "India & Festive",
      "Bottomwear",
      "Accessories",
      "Sports Wear",
    ],
  },
  {
    title: "KIDS",
    image:
      "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=480&h=280&fit=crop",
    links: [
      "Boys Clothing",
      "Girls Clothing",
      "Footwears",
      "Toys",
      "Sports Wear",
    ],
  },
];

export default function CollectionsPage() {
  const createCollection = useCreateCollection();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({ name: "", description: "" });

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Collection name is required.");
      return;
    }
    createCollection.mutate(form, {
      onSuccess: () => {
        toast.success(`Collection "${form.name}" created.`);
        setDialogOpen(false);
        setForm({ name: "", description: "" });
      },
    });
  };

  return (
    <PageShell>
      <PageHeader
        title="Collections"
        actions={[
          {
            label: "Help",
            icon: HelpCircle,
            onClick: () =>
              toast.info("Group products into collections to organize your storefront."),
          },
        ]}
      />

      {/* Hero Callout + GET STARTED */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6">
        <p className="text-base font-medium text-foreground">
          List your products and categories under Collections
        </p>
        <Button
          type="button"
          onClick={() => setDialogOpen(true)}
          className="h-10 rounded-full px-5 gap-2 text-xs font-semibold uppercase tracking-wide self-start sm:self-auto"
        >
          <Lock className="h-3.5 w-3.5" />
          GET STARTED
        </Button>
      </div>

      {/* Storefront Mega-Menu Showcase Card */}
      <div className="mx-auto max-w-4xl rounded-xl border border-border bg-card shadow-[0_1px_3px_rgba(16,24,40,0.05)] overflow-hidden">
        <div className="px-6 pt-5 pb-3">
          <div className="relative flex items-center justify-center">
            <span className="font-serif text-lg font-bold tracking-tight text-foreground">
              Chapter &amp; Ink
            </span>
            <div className="absolute right-0 flex items-center gap-3 text-muted-foreground">
              <User className="h-4 w-4" />
              <ShoppingBag className="h-4 w-4" />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-6 border-b border-border text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            <span className="pb-2.5">HOME</span>
            <span className="pb-2.5 text-primary border-b-2 border-primary font-semibold">
              SHOP
            </span>
            <span className="pb-2.5">ABOUT US</span>
            <span className="pb-2.5">SOCIAL MEDIA</span>
            <span className="pb-2.5">REFUND POLICY</span>
            <Search className="h-3.5 w-3.5 mb-2.5 text-foreground" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 px-6 py-6 sm:grid-cols-3 sm:px-10 sm:py-8">
          {SHOWCASE_COLUMNS.map((col) => (
            <div key={col.title} className="space-y-4">
              <div className="aspect-[16/9] w-full overflow-hidden rounded-sm bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={col.image}
                  alt={col.title}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="space-y-2.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                  {col.title}
                </h3>
                <ul className="space-y-2 text-xs text-muted-foreground">
                  {col.links.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[440px]">
          <DialogHeader>
            <DialogTitle>Create collection</DialogTitle>
            <DialogDescription>
              Group related products together for easier storefront merchandising.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="col-name">Collection name</Label>
              <Input
                id="col-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Summer Linen Edit"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="col-desc">Description</Label>
              <Textarea
                id="col-desc"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Short summary for internal reference"
                rows={3}
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={createCollection.isPending}>
                {createCollection.isPending ? "Creating..." : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}
