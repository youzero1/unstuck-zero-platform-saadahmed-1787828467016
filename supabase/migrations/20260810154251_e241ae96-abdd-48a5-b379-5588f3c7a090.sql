CREATE POLICY "Owners manage their published site files"
ON storage.objects FOR ALL TO authenticated
USING (
  bucket_id = 'published-sites'
  AND EXISTS (
    SELECT 1 FROM public.projects p
    WHERE p.owner_id = auth.uid()
      AND (storage.foldername(name))[1] = p.id::text
  )
)
WITH CHECK (
  bucket_id = 'published-sites'
  AND EXISTS (
    SELECT 1 FROM public.projects p
    WHERE p.owner_id = auth.uid()
      AND (storage.foldername(name))[1] = p.id::text
  )
);