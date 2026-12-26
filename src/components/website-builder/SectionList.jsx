"use client";

import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Eye, EyeOff, Trash2, Plus, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DEFAULT_SECTION_TEMPLATES } from "@/mock/website";
import { useWebsiteBuilderStore } from "@/store/useWebsiteBuilderStore";
import { cn } from "@/lib/utils";

function SortableSectionItem({
  section,
  isSelected,
  onSelect,
  onToggleVisibility,
  onRemove,
}) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: section.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const label =
    DEFAULT_SECTION_TEMPLATES[section.type]?.label || section.type;

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={() => onSelect(section.id)}
      className={cn(
        "flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-sm cursor-pointer transition-colors",
        isSelected
          ? "border-primary bg-primary-soft/60 text-foreground"
          : "border-border bg-background hover:bg-muted/50"
      )}
    >
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          {...attributes}
          {...listeners}
          onClick={(e) => e.stopPropagation()}
          className="cursor-grab text-muted-foreground hover:text-foreground touch-none"
          aria-label="Drag to reorder"
        >
          <GripVertical className="h-4 w-4" />
        </button>
        <span
          className={cn(
            "truncate font-medium",
            !section.visible && "line-through text-muted-foreground"
          )}
        >
          {label}
        </span>
      </div>

      <div className="flex items-center gap-0.5 shrink-0">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleVisibility(section.id);
          }}
          className="p-1 text-muted-foreground hover:text-foreground rounded"
          aria-label={section.visible ? "Hide section" : "Show section"}
        >
          {section.visible ? (
            <Eye className="h-3.5 w-3.5" />
          ) : (
            <EyeOff className="h-3.5 w-3.5" />
          )}
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove(section.id);
          }}
          className="p-1 text-muted-foreground hover:text-danger rounded"
          aria-label="Remove section"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

export default function SectionList({ sections = [] }) {
  const selectedSectionId = useWebsiteBuilderStore((s) => s.selectedSectionId);
  const selectSection = useWebsiteBuilderStore((s) => s.selectSection);
  const toggleSectionVisibility = useWebsiteBuilderStore(
    (s) => s.toggleSectionVisibility
  );
  const removeSection = useWebsiteBuilderStore((s) => s.removeSection);
  const reorderSections = useWebsiteBuilderStore((s) => s.reorderSections);
  const addSection = useWebsiteBuilderStore((s) => s.addSection);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      reorderSections(active.id, over.id);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Page Sections
        </h3>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button type="button" variant="outline" size="sm" className="h-8 gap-1" />
            }
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {Object.entries(DEFAULT_SECTION_TEMPLATES).map(([type, tpl]) => (
              <DropdownMenuItem
                key={type}
                onClick={() => addSection(type)}
                className="cursor-pointer text-sm"
              >
                {tpl.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <button
        type="button"
        onClick={() => selectSection("header-logo")}
        className={cn(
          "flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-sm cursor-pointer transition-colors",
          selectedSectionId === "header-logo"
            ? "border-primary bg-primary-soft/60 text-foreground"
            : "border-border bg-background hover:bg-muted/50"
        )}
      >
        <div className="flex items-center gap-2 min-w-0">
          <Store className="h-4 w-4 text-primary shrink-0" />
          <span className="truncate font-medium">Header &amp; Logo</span>
        </div>
        <span className="text-[0.625rem] font-medium uppercase tracking-wide text-muted-foreground">
          Brand
        </span>
      </button>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={sections.map((s) => s.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-2">
            {sections.map((section) => (
              <SortableSectionItem
                key={section.id}
                section={section}
                isSelected={section.id === selectedSectionId}
                onSelect={selectSection}
                onToggleVisibility={toggleSectionVisibility}
                onRemove={removeSection}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}
