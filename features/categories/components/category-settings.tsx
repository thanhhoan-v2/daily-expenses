"use client";

import { useActionState, useState, useTransition, type FormEvent } from "react";
import { ChevronRight, Plus } from "lucide-react";
import { toast } from "sonner";
import { ConfirmButton } from "@/components/confirm-button";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Item, ItemActions, ItemContent, ItemMedia, ItemTitle } from "@/components/ui/item";
import { Spinner } from "@/components/ui/spinner";
import {
  addCategoryAction,
  archiveCategoryAction,
  updateCategoryAction,
  type CategoryFormState,
} from "../actions";
import { DEFAULT_ICON, type IconKey } from "../icons";
import type { Category } from "../types";
import { CategoryIcon } from "./category-icon";
import { IconPicker } from "./icon-picker";

// Submit through a transition (not the action prop) so fields keep their values on error.
function useFormAction(action: (prev: CategoryFormState, fd: FormData) => Promise<CategoryFormState>, onSaved: () => void) {
  const [state, run, pending] = useActionState(async (prev: CategoryFormState, fd: FormData) => {
    const next = await action(prev, fd);
    if (!next.error) onSaved();
    return next;
  }, { error: null });
  const [, startTransition] = useTransition();
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => run(fd));
  };
  return { state, pending, onSubmit };
}

function CategoryFields({
  idPrefix,
  name,
  icon,
  onIconChange,
  error,
}: {
  idPrefix: string;
  name: string;
  icon: IconKey;
  onIconChange: (i: IconKey) => void;
  error: string | null;
}) {
  return (
    <>
      <Field data-invalid={error ? true : undefined}>
        <FieldLabel htmlFor={`${idPrefix}-name`}>Name</FieldLabel>
        <Input
          id={`${idPrefix}-name`}
          name="name"
          defaultValue={name}
          required
          maxLength={40}
          autoComplete="off"
          enterKeyHint="done"
          aria-invalid={error ? true : undefined}
        />
        {error && <FieldError>{error}</FieldError>}
      </Field>
      <IconPicker name="icon" value={icon} onChange={onIconChange} />
    </>
  );
}

export function CategoryRow({ category }: { category: Category }) {
  const [open, setOpen] = useState(false);
  const [icon, setIcon] = useState<IconKey>(category.icon);
  const { state, pending, onSubmit } = useFormAction(updateCategoryAction, () => {
    setOpen(false);
    toast.success("Category saved");
  });
  const [removing, startRemove] = useTransition();
  const [removeError, setRemoveError] = useState<string | null>(null);

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <Item asChild size="sm" className="rounded-none">
        <CollapsibleTrigger>
          <ItemMedia variant="tile">
            <CategoryIcon icon={category.icon} />
          </ItemMedia>
          <ItemContent>
            <ItemTitle className="text-base">{category.name}</ItemTitle>
          </ItemContent>
          <ItemActions>
            <ChevronRight aria-hidden className="text-subtle-foreground transition-transform duration-150 in-data-[state=open]:rotate-90" />
          </ItemActions>
        </CollapsibleTrigger>
      </Item>
      <CollapsibleContent>
        <form onSubmit={onSubmit} className="border-t bg-background p-4">
          <FieldGroup>
            <input type="hidden" name="id" value={category.id} />
            <CategoryFields idPrefix={category.id} name={category.name} icon={icon} onIconChange={setIcon} error={state.error ?? removeError} />
            <Field orientation="horizontal" className="justify-between">
              <ConfirmButton
                label="Remove"
                confirmLabel="Tap again to remove"
                disabled={removing}
                onConfirm={() =>
                  startRemove(async () => {
                    const res = await archiveCategoryAction(category.id);
                    setRemoveError(res.error);
                    if (!res.error) toast.success(`Removed ${category.name}`);
                  })
                }
              />
              <Button type="submit" disabled={pending}>
                {pending && <Spinner data-icon="inline-start" />}
                Save category
              </Button>
            </Field>
          </FieldGroup>
        </form>
      </CollapsibleContent>
    </Collapsible>
  );
}

export function AddCategory() {
  const [open, setOpen] = useState(false);
  const [icon, setIcon] = useState<IconKey>(DEFAULT_ICON);
  const [formKey, setFormKey] = useState(0);
  const { state, pending, onSubmit } = useFormAction(addCategoryAction, () => {
    setOpen(false);
    setIcon(DEFAULT_ICON);
    setFormKey((k) => k + 1);
    toast.success("Category added");
  });

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <Item asChild size="sm" className="rounded-none">
        <CollapsibleTrigger>
          <ItemMedia variant="tile" className="border border-dashed bg-transparent text-muted-foreground">
            <Plus />
          </ItemMedia>
          <ItemContent>
            <ItemTitle className="text-base">Add category</ItemTitle>
          </ItemContent>
        </CollapsibleTrigger>
      </Item>
      <CollapsibleContent>
        <form key={formKey} onSubmit={onSubmit} className="border-t bg-background p-4">
          <FieldGroup>
            <CategoryFields idPrefix="new" name="" icon={icon} onIconChange={setIcon} error={state.error} />
            <Field orientation="horizontal" className="justify-end">
              <Button type="submit" disabled={pending}>
                {pending && <Spinner data-icon="inline-start" />}
                Add category
              </Button>
            </Field>
          </FieldGroup>
        </form>
      </CollapsibleContent>
    </Collapsible>
  );
}
