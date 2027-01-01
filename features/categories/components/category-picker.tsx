"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { FieldLegend, FieldSet } from "@/components/ui/field";
import { Toggle } from "@/components/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { Category } from "../types";
import { CategoryCreator } from "./category-creator";
import { CategoryIcon } from "./category-icon";

/** Category tiles plus a "New" tile that opens the inline creator. Submits as `name`. */
export function CategoryPicker({
  categories,
  value,
  onChange,
  name,
}: {
  categories: Category[];
  value: string | null;
  onChange: (id: string) => void;
  name: string;
}) {
  // Categories created here show before the server re-render brings them in.
  const [created, setCreated] = useState<Category[]>([]);
  const choices = [...categories, ...created.filter((c) => !categories.some((k) => k.id === c.id))];
  const [creating, setCreating] = useState(choices.length === 0);

  return (
    <FieldSet>
      <FieldLegend variant="label">Category</FieldLegend>
      <div className="grid grid-cols-3 gap-2">
        <ToggleGroup
          type="single"
          variant="tile"
          size="tile"
          value={value ?? ""}
          onValueChange={(v) => v && onChange(v)}
          aria-label="Category"
          className="contents"
        >
          {choices.map((c) => (
            <ToggleGroupItem key={c.id} value={c.id} aria-label={c.name}>
              <CategoryIcon icon={c.icon} />
              <span className="line-clamp-2 w-full break-words whitespace-normal">{c.name}</span>
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        {!creating && (
          <Toggle
            variant="tile"
            size="tile"
            pressed={false}
            onPressedChange={() => setCreating(true)}
            className="border-dashed"
          >
            <Plus aria-hidden />
            New
          </Toggle>
        )}
      </div>
      {creating && (
        <CategoryCreator
          onCreated={(c) => {
            setCreated((list) => [...list, c]);
            onChange(c.id);
            setCreating(false);
          }}
          onCancel={choices.length > 0 ? () => setCreating(false) : undefined}
        />
      )}
      <input type="hidden" name={name} value={value ?? ""} />
    </FieldSet>
  );
}
