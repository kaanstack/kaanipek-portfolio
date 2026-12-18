-- Allow the trusted submit-ticket Edge Function service-role client
-- to read ticket status metadata and insert new tickets. No browser role is granted.
grant select, insert on public.tickets to service_role;
