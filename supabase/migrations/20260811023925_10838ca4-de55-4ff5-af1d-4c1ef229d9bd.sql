CREATE POLICY "Anyone can upload career files"
  ON storage.objects FOR INSERT TO anon, authenticated
  WITH CHECK (bucket_id = 'career-uploads');

CREATE POLICY "Admins can read career files"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'career-uploads' AND public.current_profile_role() = 'admin');