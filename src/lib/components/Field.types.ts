/** The attributes Field hands its input, to spread on TextInput, Textarea, Select or Checkbox. */
export type FieldControl = {
  id: string;
  /** Field's label's id. Checkbox adds its own text's id, so its name keeps both. */
  "aria-labelledby": string;
  "aria-describedby": string | undefined;
  "aria-invalid": true | undefined;
};
