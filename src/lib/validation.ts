// Browser-side checks for the contact form (field names match SnapItForms: name, email, message).

export type Enquiry = {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  service: string;
  budget?: string;
  message: string;
};

export const requiredFields = ["name", "email", "service", "message"] as const;
export type RequiredField = (typeof requiredFields)[number];

const rules: Record<RequiredField, (v: string) => true | string> = {
  name: (v) => v.trim().length >= 2 || "Please enter your full name.",
  email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || "Please enter a valid email address.",
  service: (v) => v !== "" || "Please choose the service you need.",
  message: (v) => v.trim().length >= 20 || "Please describe your project in at least 20 characters.",
};

export function checkField(field: RequiredField, value: unknown): string | null {
  const res = rules[field](typeof value === "string" ? value : "");
  return res === true ? null : res;
}

export function validateEnquiry(data: Record<string, unknown>) {
  const errors: Partial<Record<RequiredField, string>> = {};
  for (const f of requiredFields) {
    const e = checkField(f, data[f]);
    if (e) errors[f] = e;
  }
  return errors;
}
