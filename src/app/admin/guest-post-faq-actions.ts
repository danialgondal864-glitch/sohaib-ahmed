"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/admin";
import { GUEST_POST_FAQ_TEMPLATES, normalizeFaqQuestion } from "@/lib/guest-post-faqs";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const FAQ_STATUSES = new Set(["draft", "published"]);
const FAQ_ANCHOR = "#guest-post-faqs";

function getText(formData: FormData, key: string, maxLength: number): string | null {
  const value = formData.get(key);
  if (typeof value !== "string") {
    return null;
  }
  const text = value.trim();
  return text.length > 0 && text.length <= maxLength ? text : null;
}

function getFaqFields(formData: FormData) {
  const question = getText(formData, "question", 240);
  const answer = getText(formData, "answer", 5000);
  const sortOrderText = getText(formData, "sort_order", 5);
  const status = getText(formData, "status", 12);
  const sortOrder = sortOrderText ? Number(sortOrderText) : NaN;

  if (
    !question ||
    question.length < 5 ||
    !answer ||
    answer.length < 5 ||
    !Number.isInteger(sortOrder) ||
    sortOrder < 0 ||
    sortOrder > 10000 ||
    !status ||
    !FAQ_STATUSES.has(status)
  ) {
    return null;
  }

  return { question, answer, sort_order: sortOrder, status };
}

function revalidateGuestPostFaqs() {
  revalidatePath("/admin");
  revalidatePath("/guest-post");
}

export async function createGuestPostFaq(formData: FormData) {
  const { supabase, user } = await requireAdmin();
  const faq = getFaqFields(formData);
  if (!faq) {
    redirect(`/admin?status=faq-invalid${FAQ_ANCHOR}`);
  }

  const { error } = await supabase.from("guest_post_faqs").insert({
    ...faq,
    created_by: user.id
  });
  if (error) {
    console.error("Unable to create guest post FAQ.", error.code);
    redirect(`/admin?status=${error.code === "23505" ? "faq-duplicate" : "faq-failed"}${FAQ_ANCHOR}`);
  }

  revalidateGuestPostFaqs();
  redirect(`/admin?status=faq-created${FAQ_ANCHOR}`);
}

export async function updateGuestPostFaq(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = getText(formData, "id", 36);
  const faq = getFaqFields(formData);
  if (!id || !UUID_PATTERN.test(id) || !faq) {
    redirect(`/admin?status=faq-invalid${FAQ_ANCHOR}`);
  }

  const { data, error } = await supabase
    .from("guest_post_faqs")
    .update({ ...faq, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select("id")
    .single();
  if (error || !data) {
    console.error("Unable to update guest post FAQ.", error?.code ?? "not_found");
    redirect(`/admin?status=${error?.code === "23505" ? "faq-duplicate" : "faq-failed"}${FAQ_ANCHOR}`);
  }

  revalidateGuestPostFaqs();
  redirect(`/admin?status=faq-updated${FAQ_ANCHOR}`);
}

export async function deleteGuestPostFaq(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = getText(formData, "id", 36);
  if (!id || !UUID_PATTERN.test(id)) {
    redirect(`/admin?status=faq-invalid${FAQ_ANCHOR}`);
  }

  const { data, error } = await supabase
    .from("guest_post_faqs")
    .delete()
    .eq("id", id)
    .select("id")
    .single();
  if (error || !data) {
    console.error("Unable to delete guest post FAQ.", error?.code ?? "not_found");
    redirect(`/admin?status=faq-failed${FAQ_ANCHOR}`);
  }

  revalidateGuestPostFaqs();
  redirect(`/admin?status=faq-deleted${FAQ_ANCHOR}`);
}

export async function generateGuestPostFaqDrafts() {
  const { supabase, user } = await requireAdmin();
  const { data: existingFaqs, error: existingError } = await supabase
    .from("guest_post_faqs")
    .select("question, sort_order")
    .order("sort_order", { ascending: false })
    .limit(500);
  if (existingError) {
    console.error("Unable to load existing guest post FAQs for generation.", existingError.code);
    redirect(`/admin?status=faq-failed${FAQ_ANCHOR}`);
  }

  const existingQuestions = new Set((existingFaqs ?? []).map((faq) => normalizeFaqQuestion(faq.question)));
  const suggestions = GUEST_POST_FAQ_TEMPLATES.filter(
    (faq) => !existingQuestions.has(normalizeFaqQuestion(faq.question))
  );
  if (suggestions.length === 0) {
    redirect(`/admin?status=faq-generated-none${FAQ_ANCHOR}`);
  }

  const nextSortOrder = Math.min(
    10000,
    ((existingFaqs ?? []).reduce((max, faq) => Math.max(max, faq.sort_order), 0) || 0) + 10
  );
  const rows = suggestions.map((faq, index) => ({
    ...faq,
    status: "draft" as const,
    sort_order: Math.min(10000, nextSortOrder + index * 10),
    created_by: user.id
  }));
  const { error } = await supabase.from("guest_post_faqs").insert(rows);
  if (error) {
    console.error("Unable to generate guest post FAQ drafts.", error.code);
    redirect(`/admin?status=${error.code === "23505" ? "faq-generated-none" : "faq-failed"}${FAQ_ANCHOR}`);
  }

  revalidateGuestPostFaqs();
  redirect(`/admin?status=faq-generated${FAQ_ANCHOR}`);
}
