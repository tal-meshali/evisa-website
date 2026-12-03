/** Internal documents for the admin. Never shown on the traveler site. */

export const BREACH_RUNBOOK = `# Security incident and data breach runbook (internal)

Last updated: [LAST_UPDATED]

For: the admin and anyone on call at [LEGAL_NAME]. This is a working procedure, not legal advice. The lawyer confirms the notification duties, thresholds and deadlines before launch.

## Contacts

| Role | Who | How to reach |
|---|---|---|
| Incident lead | [INCIDENT_LEAD] | [INCIDENT_LEAD_CONTACT] |
| Privacy officer | [PRIVACY_OFFICER] | as listed |
| Privacy lawyer | [LAWYER_CONTACT] | as listed |
| Service providers | see the sub-processors list | each provider's support channel |

## What counts as an incident

Anything that may have exposed, changed, lost or blocked access to personal data. Examples: a staff account used by someone else; a document link or database copy reaching the wrong person; passport data found in a log, an email or a chat; a lost laptop or phone with a staff session; a provider telling us about a breach on their side; ransomware; an unexplained spike in document downloads in the access log.

If you are not sure, treat it as an incident.

## Ground rules during an incident

- Never paste passport numbers, scans, or screenshots of traveler data into tickets, chat or email. Refer to order numbers.
- Do not delete logs or evidence.
- One person leads. Everyone else reports to the lead.
- Write down the time of every action as you go.

## Step 1: contain (first hour)

1. Tell the incident lead.
2. Stop the exposure: disable the affected staff account and end its sessions; rotate the affected keys and secrets (database, file link signing key, webhook secret, provider API keys); take a leaking page or feature offline; revoke outstanding document links.
3. If a provider is involved, open an urgent ticket with them.
4. Start the incident record (template below).

## Step 2: assess (same day)

1. What data: which orders, how many travelers, which kinds of data (passport scans, photos, form answers, emails, payment records). Card numbers are never in our systems.
2. How: cause, time window, whether it is still happening.
3. Who could have seen it, and whether there is evidence that they did. Use the access log and the activity log.
4. Severity: **severe** when passport scans, photos or form answers of any traveler were, or may have been, exposed to someone outside the company, or when a significant part of the database was affected. Everything else is **limited** until the lawyer says otherwise.

## Step 3: notify

- **Privacy Protection Authority.** [PENDING LAWYER: whether, when and how an incident must be reported to the Privacy Protection Authority: threshold, form, channel and deadline] Until the lawyer answers, call the lawyer the same day for any incident marked severe.
- **People affected.** [PENDING LAWYER: when affected people must be told, and the required content of the notice] Until the lawyer answers, the default is to tell every affected lead traveler promptly, in plain words: what happened, which data, what we did, what they can do, how to reach us. The message itself contains no passport data.
- **Destination government**, if a filed application or a government reference was exposed: ask the lawyer.
- **Payment gateway**, if the payment flow or webhook secret was involved.
- Call the lawyer before any notice goes out, unless waiting would leave people at risk.

## Step 4: recover

1. Fix the cause and confirm the fix.
2. Restore from backup if data was lost or changed. Confirm the restore with a spot check.
3. Review staff access: remove accounts and roles that are not needed.
4. Keep extra watch on the access log for two weeks.

## Step 5: learn (within two weeks)

1. Write a short review: timeline, cause, what worked, what did not, what changes.
2. Update this runbook and the security procedure.
3. Record the incident in the incident register and keep it for [RETENTION_RECORD].

## Incident record template

- Incident number and title:
- Reported by, and when:
- Incident lead:
- What happened (no passport data here):
- Orders affected (order numbers only):
- Kinds of data affected:
- Time window:
- Containment actions and times:
- Severity and why:
- Notifications sent (to whom, when, by whom):
- Root cause:
- Follow-up actions and owners:

## Practice

Run a restore drill before launch and once a year, and walk through this runbook with a made-up incident at the same time.
`;

export const DATA_REQUESTS = `# Data request procedure (internal)

Last updated: [LAST_UPDATED]

For: the admin at [LEGAL_NAME]. Covers requests from customers to see, correct, delete or receive a copy of their data. This is a working procedure, not legal advice.

## Principles

- We handle four kinds of request: see, correct, delete early, export. [PENDING LAWYER: which of these requests are legal rights, and which we offer by policy]
- Answer within [RESPONSE_DAYS] of receiving the request.
- Only the admin handles requests. Every request and every action is written to the activity log.
- Never ask for, or accept, a passport scan by email as proof of identity. Never put passport data in a reply.

## Step 1: log the request

Record: date received, channel, the email address it came from, the order number if given, and what is asked. Reply the same working day to confirm we received it. The reply contains no personal data.

## Step 2: confirm who is asking

- The request must come from, or be confirmed through, the email address on the order: ask the person to sign in with the email code and confirm the request from their account, or reply to a message we send to that address.
- The lead traveler can ask for every traveler on the order they placed, including children they declared themselves parent or guardian of.
- A request from another adult traveler on the order, from a lawyer, or from anyone else acting for the person: [PENDING LAWYER: how to verify and answer a request from someone who is not the account holder]
- If identity cannot be confirmed, do not disclose or change anything. Say so politely and explain how to confirm.

## Step 3: act

**See the data (access).** Point the person to their account, where the order, the travelers' details and the documents are shown after sign-in. If they cannot use the account, prepare the export below.

**Correct the data.**
- Before filing: the person corrects it in their account, or the admin opens an info request so they can.
- After filing: our copy can be corrected, but the application already at the government cannot be changed by us. Tell the person plainly, and tell them what the destination government offers, if anything.

**Delete early.**
- Run the deletion for the order: documents, photos and answers are removed.
- Kept for [RETENTION_RECORD] under our retention schedule: the lead traveler's name, payer name and email, invoice and payment records, the declarations record and the activity log. If the person asks for this record to be deleted too, ask the lawyer before answering (it is an open lawyer question whether we may refuse).
- An application that is paid but not yet filed must be cancelled first (see the refund policy). An application that is filed and waiting for a decision: explain that deleting now means we cannot deliver the decision, and ask the person to confirm.
- Data already submitted to a government cannot be withdrawn by us.

**Export.** Run the export script for the order. Deliver the file through the account download, behind sign-in. Never attach it to an email.

## Step 4: reply and close

Reply from [SUPPORT_EMAIL]: what was asked, what we did, what we could not do and why, and how to complain to us. Record the closing date.

## Schedule reminder

Without any request, data is deleted automatically: documents and answers [RETENTION_TRIP] after the trip ends, [RETENTION_REFUSAL] after a refusal, unpaid drafts after [RETENTION_DRAFT].

## If something looks wrong

A request that reveals a possible leak or misuse (for example, someone received another person's data) is a security incident. Start the incident runbook.
`;
