CREATE POLICY "Anyone can upload dev application files"
  ON storage.objects FOR INSERT TO anon, authenticated
  WITH CHECK (bucket_id = 'dev-uploads');

CREATE POLICY "Signed access to dev application files"
  ON storage.objects FOR SELECT TO anon, authenticated
  USING (bucket_id = 'dev-uploads');