import { Link } from "@/lib/router-compat";
import { ArrowLeft } from "lucide-react";
import ReaderSurface from "@/components/reader/ReaderSurface";

const sections = [
  { id: "overview", title: "1. Overview" },
  { id: "eligibility", title: "2. Eligibility & Verification" },
  { id: "service-standards", title: "3. Service Standards" },
  { id: "tier-system", title: "4. Tier System" },
  { id: "payment", title: "5. Payment Terms" },
  { id: "platform-fee", title: "6. Platform Fee" },
  { id: "no-show", title: "7. No-Show Policy" },
  { id: "confidentiality", title: "8. Confidentiality & NDA" },
  { id: "ip", title: "9. Intellectual Property" },
  { id: "audit", title: "10. Work Packs, Audit Logs & Verification" },
  { id: "repo", title: "11. Repository Access & Security" },
  { id: "off-platform", title: "12. Off-Platform Work" },
  { id: "disputes", title: "13. Dispute Resolution" },
  { id: "termination", title: "14. Termination" },
  { id: "contact", title: "15. Contact" },
];

const DeveloperTerms = () => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="max-w-4xl mx-auto px-6 py-16">
        <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 transition-colors">
          <ArrowLeft size={16} />
          Back to Home
        </Link>

        <h1 className="text-4xl font-bold mb-2">Developer Agreement</h1>
        <p className="text-muted-foreground mb-8">Effective Date: August 6, 2026</p>

        <div className="bg-card border border-border rounded-lg p-6 mb-12">
          <h2 className="text-lg font-semibold mb-3">Table of Contents</h2>
          <ul className="space-y-1">
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="text-muted-foreground hover:text-accent transition-colors text-sm">
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <ReaderSurface>
        <div className="prose prose-invert max-w-none space-y-10 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:mb-4 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:mb-2 [&_p]:text-muted-foreground [&_p]:leading-relaxed [&_p]:mb-4 [&_ul]:text-muted-foreground [&_ul]:space-y-1 [&_ul]:list-disc [&_ul]:pl-6 [&_li]:leading-relaxed">

          <section id="overview">
            <h2>1. Overview</h2>
            <p>
              This Developer Agreement ("Agreement") governs your participation as a developer in the SUMMON Marketplace operated by Unstuck Labs LLC ("Company"). By applying to or joining the SUMMON Marketplace, you agree to the terms below, as well as the general <Link to="/terms" className="text-accent hover:underline">Terms of Service</Link>.
            </p>
            <p>
              You acknowledge that you are an <strong>independent contractor</strong> and not an employee, partner, agent, or joint venturer of Unstuck Labs LLC. Nothing in this Agreement creates an employment relationship. You are responsible for your own taxes, insurance, and business expenses.
            </p>
          </section>

          <section id="eligibility">
            <h2>2. Eligibility & Verification</h2>
            <p>To join the SUMMON Marketplace as a developer, you must:</p>
            <ul>
              <li>Be at least 18 years of age.</li>
              <li>Have the legal right to work as an independent contractor in your jurisdiction.</li>
              <li>Complete our verification process, which may include identity verification, portfolio review, technical assessment, and background checks.</li>
              <li>Maintain an active Stripe Connect account for payment processing.</li>
              <li>Provide accurate information about your skills, experience, and availability.</li>
            </ul>
            <p>We reserve the right to reject or revoke marketplace access at our discretion.</p>
          </section>

          <section id="service-standards">
            <h2>3. Service Standards</h2>
            <p>As a SUMMON Marketplace developer, you agree to:</p>
            <ul>
              <li>Respond to client messages within <strong>4 hours</strong> during your stated available hours.</li>
              <li>Provide accurate time and effort estimates before beginning work.</li>
              <li>Deliver work that meets the agreed-upon specifications and quality standards.</li>
              <li>Communicate proactively about delays, blockers, or scope changes.</li>
              <li>Follow SUMMON's code quality guidelines and best practices.</li>
              <li>Maintain a professional demeanor in all client interactions.</li>
            </ul>
          </section>

          <section id="tier-system">
            <h2>4. Tier System</h2>
            <p>The SUMMON Marketplace operates a three-tier developer system:</p>
            <ul>
              <li><strong>Verified:</strong> Entry-level tier. Developers who have passed initial verification and technical assessment. Access to standard marketplace listings.</li>
              <li><strong>Expert:</strong> Mid-level tier. Developers with a proven track record on the platform, consistently high client ratings (4.5+), and at least 20 completed sessions. Access to premium listings and priority matching.</li>
              <li><strong>Elite:</strong> Top-level tier. Developers with exceptional performance, 50+ completed sessions, 4.8+ rating, and demonstrated expertise. Access to exclusive high-value clients, featured placement, and highest credit rates.</li>
            </ul>
            <p>Tier advancement is evaluated quarterly. Developers may be demoted if their performance metrics fall below tier requirements.</p>
          </section>

          <section id="payment">
            <h2>5. Payment Terms</h2>
            <h3>Credits</h3>
            <p>Developer compensation is denominated in SUMMON credits. Credit rates vary by tier, project complexity, and session type. Rates are displayed to you before you accept any engagement.</p>
            <h3>Payouts</h3>
            <p>Payouts are processed <strong>weekly</strong> (every Friday) via Stripe Connect. The minimum payout threshold is 50 credits. Credits below the threshold roll over to the next payout cycle.</p>
            <h3>Stripe Connect</h3>
            <p>You must maintain an active Stripe Connect account in good standing. You are responsible for providing accurate banking and tax information to Stripe. Unstuck Labs is not responsible for payout delays caused by issues with your Stripe Connect account.</p>
            <h3>Taxes</h3>
            <p>As an independent contractor, you are solely responsible for all applicable taxes on your earnings. We may issue tax forms (e.g., 1099-NEC) as required by law.</p>
          </section>

          <section id="platform-fee">
            <h2>6. Platform Fee</h2>
            <p>
              SUMMON charges a <strong>20% platform commission</strong> on all marketplace transactions. This fee is deducted from the gross credit amount before your payout is calculated.
            </p>
            <p>
              For example, if a client pays 100 credits for a session, you receive 80 credits (minus the 20% platform fee). The platform fee covers marketplace infrastructure, client acquisition, payment processing, dispute resolution, and platform maintenance.
            </p>
            <p>
              We reserve the right to modify the platform fee with 30 days' written notice.
            </p>
          </section>

          <section id="no-show">
            <h2>7. No-Show Policy</h2>
            <p>Reliability is critical to the SUMMON Marketplace. The following no-show policy applies:</p>
            <ul>
              <li><strong>First no-show:</strong> Written warning and mandatory acknowledgment.</li>
              <li><strong>Second no-show:</strong> 7-day suspension from accepting new engagements and potential tier demotion.</li>
              <li><strong>Third no-show:</strong> Account suspension from the marketplace. Reinstatement is at our sole discretion and may require re-verification.</li>
            </ul>
            <p>
              A "no-show" is defined as failing to attend a scheduled session without providing at least 2 hours' advance notice, or abandoning an active engagement without communication. Legitimate emergencies with prompt communication are handled on a case-by-case basis.
            </p>
          </section>

          <section id="confidentiality">
            <h2>8. Confidentiality & NDA</h2>
            <p>
              By participating in the SUMMON Marketplace, you agree to the following confidentiality obligations, which constitute a non-disclosure agreement (NDA):
            </p>
            <ul>
              <li>You will treat all client code, business logic, designs, and project details as confidential information.</li>
              <li>You will not share, publish, or disclose client work to any third party without the client's explicit written consent.</li>
              <li>You will not use client code or business information for your own projects or for other clients.</li>
              <li>You will not retain copies of client code after the engagement ends, unless explicitly permitted.</li>
              <li>You will not use client work, non-public product plans, customer data, or business information to compete with, copy, or damage a client.</li>
              <li>These confidentiality obligations survive termination of this Agreement for a period of 2 years.</li>
            </ul>
          </section>

          <section id="ip">
            <h2>9. Intellectual Property</h2>
            <p>
              <strong>All deliverables created during a marketplace engagement are owned by the client.</strong> This includes code, designs, documentation, and any other work product created as part of the engagement.
            </p>
            <p>
              You retain the right to use general knowledge, skills, and techniques gained during engagements. You may reference the engagement in your portfolio (e.g., "Built an e-commerce platform") without disclosing confidential details, unless the client requests otherwise.
            </p>
            <p>
              Pre-existing intellectual property that you bring to an engagement remains your property. If you incorporate pre-existing IP into a deliverable, you grant the client a perpetual, non-exclusive license to use it as part of the delivered work.
            </p>
          </section>

          <section id="audit">
            <h2>10. Work Packs, Audit Logs & Verification</h2>
            <p>
              Each paid marketplace engagement may be connected to a SUMMON work pack. The work pack can include accepted scope, task records, session history, messages, approvals, repository references, payment events, dispute events, confidentiality acknowledgements, and intellectual property assignment records.
            </p>
            <p>
              You agree that SUMMON may maintain these records to verify work, protect clients, protect developers, process payments, investigate disputes, detect fraud, and preserve accountability. You also agree that engagement events may be recorded using cryptographic hashes, timestamps, or smart-contract verification receipts where the Platform supports them.
            </p>
            <p>
              Verification receipts are not permission to disclose private client information. You must not publish client code, credentials, project details, private messages, or business information unless the client gives explicit written consent.
            </p>
          </section>

          <section id="repo">
            <h2>11. Repository Access & Security</h2>
            <p>When working on a client project, you agree to:</p>
            <ul>
              <li>Use SUMMON-approved repository, fork, branch, pull request, or export workflows.</li>
              <li>Keep commits attributable to your own verified account and not impersonate another contributor.</li>
              <li>Request only the access needed for the engagement and respect revoked access immediately.</li>
              <li>Never copy, reuse, or retain client repositories outside the approved work flow.</li>
              <li>Never commit secrets, tokens, private keys, credentials, or client data unless explicitly instructed through a secure process.</li>
              <li>Return or delete local copies of client materials after completion when requested by the client or SUMMON.</li>
            </ul>
          </section>

          <section id="off-platform">
            <h2>12. Off-Platform Work</h2>
            <p>
              We understand that professional relationships develop naturally. SUMMON's policy on off-platform work is as follows:
            </p>
            <ul>
              <li><strong>Freelance work:</strong> You are permitted to accept work from SUMMON clients outside the platform. However, any work initiated through SUMMON must be completed and paid through the platform.</li>
              <li><strong>Full-time hire:</strong> If a client hires you as a full-time employee (directly or through their company), a one-time buyout fee of <strong>500 credits</strong> applies, payable by the hiring party. This fee acknowledges SUMMON's role in facilitating the connection.</li>
              <li><strong>Good faith:</strong> We ask that you not actively solicit clients to move off-platform during an active engagement. Doing so may result in account suspension.</li>
            </ul>
          </section>

          <section id="disputes">
            <h2>13. Dispute Resolution</h2>
            <p>In the event of a dispute between you and a client:</p>
            <ul>
              <li><strong>Step 1:</strong> Attempt to resolve the issue directly with the client through the Platform's messaging system.</li>
              <li><strong>Step 2:</strong> If unresolved within 48 hours, either party may escalate to SUMMON's dispute resolution team.</li>
              <li><strong>Step 3:</strong> Our team will review the engagement details, communications, and deliverables and issue a binding resolution within 5 business days.</li>
            </ul>
            <p>SUMMON's dispute resolution decisions are final for matters within the platform (credit allocations, ratings, account actions). For legal disputes beyond the platform's scope, the governing law provisions in our Terms of Service apply.</p>
          </section>

          <section id="termination">
            <h2>14. Termination</h2>
            <p>Either party may terminate this Agreement at any time:</p>
            <ul>
              <li><strong>By you:</strong> You may leave the marketplace at any time by completing all active engagements and notifying us. Pending payouts will be processed on the next regular payout cycle.</li>
              <li><strong>By us:</strong> We may suspend or remove you from the marketplace for violations of this Agreement, the Terms of Service, or the Acceptable Use Policy. We may also terminate access for inactivity (no engagements for 6+ months).</li>
            </ul>
            <p>Upon termination, your profile will be removed from the marketplace. Sections 8 (Confidentiality), 9 (Intellectual Property), 10 (Work Packs, Audit Logs & Verification), 11 (Repository Access & Security), and 6 (Platform Fee, for pending transactions) survive termination.</p>
          </section>

          <section id="contact">
            <h2>15. Contact</h2>
            <p>For questions about this Developer Agreement, contact us at:</p>
            <p>
              <strong>Unstuck Labs LLC</strong><br />
              Arlington, VA<br />
              Email: <a href="mailto:legal@unstucklabs.com" className="text-accent hover:underline">legal@unstucklabs.com</a>
            </p>
          </section>

        </div>
        </ReaderSurface>
      </div>
    </div>
  );
};

export default DeveloperTerms;
