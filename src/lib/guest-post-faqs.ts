export type GuestPostFaq = {
  id: string;
  question: string;
  answer: string;
  status: "draft" | "published";
  sort_order: number;
  created_at: string;
};

export const GUEST_POST_FAQ_TEMPLATES = [
  {
    question: "Can I save my work and finish it later?",
    answer: "Yes. Save a private draft in the Author Studio and return to it later to continue editing before you submit it for review."
  },
  {
    question: "Can I include Markdown in an article?",
    answer: "Yes. The article body supports Markdown formatting. Raw HTML is not rendered."
  },
  {
    question: "What source details should I provide?",
    answer: "Add each source as a JSON entry with a title and URL; a published date is optional. Verify factual claims and label research findings, opinions, and proposed solutions separately."
  },
  {
    question: "Can I submit a podcast without an external audio link?",
    answer: "The current podcast workflow requires an external audio URL. Provide the link before submitting the publication for review."
  }
] as const;

export function normalizeFaqQuestion(question: string): string {
  return question.trim().replace(/\s+/g, " ").toLowerCase();
}

export function serializeFaqStructuredData(faqs: Pick<GuestPostFaq, "question" | "answer">[]): string {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer
      }
    }))
  };

  return JSON.stringify(structuredData).replace(/</g, "\\u003c");
}
