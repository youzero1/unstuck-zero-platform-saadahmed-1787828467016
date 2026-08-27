# New admin account for afzal@unstucklabs.com

## Why I can't send you an existing password

Passwords are stored only as one-way hashes in the backend, so nobody, including me, can read one back. What I can do is create a brand new admin account with a temporary password that you change on first login.

## Current state (verified)

- Exactly one admin account exists today: worldzmine@gmail.com.
- Admin permission is decided by the role stored on the user's profile row; the admin screens (Overview, Users, Projects, Marketplace, Analytics, Settings, Ambassadors) already exist and check that role.
- The Users screen can switch someone between user and developer, but it cannot make someone an admin.

## What I'll do

1. Create the account afzal@unstucklabs.com with a temporary password, email already confirmed so there is no confirmation step.
2. Set that account's profile role to admin and mark it fully approved so nothing is locked behind the early-access gate.
3. Confirm the account can reach /admin on the preview URL.
4. Give you the temporary password in chat, once. Change it right after your first sign-in using the account settings or the Forgot password flow.

## Sign-in details you will use

- Preview: https://id-preview--e46118db-0d68-49a6-a00b-842fddd2dadd.lovable.app/login
- Published: https://summon.unstucklabs.app/login
- Email: afzal@unstucklabs.com
- Password: temporary, shared in chat after the account is created

## Also worth adding (say yes and I include it)

Admin role management in Admin > Users, so you never need me for this again:

- A "Make admin" / "Remove admin" action on each user row, with a confirmation step.
- Guardrails: only an admin can grant or remove admin, you cannot demote yourself, and the last remaining admin cannot be demoted, so no one gets locked out.
- An "Admin" badge and role filter so you can see who has full access.
- Every role change written to the audit log with who changed it and when.

## Technical notes

- Account creation uses the backend Auth admin API from a privileged server path, with email_confirm set so the login works immediately.
- The profile row is then updated to role admin and approved access status.
- For the optional role management: a security-definer function admin_set_user_role(_user_id, _role) that rejects callers who are not admin, rejects self-demotion and last-admin demotion, and writes an audit row; a trigger blocks raising role to admin through direct client updates; a useAdminSetRole hook wired into the dropdown in src/pages/admin/Users.tsx.

## Out of scope

- Multi-level admin roles such as read-only admin.
- Sharing or recovering any existing account's password, which is not technically possible.
