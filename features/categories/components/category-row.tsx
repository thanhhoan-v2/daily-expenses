"use client";

import { useState, useTransition } from "react";
import { ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { ConfirmButton } from "@/components/confirm-button";
import { SubmitButton } from "@/components/submit-button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Field, FieldGroup } from "@/components/ui/field";
import { Item, ItemActions, ItemContent, ItemMedia, ItemTitle } from "@/components/ui/item";
import { useFormAction } from "@/hooks/use-form-action";
import { archiveCategoryAction, updateCategoryAction } from "../actions";
import type { IconKey } from "../icons";
import type { Category } from "../types";
import { CategoryFields } from "./category-fields";
import { CategoryIcon } from "./category-icon";

export function CategoryRow({ category }: { category: Category }) {
  const [open, setOpen] = useState(false);
  const [icon, setIcon] = useState<IconKey>(category.icon);
  const { error, pending, onSubmit } = useFormAction(updateCategoryAction, {
    onSaved: () => {
      setOpen(false);
      toast.success("Category saved");
    },
  });
  const [removing, startRemove] = useTransition();
  const [removeError, setRemoveError] = useState<string | null>(null);

  const remove = () =>
    startRemove(async () => {
      const res = await archiveCategoryAction(category.id);
      setRemoveError(res.error);
      if (!res.error) toast.success(`Removed ${category.name}`);
    });

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <Item asChild size="sm" className="min-h-14 px-0">
        <CollapsibleTrigger>
          <ItemMedia variant="tile">
            <CategoryIcon icon={category.icon} />
          </ItemMedia>
          <ItemContent className="min-w-0">
            <ItemTitle className="block w-full truncate text-left text-base">{category.name}</ItemTitle>
          </ItemContent>
          <ItemActions>
            <ChevronRight
              aria-hidden
              className="size-5 text-subtle-foreground transition-transform duration-200 ease-out in-data-[state=open]:rotate-90"
            />
          </ItemActions>
        </CollapsibleTrigger>
      </Item>
      <CollapsibleContent>
        <form onSubmit={onSubmit} className="px-1 pb-5 pt-3">
          <FieldGroup>
            <input type="hidden" name="id" value={category.id} />
            <CategoryFields idPrefix={category.id} name={category.name} icon={icon} onIconChange={setIcon} error={error ?? removeError} />
            <Field orientation="horizontal" className="justify-between">
              <ConfirmButton label="Remove" confirmLabel="Tap again" disabled={removing} onConfirm={remove} />
              <SubmitButton pending={pending}>Save category</SubmitButton>
            </Field>
          </FieldGroup>
        </form>
      </CollapsibleContent>
    </Collapsible>
  );
}
