// src/components/form/FormInput.tsx
import { Controller } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import PropTypes from "prop-types";

FormInput.propTypes = {
  name: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  control: PropTypes.object.isRequired,
  rules: PropTypes.object,
  description: PropTypes.string,
  type: PropTypes.string,
};

const FormInput = ({
  name,
  label,
  control,
  rules,
  description,
  type = "text",
}) => {
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>{label}</Label>
      {description && (
        <p className="text-sm text-muted-foreground">{description}</p>
      )}
      <Controller
        name={name}
        control={control}
        rules={rules}
        render={({ field, fieldState }) => (
          <>
            <Input id={name} type={type} {...field} />
            {fieldState.error && (
              <p className="text-sm font-medium text-destructive">
                {fieldState.error.message}
              </p>
            )}
          </>
        )}
      />
    </div>
  );
};

export default FormInput;
