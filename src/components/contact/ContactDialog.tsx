"use client";

import { useRef, useState } from "react";
import { Dialog } from "../Dialog";
import { budgetOptions, serviceOptions } from "@/lib/content";
import { HONEYPOTS, PROVIDERS } from "@/lib/forms/providers";
import { submitEnquiry } from "@/lib/forms/submit";
import { checkField, requiredFields, validateEnquiry, type RequiredField } from "@/lib/validation";

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "sent" } | { kind: "error"; message: string };

export function ContactDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Partial<Record<RequiredField, string>>>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const err = (f: RequiredField) => ({
    "aria-invalid": errors[f] ? true : false,
    "aria-describedby": `e-${f}`,
  });

  // Validate a field when the user leaves it (only once they've typed something).
  function onBlur(e: React.FocusEvent<HTMLFormElement>) {
    const el = e.target as unknown as HTMLInputElement; // blur bubbles up from the field
    if ((requiredFields as readonly string[]).includes(el.name) && el.value) {
      setErrors((x) => ({ ...x, [el.name]: checkField(el.name as RequiredField, el.value) ?? undefined }));
    }
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const data = Object.fromEntries(fd);
    const found = validateEnquiry(data);
    setErrors(found);
    const firstBad = requiredFields.find((f) => found[f]);
    if (firstBad) {
      (form.elements.namedItem(firstBad) as HTMLElement | null)?.focus();
      return;
    }

    setStatus({ kind: "sending" });
    try {
      // SnapItForms until its monthly limit, then Web3Forms (see lib/forms/submit.ts).
      fd.set("subject", `New enquiry — ${data.service} — ${data.name}`);
      await submitEnquiry(fd);
      setStatus({ kind: "sent" });
    } catch (error) {
      console.error("[Amunat Webs] enquiry failed", error);
      setStatus({
        kind: "error",
        message: "Something went wrong and your enquiry was not sent. Please try again, or email us directly.",
      });
    }
  }

  const sending = status.kind === "sending";

  return (
    <Dialog open={open} onClose={onClose} labelledBy="dlg-title">
      <p className="label">Start your project</p>
      <h2 className="dlg-title" id="dlg-title">
        Tell us about your idea.
      </h2>

      {status.kind === "sent" ? (
        <div className="status-box ok" role="status">
          <strong>Thanks — your enquiry has been sent.</strong>
          <p>We&apos;ll get back to you within one working day.</p>
        </div>
      ) : (
        <form
          ref={formRef}
          className="form"
          action={PROVIDERS[0].endpoint}
          method="POST"
          noValidate
          onSubmit={onSubmit}
          onBlur={onBlur}
        >
          <input type="hidden" name="access_key" value={PROVIDERS[0].accessKey} />
          <div className="field">
            <label htmlFor="f-name">
              Full name <em>*</em>
            </label>
            <input id="f-name" name="name" autoComplete="name" required {...err("name")} />
            <span className="err" id="e-name">{errors.name}</span>
          </div>
          <div className="field">
            <label htmlFor="f-email">
              Email address <em>*</em>
            </label>
            <input id="f-email" name="email" type="email" autoComplete="email" required {...err("email")} />
            <span className="err" id="e-email">{errors.email}</span>
          </div>
          <div className="field">
            <label htmlFor="f-phone">
              Phone <em>(optional)</em>
            </label>
            <input id="f-phone" name="phone" type="tel" autoComplete="tel" />
          </div>
          <div className="field">
            <label htmlFor="f-company">
              Company <em>(optional)</em>
            </label>
            <input id="f-company" name="company" autoComplete="organization" />
          </div>
          <div className="field">
            <label htmlFor="f-service">
              Service required <em>*</em>
            </label>
            <select id="f-service" name="service" required defaultValue="" {...err("service")}>
              <option value="">Choose a service</option>
              {serviceOptions.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <span className="err" id="e-service">{errors.service}</span>
          </div>
          <div className="field">
            <label htmlFor="f-budget">
              Project budget <em>(optional)</em>
            </label>
            <select id="f-budget" name="budget" defaultValue="">
              <option value="">Prefer not to say</option>
              {budgetOptions.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </div>
          <div className="field full">
            <label htmlFor="f-desc">
              Project description <em>*</em>
            </label>
            <textarea
              id="f-desc"
              name="message"
              rows={4}
              required
              placeholder="What are you building, and who is it for?"
              {...err("message")}
            />
            <span className="err" id="e-message">{errors.message}</span>
          </div>

          {/* Honeypots (one per provider): hidden from people; if a bot fills one in, the provider discards it.
              Without JS the form still posts natively to the first provider. */}
          {HONEYPOTS.map((n) => (
            <input key={n} type="text" name={n} tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
          ))}

          {status.kind === "error" && (
            <div className="status-box bad" role="alert">
              {status.message}
            </div>
          )}

          <div className="form-foot">
            <small>Tell us as much or as little as you like.</small>
            <button className="btn btn--solid" type="submit" disabled={sending}>
              <span className="spin" aria-hidden="true" />
              <span className="btn-label">{sending ? "Sending…" : "Send enquiry"}</span>{" "}
              <span className="arr diag">↗</span>
            </button>
          </div>
        </form>
      )}
    </Dialog>
  );
}
