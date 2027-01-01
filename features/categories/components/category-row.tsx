"use client";

import { useState, useTransition } from "react";
import { ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { ConfirmButton } from "@/components/confirm-button";
import { SubmitButton } from "@/components/submit-button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldGroup } from "@/components/ui/field";
import { Item, ItemActions, ItemContent, ItemMedia, ItemTitle } from "@/components/ui/item";
import { useFormAction } from "@/hooks/use-form-action";
import { formatVnd } from "@/lib/money";
import { settled } from "@/lib/settled";
import { archiveCategoryAction, setDefaultCategoryAction, updateCategoryAction } from "../actions";
import type { IconKey } from "../icons";
import type { Category } from "../types";
import { CategoryFields } from "./category-fields";
import { CategoryIcon } from "./category-icon";

export function CategoryRow({ category, isDefault }: { category: Category; isDefault: boolean }) {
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
  const [settingDefault, startDefault] = useTransition();
  const [defaultError, setDefaultError] = useState<string | null>(null);

  const toggleDefault = () =>
    startDefault(async () => {
      const res = await settled(setDefaultCategoryAction(isDefault ? null : category.id));
      setDefaultError(res.error);
      if (!res.error) toast.success(isDefault ? "Default category turned off" : `${category.name} is now the default`);
    });

  const remove = () =>
    startRemove(async () => {
      const res = await settled(archiveCategoryAction(category.id));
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
            {category.monthlyBudget !== null && (
              <span className="tnum truncate text-left text-sm text-muted-foreground">{formatVnd(category.monthlyBudget)} a month</span>
            )}
          </ItemContent>
          <ItemActions>
            {isDefault && <span className="text-sm text-muted-foreground">Default</span>}
            <ChevronRight
              aria-hidden
              className="size-5 text-subtle-foreground transition-transform duration-320 ease-(--ease-fold) in-data-[state=open]:rotate-90"
            />
          </ItemActions>
        </CollapsibleTrigger>
      </Item>
      <CollapsibleContent>
        <form onSubmit={onSubmit} className="px-1 pb-5 pt-3">
          <FieldGroup>
            <input type="hidden" name="id" value={category.id} />
            <CategoryFields idPrefix={category.id} name={category.name} icon={icon} budget={category.monthlyBudget} onIconChange={setIcon} error={error ?? removeError ?? defaultError} />
            <Field>
              <Button type="button" variant="outline" disabled={settingDefault} onClick={toggleDefault}>
                {isDefault ? "Stop using as default" : "Use as default"}
              </Button>
              <FieldDescription>The default is used when you edit a month as text and a line has no category.</FieldDescription>
            </Field>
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
