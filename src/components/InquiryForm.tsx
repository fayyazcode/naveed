import { useState, type FormEvent } from "react";
import { Check } from "lucide-react";
import { servicePages } from "@/content/services";
import { sendInquiry } from "@/lib/send-inquiry";

type SubmissionStatus = "idle" | "sending" | "sent" | "error";

export function InquiryForm({ defaultService = "" }: { defaultService?: string }) {
  const [status, setStatus] = useState<SubmissionStatus>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    setStatus("sending");
    setErrorMessage("");

    try {
      const result = await sendInquiry({
        data: {
          name: String(formData.get("name") ?? ""),
          email: String(formData.get("email") ?? ""),
          service: String(formData.get("service") ?? ""),
          stage: String(formData.get("stage") ?? ""),
          message: String(formData.get("message") ?? ""),
          timing: String(formData.get("timing") ?? ""),
          website: String(formData.get("website") ?? ""),
        },
      });

      if (result.success) {
        setStatus("sent");
        form.reset();
        return;
      }

      setErrorMessage(
        result.reason === "not_configured"
          ? "Email notifications are not configured yet. Please email jhonsw93@gmail.com directly."
          : "We couldn’t send your inquiry. Please try again or email jhonsw93@gmail.com directly.",
      );
      setStatus("error");
    } catch {
      setErrorMessage(
        "We couldn’t send your inquiry. Please check your details and try again, or email jhonsw93@gmail.com directly.",
      );
      setStatus("error");
    }
  }

  return (
    <form
      className="inquiry-form full-inquiry"
      onChange={() => {
        if (status !== "sending") {
          setStatus("idle");
          setErrorMessage("");
        }
      }}
      onSubmit={handleSubmit}
    >
      <span className="eyebrow">A LITTLE ABOUT YOU. A LOT OF POSSIBILITY.</span>
      <h3>Let’s hear your story.</h3>
      <div className="sr-only" aria-hidden="true">
        <label>
          Leave this field empty
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="form-row">
        <label>
          Your name <span aria-hidden="true">*</span>
          <input
            name="name"
            placeholder="Alex Morgan"
            required
            minLength={2}
            maxLength={100}
            pattern={".*\\S.*"}
            autoComplete="name"
          />
        </label>
        <label>
          Email address <span aria-hidden="true">*</span>
          <input
            name="email"
            type="email"
            required
            maxLength={254}
            placeholder="alex@example.com"
            autoComplete="email"
          />
        </label>
      </div>
      <div className="form-row">
        <label>
          How can we help? <span aria-hidden="true">*</span>
          <select name="service" defaultValue={defaultService} required>
            <option value="" disabled>
              Select a service
            </option>
            {servicePages.map((s) => (
              <option key={s.slug}>{s.name}</option>
            ))}
            <option>I’m not sure yet</option>
          </select>
        </label>
        <label>
          Where are you in the journey?
          <select name="stage" defaultValue="An idea I’d love to explore">
            <option>An idea I’d love to explore</option>
            <option>An outline or partial draft</option>
            <option>A completed manuscript</option>
            <option>A published book</option>
          </select>
        </label>
      </div>
      <label>
        Tell us about your project <span aria-hidden="true">*</span>
        <textarea
          name="message"
          placeholder="What are you writing? Who is it for? What would you love help with?"
          required
          minLength={15}
          maxLength={4000}
          rows={5}
        />
      </label>
      <label>
        Do you have a timeline in mind? <span className="optional">Optional</span>
        <input
          name="timing"
          placeholder="I’m exploring, or hoping to publish next spring…"
          maxLength={150}
        />
      </label>
      <label className="consent-label">
        <input type="checkbox" required name="consent" />
        <span>
          I agree to share these details by email so StoryPrint Agency can respond to my inquiry.
        </span>
      </label>
      <button type="submit" className="button" disabled={status === "sending"}>
        {status === "sending" ? "Sending your inquiry…" : "Send my inquiry"}
      </button>
      {status === "sent" && (
        <div className="prepared-inquiry">
          <p role="status">
            <Check size={16} /> Thanks — your inquiry was sent to our team.
          </p>
        </div>
      )}
      {status === "error" && (
        <p className="form-note form-error" role="alert">
          {errorMessage}
        </p>
      )}
      <p className="form-note">
        Required fields are marked *. Your inquiry will be emailed to jhonsw93@gmail.com; we don’t
        store form submissions.
      </p>
    </form>
  );
}
