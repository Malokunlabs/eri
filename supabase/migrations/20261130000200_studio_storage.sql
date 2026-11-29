-- Private bucket for field evidence (photos and audio).
-- Object paths are "<study_id>/<interview_id>/<evidence_id>.<ext>".

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('evidence', 'evidence', false, 10485760,
        array['image/jpeg', 'image/png', 'image/webp', 'audio/webm', 'audio/mp4', 'audio/mpeg', 'audio/ogg'])
on conflict (id) do nothing;

-- Field agents upload only into interviews that are theirs.
create policy evidence_agent_upload on storage.objects for insert to authenticated
with check (
  bucket_id = 'evidence'
  and exists (
    select 1 from public.interviews i
    where i.id::text = (storage.foldername(name))[2]
      and i.study_id::text = (storage.foldername(name))[1]
      and i.agent_id in (select public.my_agent_ids())
  )
);

-- Workspace members read evidence for their studies; agents read their own.
create policy evidence_read on storage.objects for select to authenticated
using (
  bucket_id = 'evidence'
  and (
    public.is_member(public.study_workspace(((storage.foldername(name))[1])::uuid))
    or exists (
      select 1 from public.interviews i
      where i.id::text = (storage.foldername(name))[2]
        and i.agent_id in (select public.my_agent_ids())
    )
  )
);
