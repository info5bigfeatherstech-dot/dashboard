"use client";

import { useState } from "react";
import { toast } from "@/lib/toast";
import PageShell from "@/components/layout/PageShell";
import PageHeader from "@/components/layout/PageHeader";
import TemplateCard from "@/components/website-builder/TemplateCard";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  useTemplates,
  useWebsiteConfig,
  useActivateTemplate,
} from "@/hooks/useWebsite";
import { useWebsiteBuilderStore } from "@/store/useWebsiteBuilderStore";

export default function WebsiteTemplatesPage() {
  const { data: tplRes, isLoading } = useTemplates();
  const { data: cfgRes } = useWebsiteConfig();
  const activateTemplate = useActivateTemplate();
  const setTemplate = useWebsiteBuilderStore((s) => s.setTemplate);
  const storeTemplate = useWebsiteBuilderStore((s) => s.config.template);

  const [previewTpl, setPreviewTpl] = useState(null);

  const templates = tplRes?.data ?? [];
  const activeTemplateId = cfgRes?.data?.template || storeTemplate;

  const handleSelect = (templateId) => {
    setTemplate(templateId);
    activateTemplate.mutate(templateId, {
      onSuccess: () => toast.success("Storefront template updated."),
    });
  };

  return (
    <PageShell>
      <PageHeader
        title="Templates"
        subtitle="Choose a storefront theme and customize it to match your brand"
      />

      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-80 rounded-lg" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((tpl) => (
            <TemplateCard
              key={tpl.id}
              template={tpl}
              isActive={activeTemplateId === tpl.id}
              isActivating={activateTemplate.isPending}
              onSelect={handleSelect}
              onPreview={setPreviewTpl}
            />
          ))}
        </div>
      )}

      <Dialog
        open={Boolean(previewTpl)}
        onOpenChange={(open) => !open && setPreviewTpl(null)}
      >
        <DialogContent className="sm:max-w-lg">
          {previewTpl && (
            <>
              <DialogHeader>
                <DialogTitle>{previewTpl.name}</DialogTitle>
                <DialogDescription>{previewTpl.description}</DialogDescription>
              </DialogHeader>
              <div
                className="h-64 rounded-lg border border-border p-6 flex flex-col justify-between"
                style={{ backgroundColor: previewTpl.previewColor }}
              >
                <div className="rounded-md bg-white p-4 shadow-xs space-y-2">
                  <div
                    className="h-3 w-28 rounded-full"
                    style={{ backgroundColor: previewTpl.accentColor }}
                  />
                  <div className="h-2 w-4/5 rounded-full bg-gray-200" />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="h-20 rounded bg-white/90" />
                  <div className="h-20 rounded bg-white/90" />
                  <div className="h-20 rounded bg-white/90" />
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}
