import React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

export const MultiSelect = ({
  options = [],
  selected = [],
  onChange,
  placeholder,
}) => {
  // Validate inputs
  const safeOptions = Array.isArray(options) ? options : [];
  const safeSelected = Array.isArray(selected) ? selected : [];

  const handleChange = (value) => {
    const newSelected = safeSelected.includes(value)
      ? safeSelected.filter((item) => item !== value)
      : [...safeSelected, value];
    onChange(newSelected);
  };

  return (
    <div className="space-y-2">
      {safeOptions.length === 0 ? (
        <p className="text-sm text-muted-foreground">{placeholder}</p>
      ) : (
        safeOptions.map((option) => (
          <div key={option.value} className="flex items-center space-x-2">
            <Checkbox
              id={option.value}
              checked={safeSelected.includes(option.value)}
              onCheckedChange={() => handleChange(option.value)}
            />
            <Label htmlFor={option.value}>{option.label}</Label>
          </div>
        ))
      )}
    </div>
  );
};
