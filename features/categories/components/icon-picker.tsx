"use client";

import { FieldLegend, FieldSet } from "@/components/ui/field";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { ICON_KEYS, type IconKey } from "../icons";
import { CategoryIcon } from "./category-icon";

/** Single-choice icon grid. Pass name to submit it with a surrounding <form>. */
export function IconPicker({
  value,
  onChange,
  name,
}: {
  value: IconKey;
  onChange: (icon: IconKey) => void;
  name?: string;
}) {
  return (
    <FieldSet>
      <FieldLegend variant="label">Icon</FieldLegend>
      <ToggleGroup
        type="single"
        variant="tile"
        size="icon-tile"
        value={value}
        // Radix lets a single toggle group deselect; keep one icon picked.
        onValueChange={(v) => v && onChange(v as IconKey)}
        className="grid w-full grid-cols-5"
      >
        {ICON_KEYS.map((key) => (
          <ToggleGroupItem key={key} value={key} aria-label={key.replace(/-/g, " ")}>
            <CategoryIcon icon={key} />
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      {name && <input type="hidden" name={name} value={value} />}
    </FieldSet>
  );
}
