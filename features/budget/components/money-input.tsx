import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group";

type Props = { id: string; placeholder: string; display: string; suffix: string; onType: (raw: string) => void; invalid: boolean };

export function MoneyInput({ id, placeholder, display, suffix, onType, invalid }: Props) {
  return (
    <InputGroup>
      <InputGroupInput
        id={id}
        inputMode="numeric"
        autoComplete="off"
        enterKeyHint="done"
        placeholder={placeholder}
        value={display}
        onChange={(e) => onType(e.target.value)}
        aria-invalid={invalid ? true : undefined}
        className="tnum text-right"
      />
      <InputGroupAddon align="inline-end">
        <InputGroupText>{suffix}</InputGroupText>
      </InputGroupAddon>
    </InputGroup>
  );
}
