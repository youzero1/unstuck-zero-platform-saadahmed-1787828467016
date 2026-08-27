import { SuggestInput } from "@/components/ui/suggest-input";
import { useGeoSuggestions } from "@/hooks/useGeo";

interface GeoSuggestInputProps {
  kind: "region" | "city";
  country: string;
  region?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

/**
 * Location input backed by the full world list in the database. Suggestions are
 * fetched as the person types, and any value can still be typed by hand.
 */
export function GeoSuggestInput({
  kind,
  country,
  region = "",
  value,
  onChange,
  placeholder,
  disabled,
  className,
}: GeoSuggestInputProps) {
  const options = useGeoSuggestions(kind, country, region, value);

  return (
    <SuggestInput
      value={value}
      onChange={onChange}
      options={options}
      {...(placeholder !== undefined ? { placeholder } : {})}
      {...(disabled !== undefined ? { disabled } : {})}
      {...(className !== undefined ? { className } : {})}
    />
  );
}

export default GeoSuggestInput;
