"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { SubmitButton } from "@/components/submit-button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Field, FieldGroup } from "@/components/ui/field";
import { Item, ItemContent, ItemMedia, ItemTitle } from "@/components/ui/item";
import { useFormAction } from "@/hooks/use-form-action";
import { addCategoryAction } from "../actions";
import { DEFAULT_ICON, type IconKey } from "../icons";
import { CategoryFields } from "./category-fields";

export function AddCategory() {
  const [open, setOpen] = useState(false);
  const [icon, setIcon] = useState<IconKey>(DEFAULT_ICON);
  const [formKey, setFormKey] = useState(0);
  const { error, pending, onSubmit } = useFormAction(addCategoryAction, {
    onSaved: () => {
      setOpen(false);
      setIcon(DEFAULT_ICON);
      setFormKey((k) => k + 1);
      toast.success("Category added");
    },
  });

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <Item asChild size="sm" className="min-h-14 px-0">
        <CollapsibleTrigger>
          <ItemMedia variant="tile" className="border border-dashed border-input bg-transparent">
            <Plus />
          </ItemMedia>
          <ItemContent>
            <ItemTitle className="text-base">Add category</ItemTitle>
          </ItemContent>
        </CollapsibleTrigger>
      </Item>
      <CollapsibleContent>
        <form key={formKey} onSubmit={onSubmit} className="px-1 pb-5 pt-3">
          <FieldGroup>
            <CategoryFields idPrefix="new" name="" icon={icon} budget={null} onIconChange={setIcon} error={error} />
            <Field orientation="horizontal" className="justify-end">
              <SubmitButton pending={pending}>Add category</SubmitButton>
            </Field>
          </FieldGroup>
        </form>
      </CollapsibleContent>
    </Collapsible>
  );
}
