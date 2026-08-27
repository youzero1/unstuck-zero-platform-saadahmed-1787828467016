-- Add specialty column to help_requests
ALTER TABLE public.help_requests
ADD COLUMN specialty text CHECK (specialty IN ('bug', 'feature', 'uiux', 'performance', 'integration', 'architecture', 'deploy', 'general'));

-- Enable realtime for help_requests
ALTER PUBLICATION supabase_realtime ADD TABLE public.help_requests;
