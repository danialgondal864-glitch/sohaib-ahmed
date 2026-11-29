import {
  createGuestPostFaq,
  deleteGuestPostFaq,
  generateGuestPostFaqDrafts,
  updateGuestPostFaq
} from "@/app/admin/guest-post-faq-actions";
import type { GuestPostFaq } from "@/lib/guest-post-faqs";

export default function GuestPostFaqManager({ faqs }: { faqs: GuestPostFaq[] }) {
  return (
    <>
      <div className="panel guest-faq-create-panel">
        <h3>Create a FAQ</h3>
        <p>New entries can be saved as drafts and published only after review.</p>
        <form action={createGuestPostFaq} className="guest-faq-admin-form">
          <label>
            Question
            <input name="question" maxLength={240} required />
          </label>
          <label>
            Answer
            <textarea name="answer" maxLength={5000} rows={4} required />
          </label>
          <label>
            Display order
            <input name="sort_order" type="number" min={0} max={10000} defaultValue={100} required />
          </label>
          <label>
            Status
            <select name="status" defaultValue="draft">
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </label>
          <button className="button" type="submit">Create FAQ</button>
        </form>
      </div>
      <form action={generateGuestPostFaqDrafts} className="guest-faq-generate-form">
        <p className="fine-print">Generate deterministic FAQ suggestions from the current submission guidelines. Generated items are always drafts.</p>
        <button className="button button-ghost" type="submit">Generate FAQ drafts</button>
      </form>
      <div className="admin-list">
        {faqs.map((faq) => (
          <details className="panel admin-item" key={faq.id}>
            <summary>
              <span>{faq.question}</span>
              <span className="muted">{faq.status} · order {faq.sort_order}</span>
            </summary>
            <form action={updateGuestPostFaq} className="guest-faq-admin-form">
              <input type="hidden" name="id" value={faq.id} />
              <label>
                Question
                <input name="question" defaultValue={faq.question} maxLength={240} required />
              </label>
              <label>
                Answer
                <textarea name="answer" defaultValue={faq.answer} maxLength={5000} rows={5} required />
              </label>
              <label>
                Display order
                <input name="sort_order" type="number" min={0} max={10000} defaultValue={faq.sort_order} required />
              </label>
              <label>
                Status
                <select name="status" defaultValue={faq.status}>
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </label>
              <button className="button" type="submit">Save FAQ</button>
            </form>
            <form action={deleteGuestPostFaq}>
              <input type="hidden" name="id" value={faq.id} />
              <button className="button button-ghost" type="submit">Delete FAQ</button>
            </form>
          </details>
        ))}
        {faqs.length === 0 && (
          <div className="empty-research"><p>No guest post FAQs are in the database.</p></div>
        )}
      </div>
    </>
  );
}
