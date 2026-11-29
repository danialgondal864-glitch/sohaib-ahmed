import type { GuestPostFaq } from "@/lib/guest-post-faqs";

export default function GuestPostFaqList({ faqs }: { faqs: GuestPostFaq[] }) {
  return (
    <div className="guest-faq-list">
      {faqs.map((faq) => (
        <details className="guest-faq-item" key={faq.id}>
          <summary>{faq.question}</summary>
          <p>{faq.answer}</p>
        </details>
      ))}
    </div>
  );
}
