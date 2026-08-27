import { Link } from "@/lib/router-compat";
import { ArrowLeft } from "lucide-react";
import ReaderSurface from "@/components/reader/ReaderSurface";

const sections = [
  { id: "info-collected", title: "1. Information We Collect" },
  { id: "how-used", title: "2. How We Use Your Information" },
  { id: "ai-processing", title: "3. AI Processing Disclosure" },
  { id: "third-party", title: "4. Third-Party Services" },
  { id: "audit-verification", title: "5. Audit Logs & Verification Records" },
  { id: "cookies", title: "6. Cookies & Tracking" },
  { id: "retention", title: "7. Data Retention" },
  { id: "security", title: "8. Security" },
  { id: "user-rights", title: "9. Your Rights" },
  { id: "children", title: "10. Children's Privacy" },
  { id: "california", title: "11. California Privacy Rights (CCPA)" },
  { id: "gdpr", title: "12. European Privacy Rights (GDPR)" },
  { id: "changes", title: "13. Changes to This Policy" },
  { id: "contact", title: "14. Contact" },
];

const Privacy = () => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="max-w-4xl mx-auto px-6 py-16">
        <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 transition-colors">
          <ArrowLeft size={16} />
          Back to Home
        </Link>

        <h1 className="text-4xl font-bold mb-2">Privacy Policy</h1>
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

          <section id="info-collected">
            <h2>1. Information We Collect</h2>
            <h3>Account Information</h3>
            <p>When you create an account, we collect your name, email address, profile picture, and authentication credentials (including via third-party login providers such as GitHub or Google).</p>
            <h3>Usage Data</h3>
            <p>We automatically collect information about how you use the Platform, including pages visited, features used, session duration, browser type, device information, IP address, and referring URLs.</p>
            <h3>Code & Projects</h3>
            <p>We store the code, project files, configurations, and related content you create or upload to the Platform. This is necessary to provide our AI code building and hosting services.</p>
            <h3>Marketplace Work Records</h3>
            <p>For developer engagements, we collect work pack records such as accepted scope, task status, session history, messages, approval events, payment status, dispute events, repository references, and developer-client interaction metadata.</p>
            <h3>Repository Integration Data</h3>
            <p>When you connect GitHub or another code host, we may collect repository names, branch names, fork references, commit references, pull request references, permission scopes, and related metadata needed to operate the integration. We request only the access needed for the features you choose to use.</p>
            <h3>Payment Information</h3>
            <p>Payment details (credit card numbers, billing addresses) are collected and processed by our payment processor, Stripe. We do not store full payment card details on our servers.</p>
            <h3>Communications</h3>
            <p>We collect messages sent through our Platform's communication features, including chat messages between clients and developers, support requests, and feedback.</p>
          </section>

          <section id="how-used">
            <h2>2. How We Use Your Information</h2>
            <p>We use the information we collect to:</p>
            <ul>
              <li>Provide, maintain, and improve the Platform and its features.</li>
              <li>Process transactions and manage your account.</li>
              <li>Power AI code generation and assistance features.</li>
              <li>Match clients with developers in the marketplace.</li>
              <li>Send you transactional communications (receipts, account updates, security alerts).</li>
              <li>Send marketing communications (with your consent; you can opt out at any time).</li>
              <li>Detect, prevent, and address fraud, abuse, and security issues.</li>
              <li>Analyze usage patterns to improve the Platform experience.</li>
              <li>Comply with legal obligations.</li>
            </ul>
          </section>

          <section id="ai-processing">
            <h2>3. AI Processing Disclosure</h2>
            <p>
              <strong>Important:</strong> When you use SUMMON's AI features, your code and project context are sent to third-party AI providers for processing. Currently, our primary AI provider is <strong>Anthropic</strong> (Claude). We may also use other AI providers.
            </p>
            <p>Key details about AI processing:</p>
            <ul>
              <li>Code snippets and project context are transmitted to AI providers to generate responses.</li>
              <li>We send the minimum context necessary to provide useful AI assistance.</li>
              <li>AI providers are contractually prohibited from using your data to train their models (where such agreements are available).</li>
              <li>AI-generated outputs may not be unique and similar outputs may be generated for other users.</li>
              <li>We recommend not including sensitive secrets, API keys, or credentials in code processed by AI features.</li>
            </ul>
          </section>

          <section id="third-party">
            <h2>4. Third-Party Services</h2>
            <p>We use the following third-party services that may process your data:</p>
            <ul>
              <li><strong>Supabase:</strong> Database hosting, authentication, and real-time services.</li>
              <li><strong>Vercel:</strong> Platform hosting and deployment infrastructure.</li>
              <li><strong>Stripe:</strong> Payment processing and billing management.</li>
              <li><strong>GitHub:</strong> Authentication, code repository integration.</li>
              <li><strong>Anthropic:</strong> AI model provider for code generation features.</li>
            </ul>
            <p>Each third-party service operates under its own privacy policy. We encourage you to review their policies.</p>
          </section>

          <section id="audit-verification">
            <h2>5. Audit Logs & Verification Records</h2>
            <p>
              SUMMON maintains audit logs to support marketplace trust, security, dispute review, fraud prevention, payment review, and project accountability. These logs may connect a developer, client, project, work pack, repository event, approval, and payment event.
            </p>
            <p>
              For some engagement events, SUMMON may create cryptographic hashes, timestamps, or smart-contract verification receipts. These records are designed to verify that a private event or agreement existed without publishing the underlying private code, messages, payment details, or client business information.
            </p>
            <p>
              Public verification records may include limited metadata such as a timestamp, hash, transaction identifier, or status. They should not include raw source code, secrets, private messages, full payment details, or sensitive project content.
            </p>
          </section>

          <section id="cookies">
            <h2>6. Cookies & Tracking</h2>
            <p>We use cookies and similar technologies to:</p>
            <ul>
              <li>Maintain your session and authentication state.</li>
              <li>Remember your preferences and settings.</li>
              <li>Analyze Platform usage and performance.</li>
              <li>Provide relevant content and features.</li>
            </ul>
            <p>You can control cookies through your browser settings. Disabling cookies may affect Platform functionality.</p>
          </section>

          <section id="retention">
            <h2>7. Data Retention</h2>
            <p>We retain your data for as long as your account is active or as needed to provide services. Specifically:</p>
            <ul>
              <li><strong>Account data:</strong> Retained until you delete your account.</li>
              <li><strong>Project data:</strong> Retained until you delete the project or your account.</li>
              <li><strong>Usage logs:</strong> Retained for up to 24 months.</li>
              <li><strong>Payment records:</strong> Retained for 7 years as required by tax and financial regulations.</li>
              <li><strong>Marketplace work records:</strong> Retained for up to 7 years where needed for payment, dispute, fraud prevention, tax, legal, or audit purposes.</li>
              <li><strong>Verification records:</strong> Cryptographic hashes, timestamps, or smart-contract receipts may persist because blockchain or distributed ledger records may not be deletable.</li>
              <li><strong>AI interaction logs:</strong> Retained for up to 90 days for debugging and service improvement, then anonymized or deleted.</li>
            </ul>
            <p>After account deletion, we will remove your personal data within 30 days, except where retention is required by law.</p>
          </section>

          <section id="security">
            <h2>8. Security</h2>
            <p>We implement industry-standard security measures to protect your data, including:</p>
            <ul>
              <li>Encryption of data in transit (TLS) and at rest.</li>
              <li>Regular security audits and vulnerability assessments.</li>
              <li>Access controls and authentication for internal systems.</li>
              <li>Incident response procedures.</li>
            </ul>
            <p>No method of transmission over the Internet is 100% secure. While we strive to protect your data, we cannot guarantee absolute security.</p>
          </section>

          <section id="user-rights">
            <h2>9. Your Rights</h2>
            <p>You have the right to:</p>
            <ul>
              <li><strong>Access:</strong> Request a copy of the personal data we hold about you.</li>
              <li><strong>Correction:</strong> Request correction of inaccurate personal data.</li>
              <li><strong>Deletion:</strong> Request deletion of your personal data and account.</li>
              <li><strong>Export:</strong> Request a portable copy of your data (including project code).</li>
              <li><strong>Opt-out:</strong> Unsubscribe from marketing communications at any time.</li>
            </ul>
            <p>To exercise these rights, contact us at <a href="mailto:privacy@unstucklabs.com" className="text-accent hover:underline">privacy@unstucklabs.com</a>. We will respond within 30 days.</p>
          </section>

          <section id="children">
            <h2>10. Children's Privacy</h2>
            <p>SUMMON is available to users aged 13 and older. We do not knowingly collect personal information from children under 13. If we learn that we have collected data from a child under 13, we will promptly delete that information. If you believe a child under 13 has provided us with personal data, please contact us at <a href="mailto:privacy@unstucklabs.com" className="text-accent hover:underline">privacy@unstucklabs.com</a>.</p>
          </section>

          <section id="california">
            <h2>11. California Privacy Rights (CCPA)</h2>
            <p>If you are a California resident, you have the right to:</p>
            <ul>
              <li>Know what personal information we collect and how it is used.</li>
              <li>Request deletion of your personal information.</li>
              <li>Opt out of the sale of personal information. <strong>We do not sell your personal information.</strong></li>
              <li>Non-discrimination for exercising your privacy rights.</li>
            </ul>
            <p>To submit a request, email <a href="mailto:privacy@unstucklabs.com" className="text-accent hover:underline">privacy@unstucklabs.com</a> with "CCPA Request" in the subject line.</p>
          </section>

          <section id="gdpr">
            <h2>12. European Privacy Rights (GDPR)</h2>
            <p>If you are located in the European Economic Area (EEA), United Kingdom, or Switzerland, you have additional rights under the GDPR, including:</p>
            <ul>
              <li>Right to access, rectification, erasure, and data portability.</li>
              <li>Right to restrict or object to processing.</li>
              <li>Right to withdraw consent at any time.</li>
              <li>Right to lodge a complaint with your local data protection authority.</li>
            </ul>
            <p>Our legal basis for processing your data includes: performance of a contract (providing the Platform), legitimate interests (improving our services, security), and consent (marketing communications).</p>
          </section>

          <section id="changes">
            <h2>13. Changes to This Policy</h2>
            <p>We may update this Privacy Policy from time to time. We will notify you of material changes by posting the updated policy on the Platform and updating the effective date. We encourage you to review this policy periodically.</p>
          </section>

          <section id="contact">
            <h2>14. Contact</h2>
            <p>For questions or concerns about this Privacy Policy or our data practices, contact us at:</p>
            <p>
              <strong>Unstuck Labs LLC</strong><br />
              Arlington, VA<br />
              Email: <a href="mailto:privacy@unstucklabs.com" className="text-accent hover:underline">privacy@unstucklabs.com</a>
            </p>
          </section>

        </div>
        </ReaderSurface>
      </div>
    </div>
  );
};

export default Privacy;
