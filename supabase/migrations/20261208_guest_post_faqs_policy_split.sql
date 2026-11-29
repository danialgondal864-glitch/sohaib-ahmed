drop policy if exists "Public can read published guest post FAQs"
on public.guest_post_faqs;

create policy "Anyone can read published guest post FAQs"
on public.guest_post_faqs
for select
to anon, authenticated
using (status = 'published');

create policy "Admins can read all guest post FAQs"
on public.guest_post_faqs
for select
to authenticated
using (
  exists (
    select 1
    from public.profiles
    where profiles.id = auth.uid()
      and profiles.role = 'admin'
  )
);
