// src/components/form/FormMultiSelect.tsx
import { Controller } from "react-hook-form";
import { Badge } from "@/components/ui/badge";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Check, ChevronsUpDown, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import PropTypes from "prop-types";

FormMultiSelect.propTypes = {
  label: PropTypes.string.isRequired,
  name: PropTypes.string.isRequired,
  control: PropTypes.object.isRequired,
  options: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    }),
  ).isRequired,
  description: PropTypes.string,
  creatable: PropTypes.bool,
};

const FormMultiSelect = ({
  name,
  label,
  control,
  options,
  description,
  creatable = false,
}) => {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {description && (
        <p className="text-sm text-muted-foreground">{description}</p>
      )}
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                role="combobox"
                className="w-full justify-between"
              >
                <div className="flex flex-wrap gap-1">
                  {field.value?.length > 0 ? (
                    field.value.map((value) => {
                      const option = options.find((opt) => opt.value === value);
                      return (
                        <Badge key={value} variant="secondary" className="mr-1">
                          {option?.label || value}
                          <X
                            className="ml-1 h-3 w-3 cursor-pointer"
                            onClick={(e) => {
                              e.stopPropagation();
                              field.onChange(
                                field.value.filter((v) => v !== value),
                              );
                            }}
                          />
                        </Badge>
                      );
                    })
                  ) : (
                    <span>Seçiniz</span>
                  )}
                </div>
                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-full p-0">
              <Command>
                <CommandInput placeholder="Ara..." />
                <CommandEmpty>
                  {creatable ? (
                    <CommandItem
                      onSelect={() => {
                        const input = document.querySelector("[cmdk-input]");
                        const newValue = input?.value;
                        if (newValue && !field.value?.includes(newValue)) {
                          field.onChange([...(field.value || []), newValue]);
                          if (input) input.value = "";
                        }
                      }}
                    >
                      <Check className="mr-2 h-4 w-4" />
                      Oluştur
                    </CommandItem>
                  ) : (
                    "Sonuç bulunamadı"
                  )}
                </CommandEmpty>
                <CommandGroup>
                  {options.map((option) => (
                    <CommandItem
                      key={option.value}
                      value={option.value}
                      onSelect={() => {
                        const currentValue = field.value || [];
                        if (currentValue.includes(option.value)) {
                          field.onChange(
                            currentValue.filter((v) => v !== option.value),
                          );
                        } else {
                          field.onChange([...currentValue, option.value]);
                        }
                      }}
                    >
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          field.value?.includes(option.value)
                            ? "opacity-100"
                            : "opacity-0",
                        )}
                      />
                      {option.label}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </Command>
            </PopoverContent>
          </Popover>
        )}
      />
    </div>
  );
};

export default FormMultiSelect;
