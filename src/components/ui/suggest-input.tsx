import { useId } from "react";
import { Input } from "@/components/ui/input";

interface SuggestInputProps {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  disabled?: boolean;
  maxLength?: number;
  className?: string;
}

/**
 * Free text input with suggestions. Our city and region lists cannot cover the
 * whole world, so people can always type any place that is not in the list.
 */
export function SuggestInput({
  value,
  onChange,
  options,
  placeholder,
  disabled,
  maxLength = 80,
  className,
}: SuggestInputProps) {
  const listId = useId();
  return (
    <>
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        maxLength={maxLength}
        className={className}
        list={options.length > 0 ? listId : undefined}
        autoComplete="off"
      />
      {options.length > 0 && (
        <datalist id={listId}>
          {options.map((o) => (
            <option key={o} value={o} />
          ))}
        </datalist>
      )}
    </>
  );
}

export default SuggestInput;
