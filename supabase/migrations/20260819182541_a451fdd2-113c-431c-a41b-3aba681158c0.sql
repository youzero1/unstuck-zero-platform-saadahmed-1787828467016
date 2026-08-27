CREATE POLICY "ambassador uploads insert" ON storage.objects FOR INSERT TO anon, authenticated
  WITH CHECK (bucket_id = 'ambassador-uploads');
CREATE POLICY "ambassador uploads read" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'ambassador-uploads');
CREATE POLICY "ambassador uploads update own" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'ambassador-uploads' AND owner = auth.uid())
  WITH CHECK (bucket_id = 'ambassador-uploads' AND owner = auth.uid());