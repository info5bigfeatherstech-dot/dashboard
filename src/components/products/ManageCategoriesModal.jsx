"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Eye,
  EyeOff,
  FolderTree,
  GripVertical,
  ImageIcon,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "@/lib/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  useAdminCategories,
  useCreateAdminCategory,
  useDeleteAdminCategory,
  useReorderAdminCategories,
  useToggleAdminCategoryVisibility,
  useUpdateAdminCategory,
} from "@/hooks/useCategories";

function getCatImg(cat) {
  return (
    cat?.cardImage?.url ||
    cat?.cardImage?.secure_url ||
    cat?.image?.url ||
    cat?.image?.secure_url ||
    (typeof cat?.image === "string" && cat.image !== "" ? cat.image : "")
  );
}

export default function ManageCategoriesModal({ open, onOpenChange }) {
  const { data: catRes, isLoading } = useAdminCategories();
  const createCat = useCreateAdminCategory();
  const updateCat = useUpdateAdminCategory();
  const deleteCat = useDeleteAdminCategory();
  const toggleVis = useToggleAdminCategoryVisibility();
  const reorderCats = useReorderAdminCategories();

  const serverCategories = useMemo(() => {
    const raw = catRes?.categories || catRes?.data || catRes || [];
    return Array.isArray(raw) ? raw : [];
  }, [catRes]);

  const [orderedList, setOrderedList] = useState([]);
  const [dragIdx, setDragIdx] = useState(null);
  const [dragOverIdx, setDragOverIdx] = useState(null);

  const [editingCat, setEditingCat] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const fileInputRef = useRef(null);

  useEffect(() => {
    setOrderedList(serverCategories);
  }, [serverCategories]);

  const resetForm = () => {
    setEditingCat(null);
    setName("");
    setDescription("");
    setIsActive(true);
    setImageFile(null);
    setPreviewUrl("");
  };

  const startEdit = (cat) => {
    setEditingCat(cat);
    setName(cat.name || "");
    setDescription(cat.description || "");
    setIsActive(cat.status !== "inactive");
    setImageFile(null);
    setPreviewUrl(getCatImg(cat));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Category name is required.");
      return;
    }

    const fd = new FormData();
    fd.append("name", name.trim());
    fd.append("description", description.trim());
    fd.append("status", isActive ? "active" : "inactive");
    if (imageFile) {
      fd.append("image", imageFile);
      fd.append("cardImage", imageFile);
    }

    try {
      if (editingCat?._id || editingCat?.id) {
        await updateCat.mutateAsync({
          id: editingCat._id || editingCat.id,
          formData: fd,
        });
        toast.success(`Updated "${name.trim()}"`);
      } else {
        await createCat.mutateAsync(fd);
        toast.success(`Created "${name.trim()}"`);
      }
      resetForm();
    } catch (err) {
      toast.error(err?.message || "Failed to save category.");
    }
  };

  const handleToggleVisibility = async (cat) => {
    const id = cat._id || cat.id;
    const currentlyHidden = cat.status === "inactive" || Boolean(cat.isHidden);
    try {
      await toggleVis.mutateAsync({ id, isHidden: !currentlyHidden });
      toast.success(
        currentlyHidden ? `"${cat.name}" is now visible` : `"${cat.name}" hidden`
      );
    } catch (err) {
      toast.error(err?.message || "Failed to toggle visibility.");
    }
  };

  const handleDelete = async (cat) => {
    const id = cat._id || cat.id;
    try {
      await deleteCat.mutateAsync(id);
      toast.success(`Deleted "${cat.name}"`);
      setConfirmDeleteId(null);
      if ((editingCat?._id || editingCat?.id) === id) {
        resetForm();
      }
    } catch (err) {
      toast.error(err?.message || "Failed to delete category.");
    }
  };

  const handleDrop = async (targetIdx) => {
    if (dragIdx === null || dragIdx === targetIdx) {
      setDragIdx(null);
      setDragOverIdx(null);
      return;
    }
    const next = [...orderedList];
    const [moved] = next.splice(dragIdx, 1);
    next.splice(targetIdx, 0, moved);
    setOrderedList(next);
    setDragIdx(null);
    setDragOverIdx(null);
    try {
      await reorderCats.mutateAsync(next);
      toast.success("Category order updated.");
    } catch (err) {
      toast.error(err?.message || "Failed to reorder categories.");
      setOrderedList(serverCategories);
    }
  };

  const isSaving = createCat.isPending || updateCat.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl w-[95vw] max-h-[88vh] flex flex-col p-0 overflow-hidden">
        <DialogHeader className="px-6 py-4 border-b border-border shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <FolderTree className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle>Manage Categories</DialogTitle>
              <DialogDescription>
                Add, edit, reorder, or toggle visibility for storefront categories
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-[1.1fr_1fr] flex-1 overflow-hidden">
          {/* Left: Category List */}
          <div className="border-b md:border-b-0 md:border-r border-border p-4 overflow-y-auto space-y-2 max-h-[45vh] md:max-h-full">
            <div className="flex items-center justify-between pb-1">
              <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Categories ({orderedList.length})
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 text-xs gap-1"
                onClick={resetForm}
              >
                <Plus className="h-3.5 w-3.5" />
                New Category
              </Button>
            </div>

            {isLoading ? (
              <p className="text-xs text-muted-foreground py-6 text-center">
                Loading categories...
              </p>
            ) : orderedList.length === 0 ? (
              <p className="text-xs text-muted-foreground py-6 text-center">
                No categories found. Create one on the right.
              </p>
            ) : (
              orderedList.map((cat, idx) => {
                const cid = cat._id || cat.id;
                const imgUrl = getCatImg(cat);
                const isHidden = cat.status === "inactive";
                const isEditing = (editingCat?._id || editingCat?.id) === cid;

                return (
                  <div
                    key={cid}
                    draggable
                    onDragStart={() => setDragIdx(idx)}
                    onDragEnd={() => {
                      setDragIdx(null);
                      setDragOverIdx(null);
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOverIdx(idx);
                    }}
                    onDrop={() => handleDrop(idx)}
                    className={`flex items-center gap-2 rounded-lg border p-2 text-xs transition-colors ${
                      dragOverIdx === idx
                        ? "border-primary bg-primary/5"
                        : isEditing
                        ? "border-primary bg-primary/5"
                        : "border-border hover:bg-muted/40"
                    } ${isHidden ? "opacity-60" : ""}`}
                  >
                    <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab shrink-0" />
                    {imgUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={imgUrl}
                        alt={cat.name}
                        className="h-8 w-8 rounded object-cover border border-border shrink-0"
                      />
                    ) : (
                      <div className="h-8 w-8 rounded bg-muted flex items-center justify-center shrink-0">
                        <ImageIcon className="h-4 w-4 text-muted-foreground" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="font-medium truncate">{cat.name}</p>
                      {cat.description && (
                        <p className="text-[11px] text-muted-foreground truncate">
                          {cat.description}
                        </p>
                      )}
                    </div>

                    {confirmDeleteId === cid ? (
                      <div className="flex items-center gap-1 shrink-0">
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          className="h-6 px-2 text-[11px]"
                          disabled={deleteCat.isPending}
                          onClick={() => handleDelete(cat)}
                        >
                          Confirm
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-6 px-1.5 text-[11px]"
                          onClick={() => setConfirmDeleteId(null)}
                        >
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-0.5 shrink-0">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          title={isHidden ? "Show category" : "Hide category"}
                          onClick={() => handleToggleVisibility(cat)}
                        >
                          {isHidden ? (
                            <EyeOff className="h-3.5 w-3.5 text-muted-foreground" />
                          ) : (
                            <Eye className="h-3.5 w-3.5" />
                          )}
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          title="Edit category"
                          onClick={() => startEdit(cat)}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-destructive"
                          title="Delete category"
                          onClick={() => setConfirmDeleteId(cid)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Right: Add / Edit Form */}
          <form onSubmit={handleSave} className="p-5 overflow-y-auto space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">
                {editingCat ? `Edit "${editingCat.name}"` : "Add New Category"}
              </h3>
              {editingCat && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 text-xs"
                  onClick={resetForm}
                >
                  Cancel Edit
                </Button>
              )}
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Category Name *</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Home & Kitchen"
                className="h-9 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Description</Label>
              <Textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short category description..."
                className="text-sm"
              />
            </div>

            <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
              <div>
                <p className="text-xs font-medium">Visible on Storefront</p>
                <p className="text-[11px] text-muted-foreground">
                  Active categories appear in storefront navigation
                </p>
              </div>
              <Switch checked={isActive} onCheckedChange={setIsActive} />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Category Image</Label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />
              {!previewUrl ? (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full h-24 border-2 border-dashed border-border rounded-lg flex flex-col items-center justify-center gap-1.5 text-muted-foreground hover:border-primary hover:text-primary transition-colors"
                >
                  <ImageIcon className="h-5 w-5" />
                  <span className="text-xs font-medium">Click to upload image</span>
                  <span className="text-[10px]">PNG · JPG · WEBP</span>
                </button>
              ) : (
                <div className="relative w-full h-32 rounded-lg overflow-hidden border border-border bg-muted/30">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl}
                    alt="Category preview"
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setImageFile(null);
                      setPreviewUrl("");
                    }}
                    className="absolute top-2 right-2 rounded-full bg-background/90 p-1 shadow hover:bg-destructive hover:text-white transition-colors"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute bottom-2 right-2 rounded-md bg-background/90 px-2 py-1 text-[11px] font-medium shadow flex items-center gap-1 hover:bg-background"
                  >
                    <RefreshCw className="h-3 w-3" />
                    Replace
                  </button>
                </div>
              )}
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Close
              </Button>
              <Button type="submit" disabled={isSaving} className="gap-1.5">
                {isSaving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                {editingCat ? "Save Changes" : "Add Category"}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
