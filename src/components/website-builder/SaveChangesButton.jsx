"use client";

import { Save } from "lucide-react";
import { toast } from "@/lib/toast";
import { Button } from "@/components/ui/button";
import { useSaveWebsiteConfig } from "@/hooks/useWebsite";
import { useWebsiteBuilderStore } from "@/store/useWebsiteBuilderStore";

export default function SaveChangesButton() {
  const config = useWebsiteBuilderStore((s) => s.config);
  const saveConfig = useSaveWebsiteConfig();

  const handleSave = () => {
    saveConfig.mutate(config, {
      onSuccess: () => {
        toast.success("Changes saved and applied to storefront!");
      },
      onError: (err) => {
        toast.error(err?.message || "Failed to save changes.");
      },
    });
  };

  return (
    <div className="pt-3 border-t border-border">
      <Button
        type="button"
        size="sm"
        className="w-full h-9 gap-1.5"
        disabled={saveConfig.isPending}
        onClick={handleSave}
      >
        <Save className="h-3.5 w-3.5" />
        {saveConfig.isPending ? "Saving..." : "Save Changes"}
      </Button>
    </div>
  );
}
