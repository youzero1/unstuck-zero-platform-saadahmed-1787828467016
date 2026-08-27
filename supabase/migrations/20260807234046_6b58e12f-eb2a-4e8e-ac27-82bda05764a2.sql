CREATE POLICY "Assigned developer can create the work pack"
ON public.work_packs
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = developer_id
  AND EXISTS (
    SELECT 1 FROM public.help_requests hr
    WHERE hr.id = work_packs.session_id
      AND hr.developer_id = auth.uid()
      AND hr.requester_id = work_packs.client_id
  )
);