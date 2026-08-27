// Versioned legal clause library for SUMMON work packs.
// Template language only, not legal advice. Have counsel review before relying on it.

export const GOVERNING_JURISDICTION = "State of Delaware, United States of America";

export interface Clause {
  id: string;
  version: string;
  title: string;
  body: string;
}

export const CLAUSES: Record<string, Clause> = {
  nda: {
    id: "nda",
    version: "v1",
    title: "Confidentiality (NDA)",
    body: `1. Confidential Information. "Confidential Information" means any non-public information disclosed by or on behalf of the Client to the Developer in connection with this session, in any form, including source code, credentials, keys, infrastructure details, product plans, roadmaps, designs, pricing, customer data, business logic, and the contents of session communications.

2. Permitted use. The Developer may use Confidential Information solely to perform the work described in the Scope of Work, and may not use it for any other purpose, including training, benchmarking, or the Developer's own products.

3. Protection. The Developer will protect Confidential Information using at least the same care it uses for its own confidential information, and never less than reasonable care, and will not disclose it to any third party without the Client's prior written consent.

4. Exclusions. Confidential Information does not include information that (a) is or becomes public through no breach by the Developer, (b) was lawfully known to the Developer without a duty of confidence before disclosure, (c) is lawfully received from a third party without restriction, or (d) is independently developed by the Developer without use of or reference to the Confidential Information.

5. Compelled disclosure. If the Developer is legally compelled to disclose Confidential Information, the Developer will, where lawful, give the Client prompt written notice and reasonable cooperation so the Client may seek protective relief, and will disclose only the portion legally required.

6. Term. These obligations survive for three (3) years after the end of the session, and indefinitely for trade secrets and for any credentials, keys, or access tokens.

7. Return or destruction. On the Client's written request, or on completion of the session, the Developer will promptly return or permanently delete all Confidential Information in its possession, including local copies, and will confirm deletion in writing on request. Credentials and access must be revoked or destroyed immediately on session end.`,
  },
  ip: {
    id: "ip",
    version: "v1",
    title: "Intellectual property assignment",
    body: `1. Deliverables. "Deliverables" means all code, configuration, documentation, designs, and other materials created by the Developer specifically for the Client in this session.

2. Assignment. Effective upon the Client's payment of the session fee in full, the Developer irrevocably assigns to the Client all right, title, and interest worldwide in and to the Deliverables, including all copyright, patent, trade secret, and other intellectual property rights. Until payment is made, the Developer grants the Client a limited licence to evaluate the Deliverables only.

3. Fallback licence. To the extent any assignment above is ineffective or unenforceable in a jurisdiction, the Developer grants the Client a perpetual, irrevocable, worldwide, royalty-free, exclusive, fully sublicensable and transferable licence to use, reproduce, modify, distribute, and create derivative works from the Deliverables for any purpose.

4. Moral rights. To the maximum extent permitted by applicable law, the Developer waives, and agrees not to assert, all moral rights and rights of attribution or integrity in the Deliverables.

5. Background IP. The Developer retains ownership of pre-existing tools, libraries, and generic know-how it owned before the session or develops independently of it ("Background IP"). Where Background IP is embedded in the Deliverables, the Developer grants the Client a perpetual, irrevocable, worldwide, royalty-free, non-exclusive, sublicensable licence to use it as part of the Deliverables.

6. Third-party and open-source material. The Developer will not incorporate third-party or open-source code into the Deliverables unless it is licensed under a permissive licence (such as MIT, BSD, Apache-2.0, ISC) and the Developer discloses it to the Client in the session record. Copyleft-licensed material must not be included without the Client's prior written consent.

7. Further assurances. The Developer will sign any documents and take any actions the Client reasonably requests, at the Client's expense, to perfect, register, or enforce the rights assigned above.`,
  },
  warranty: {
    id: "warranty",
    version: "v1",
    title: "Warranties",
    body: `1. Developer warranties. The Developer warrants that: (a) the Deliverables are its original work or properly licensed; (b) it has full right and authority to make the assignment above; (c) it has not knowingly included any code that infringes a third party's rights; (d) it has not knowingly included malware, backdoors, telemetry, or other harmful code; and (e) it will perform the work with reasonable skill and care consistent with professional standards.

2. Client warranties. The Client warrants that it has the right to grant the Developer access to the systems, code, and data provided for the session, and that doing so does not breach any obligation the Client owes to a third party.

3. Disclaimer. Except as expressly stated above, the Deliverables are provided "as is" and each party disclaims all other warranties, express or implied, including implied warranties of merchantability and fitness for a particular purpose.`,
  },
  liability: {
    id: "liability",
    version: "v1",
    title: "Limitation of liability",
    body: `1. Cap. Each party's total aggregate liability arising out of or relating to this session is limited to the total session fee paid or payable for the session.

2. Excluded damages. Neither party is liable for indirect, incidental, special, consequential, exemplary, or punitive damages, or for loss of profits, revenue, goodwill, or data, even if advised of the possibility.

3. Carve-outs. The limits above do not apply to: (a) breach of the confidentiality obligations; (b) the Developer's breach of the intellectual property warranties; (c) a party's fraud, wilful misconduct, or gross negligence; or (d) amounts owed as session fees.`,
  },
  contractor: {
    id: "contractor",
    version: "v1",
    title: "Independent contractor status",
    body: `The Developer performs the work as an independent contractor. Nothing in this agreement creates an employment, partnership, joint venture, or agency relationship between the parties, or between the Developer and SUMMON. The Developer controls the manner and means of performing the work, is responsible for its own taxes, withholdings, insurance, and benefits, and has no authority to bind the Client. The Developer receives no employee benefits from the Client or from SUMMON.`,
  },
  nonsolicit: {
    id: "nonsolicit",
    version: "v1",
    title: "Non-circumvention",
    body: `For six (6) months after the end of this session, neither party will solicit or accept from the other, outside the SUMMON platform, engagement of the same or substantially similar scope first introduced through this session. This does not restrict either party's general business activity, general advertising, or unrelated engagements. If a party breaches this clause, it will pay SUMMON the platform fee that would have applied to the diverted engagement. This clause is intended to be enforced only to the extent permitted by applicable law.`,
  },
  platform: {
    id: "platform",
    version: "v1",
    title: "Role of SUMMON",
    body: `SUMMON operates the platform on which this session takes place and acts as venue, payment facilitator, and record-keeper. SUMMON is not a party to the work agreement between the Client and the Developer, does not supervise or guarantee the work, and does not accept liability for the Deliverables. SUMMON maintains a tamper-evident record of session events and of these accepted terms, and makes that record available to both parties. Payment is held and released according to the platform's published payment and dispute policy.`,
  },
  governing: {
    id: "governing",
    version: "v1",
    title: "Governing law and disputes",
    body: `1. Governing law. This agreement is governed by the laws of the ${"State of Delaware, United States of America"}, without regard to its conflict-of-laws rules.

2. Escalation. Before starting formal proceedings, the parties will first raise the dispute through SUMMON's dispute review process and negotiate in good faith for fifteen (15) days, using the session work record as the shared factual basis.

3. Forum. If the dispute is not resolved, it will be finally settled by binding arbitration administered under the rules of a recognised arbitral body, seated in Delaware, before a single arbitrator, conducted in English and remotely where practicable. Either party may seek injunctive relief in any court of competent jurisdiction to protect confidential information or intellectual property.

4. Entire agreement. These documents, together with the accepted Scope of Work, acceptance criteria, and budget, are the entire agreement for this session and supersede any prior discussion. Amendments must be recorded as a new accepted work pack. If a provision is held unenforceable, the rest remains in effect.`,
  },
  dataprocessing: {
    id: "dataprocessing",
    version: "v1",
    title: "Data processing and member privacy",
    body: `1. Roles. Where the Partner enrols members (students, staff, founders, or contractors) onto SUMMON, the Partner is the controller of the member records it supplies and SUMMON processes those records on the Partner's documented instructions to operate the platform, run sessions, and produce reports.

2. Data supplied. The Partner will supply only the member data needed to create accounts and group them into a cohort: name, work or study email address, cohort membership, and role.

3. Purpose limits. SUMMON will use member data to run sessions, record work, calculate credit usage, and generate the reports described in this agreement. SUMMON will not sell member data or use it for unrelated marketing.

4. Security. SUMMON keeps member data behind access controls, restricts staff access to what is needed to operate the service, and keeps a tamper-evident log of session events.

5. Member visibility. The Partner may see cohort-level activity for its own members: sessions delivered, credits spent, completed training, and session records where the Partner funded the work. The Partner cannot see a member's private projects, personal billing, or work outside the cohort.

6. Retention and deletion. On written request, or within ninety (90) days of the cohort ending, SUMMON will delete or anonymise the Partner-supplied member records, except records that must be retained to keep the tamper-evident work record and financial history intact.

7. Sub-processors and transfers. SUMMON may use infrastructure sub-processors to host and operate the platform and will keep them under equivalent confidentiality and security obligations.

8. Incidents. SUMMON will notify the Partner without undue delay after becoming aware of a personal data breach affecting the Partner's members, with the facts known at the time and the steps being taken.`,
  },
  reporting: {
    id: "reporting",
    version: "v1",
    title: "Reporting and outcomes",
    body: `1. Cohort reporting. SUMMON will make available to the Partner, for its own cohorts, a report covering members enrolled, training completed, sessions delivered, credits spent, and completion outcomes, exportable as a file the Partner can keep.

2. Accuracy. Reports are generated from the platform's session records. They describe what the record shows and are not a warranty of a member's ability or employability.

3. Use of reports. The Partner may use reports internally, and in funding or accreditation submissions, provided it does not present platform records as an assessment or certification issued by SUMMON beyond what the record actually states.

4. Publicity. Neither party will use the other's name or marks in public marketing without prior written consent, except that each may state factually that a partnership exists.

5. Records requests. The Partner may request a point-in-time export at any time while the partnership is active.`,
  },
  funding: {
    id: "funding",
    version: "v1",
    title: "Funding, credits, and caps",
    body: `1. Funding model. The Partner selects how member work is funded: a pooled balance the cohort draws from, a fixed allocation granted to each member, or members funding themselves. The selected model and any caps are recorded on the Partner's organisation settings and can be changed going forward.

2. Credits. Credits are the platform unit of account for sessions. They are prepaid, have no cash value outside the platform, are not a deposit, and do not earn interest.

3. Caps. Where a per-member cap is set, a member cannot start work that would exceed the remaining pooled balance or their own cap. The Partner is responsible for setting caps that match its budget.

4. Charges. Credits are consumed when a session is delivered and accepted, or auto-accepted under the platform's acceptance policy. Disputed sessions follow the platform dispute process before credits are treated as spent.

5. Unused credits. Unused pooled credits remain available to the Partner while the partnership is active. On termination, unused pooled credits are handled under the platform's published refund and expiry policy.

6. Invoicing. Where the Partner is invoiced rather than paying by card, undisputed invoices are payable within thirty (30) days. SUMMON may pause new sessions on overdue accounts after written notice.

7. Responsibility for members. The Partner is responsible for who it enrols and for the accuracy of the cohort codes it distributes. Members remain individually bound by the master agreement for their own role on the platform.`,
  },
};


export const CLAUSE_ORDER = [
  "nda",
  "ip",
  "warranty",
  "liability",
  "contractor",
  "nonsolicit",
  "platform",
  "governing",
] as const;

export const ACTIVE_CLAUSES: Clause[] = CLAUSE_ORDER.map((id) => CLAUSES[id]!);

export function clauseVersions(clauses: Clause[] = ACTIVE_CLAUSES): string[] {
  return clauses.map((c) => `${c.id}@${c.version}`);
}

export const LEGAL_DISCLAIMER =
  "Template language provided by the SUMMON platform for convenience. It is not legal advice. Both parties should have counsel review these terms before relying on them.";

// Combined bodies stored on the work pack, so old records stay readable.
export const NDA_TEXT = CLAUSES['nda']!.body;

export const IP_TEXT = CLAUSES['ip']!.body;
