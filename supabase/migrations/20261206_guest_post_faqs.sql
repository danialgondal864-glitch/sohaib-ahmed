create table if not exists public.guest_post_faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null unique
    check (char_length(btrim(question)) between 5 and 240),
  answer text not null
    check (char_length(btrim(answer)) between 5 and 5000),
  status text not null default 'draft'
    check (status in ('draft', 'published')),
  sort_order integer not null default 100
    check (sort_order between 0 and 10000),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.guest_post_faqs enable row level security;
revoke all on table public.guest_post_faqs from anon, authenticated;
grant select on table public.guest_post_faqs to anon, authenticated;
grant insert, update, delete on table public.guest_post_faqs to authenticated;

drop policy if exists "Public can read published guest post FAQs" on public.guest_post_faqs;
create policy "Public can read published guest post FAQs"
on public.guest_post_faqs for select to anon, authenticated
using (
  status = 'published'
  or exists (
    select 1 from public.profiles
    where profiles.id = auth.uid() and profiles.role = 'admin'
  )
);

drop policy if exists "Admins can create guest post FAQs" on public.guest_post_faqs;
create policy "Admins can create guest post FAQs"
on public.guest_post_faqs for insert to authenticated
with check (
  exists (
    select 1 from public.profiles
    where profiles.id = auth.uid() and profiles.role = 'admin'
  )
  and (created_by is null or created_by = auth.uid())
);

drop policy if exists "Admins can update guest post FAQs" on public.guest_post_faqs;
create policy "Admins can update guest post FAQs"
on public.guest_post_faqs for update to authenticated
using (
  exists (
    select 1 from public.profiles
    where profiles.id = auth.uid() and profiles.role = 'admin'
  )
)
with check (
  exists (
    select 1 from public.profiles
    where profiles.id = auth.uid() and profiles.role = 'admin'
  )
);

drop policy if exists "Admins can delete guest post FAQs" on public.guest_post_faqs;
create policy "Admins can delete guest post FAQs"
on public.guest_post_faqs for delete to authenticated
using (
  exists (
    select 1 from public.profiles
    where profiles.id = auth.uid() and profiles.role = 'admin'
  )
);

insert into public.guest_post_faqs (question, answer, status, sort_order)
values
  (
    'Who can submit a guest post?',
    'Anyone with a site account can create a publication in the Author Studio. Sign in, open the Author Studio, and save a draft before submitting it for review.',
    'published',
    10
  ),
  (
    'What kinds of publication can I submit?',
    'The current form supports articles, videos, and podcasts. A cover image can be added to a publication; image-only posts are not a separate publication type in the current workflow.',
    'published',
    20
  ),
  (
    'What topics should I write about?',
    'Choose an active category in the Author Studio and submit focused, useful material related to technology, research, cloud, DevOps, or problem solving.',
    'published',
    30
  ),
  (
    'Is there a required article length?',
    'There is no fixed word-count requirement. Keep the piece focused, clearly structured, and detailed enough to support its main points.',
    'published',
    40
  ),
  (
    'What happens after I submit my work?',
    'You can save a private draft, then submit it for administrator review. It remains unpublished until an administrator approves and publishes it.',
    'published',
    50
  ),
  (
    'How long does the review take?',
    'Review time can vary, and no fixed turnaround time is promised. You can check the submission status and any administrator feedback in the Author Studio.',
    'published',
    60
  ),
  (
    'Can I edit a submission after sending it for review?',
    'Drafts can be edited. A submission under review is locked; if an administrator requests changes or declines it, the Author Studio allows you to revise the editable submission.',
    'published',
    70
  ),
  (
    'How do I submit a video or podcast?',
    'Choose Video or Podcast in the Author Studio and provide the relevant external HTTPS link. Video links support YouTube or Vimeo; podcasts use an audio URL.',
    'published',
    80
  ),
  (
    'Can I add a cover image?',
    'Yes. The Author Studio accepts JPEG, PNG, WebP, GIF, or AVIF cover images up to 5 MB, or an image URL. A cover image does not make an image-only publication type.',
    'published',
    90
  ),
  (
    'How should I cite sources and handle images?',
    'Add source titles and URLs in the Sources field, and distinguish verified facts, research findings, opinions, and proposed solutions. Submit only images and material you created or have permission to publish, and credit third-party sources.',
    'published',
    100
  ),
  (
    'Who owns the submitted work?',
    'Submit original work or material you have permission to publish. The site does not provide a separate rights-transfer workflow in the current submission form; contact the site owner if you need clarification before submitting.',
    'published',
    110
  ),
  (
    'Can I create a public author profile or ask for help?',
    'The Author Studio includes an optional profile that stays private unless you enable public visibility. For questions about a submission, use the Contact page.',
    'published',
    120
  )
on conflict (question) do nothing;
