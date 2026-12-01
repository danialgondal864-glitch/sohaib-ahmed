"use client";

import { useState, type FormEvent } from "react";
import { CONTACT_SERVICES } from "@/lib/contact-services";
import { profile } from "@/lib/data";

const CUSTOM_SUBJECT = "__custom_subject__";

type ContactFormProps = {
  contactEmail: string;
  initialSubject: string | null;
};

export default function ContactForm({ contactEmail, initialSubject }: ContactFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [selectedSubject, setSelectedSubject] = useState(initialSubject ?? "");
  const [customSubject, setCustomSubject] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);
  const isCustomSubject = selectedSubject === CUSTOM_SUBJECT;
  const subject = isCustomSubject ? customSubject : selectedSubject;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setSuccess(false);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message })
      });
      const result: { message?: unknown } = await response.json();

      if (!response.ok) {
        setError(
          typeof result.message === "string"
            ? result.message
            : "Your message could not be sent. Please email directly."
        );
        return;
      }

      setName("");
      setEmail("");
      setSelectedSubject("");
      setCustomSubject("");
      setMessage("");
      setSuccess(true);
    } catch {
      setError("Your message could not be sent. Please email directly.");
    } finally {
      setBusy(false);
    }
  }

  const emailSubject = subject || `Portfolio message from ${name || "website visitor"}`;
  const emailBody = `Name: ${name}\nEmail: ${email}\n\n${message}`;
  const mailto = `mailto:${contactEmail}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`;

  return (
    <form className="panel contact-form" onSubmit={submit}>
      <p className="eyebrow">SEND A MESSAGE</p>
      <label>
        Your name
        <input
          name="name"
          autoComplete="name"
          maxLength={100}
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
          placeholder="Name"
        />
      </label>
      <label>
        Email address
        <input
          type="email"
          name="email"
          autoComplete="email"
          maxLength={254}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
          placeholder="you@example.com"
        />
      </label>
      <label htmlFor="subject-select">
        Subject
        <select
          id="subject-select"
          value={selectedSubject}
          onChange={(event) => setSelectedSubject(event.target.value)}
          required
        >
          <option value="" disabled>Select a subject...</option>
          <optgroup label="Services">
            {CONTACT_SERVICES.map((service) => (
              <option key={service.slug} value={service.subject}>{service.label}</option>
            ))}
          </optgroup>
          {profile.skills.map(({ group, items }) => (
            <optgroup key={group} label={group}>
              {items.map((skill) => {
                const skillSubject = `Inquiry: ${skill}`;
                return <option key={skill} value={skillSubject}>{skillSubject}</option>;
              })}
            </optgroup>
          ))}
          <option value={CUSTOM_SUBJECT}>Other (custom subject)</option>
        </select>
      </label>
      <input type="hidden" name="subject" value={subject} />
      {isCustomSubject && (
        <>
          <p className="fine-print" aria-live="polite">Custom subject field shown below.</p>
          <label htmlFor="custom-subject">
            Custom subject
            <input
              id="custom-subject"
              maxLength={160}
              value={customSubject}
              onChange={(event) => setCustomSubject(event.target.value)}
              required
              placeholder="Enter your subject"
            />
          </label>
        </>
      )}
      <label>
        Message
        <textarea
          name="message"
          rows={5}
          maxLength={5000}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          required
          placeholder="Tell me a little about it..."
        />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      {success && <p className="success" role="status">Thanks, your message has been sent.</p>}
      <button className="button" type="submit" disabled={busy}>
        {busy ? "Sending…" : "Send message"}
      </button>
      <p className="fine-print">
        Prefer email? <a href={mailto}>Send your message using your email app.</a>
      </p>
    </form>
  );
}
