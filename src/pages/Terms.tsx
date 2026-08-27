import { Link } from "@/lib/router-compat";
import { ArrowLeft } from "lucide-react";
import ReaderSurface from "@/components/reader/ReaderSurface";

const sections = [
  { id: "acceptance", title: "1. Acceptance of Terms" },
  { id: "eligibility", title: "2. Eligibility" },
  { id: "accounts", title: "3. Account Registration & Security" },
  { id: "platform", title: "4. Platform Description" },
  { id: "credits", title: "5. Credits, Billing & Refunds" },
  { id: "content", title: "6. User Content & Intellectual Property" },
  { id: "badge", title: "7. \"Built with SUMMON\" Badge" },
  { id: "marketplace", title: "8. Developer Marketplace" },
  { id: "work-packs", title: "9. Work Packs, Audit Logs & Verification" },
  { id: "prohibited", title: "10. Prohibited Uses" },
  { id: "disclaimers", title: "11. Disclaimers" },
  { id: "liability", title: "12. Limitation of Liability" },
  { id: "termination", title: "13. Termination" },
  { id: "governing-law", title: "14. Governing Law" },
  { id: "changes", title: "15. Changes to Terms" },
  { id: "contact", title: "16. Contact" },
];

const Terms = () => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="max-w-4xl mx-auto px-6 py-16">
        <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 transition-colors">
          <ArrowLeft size={16} />
          Back to Home
        </Link>

        <h1 className="text-4xl font-bold mb-2">Terms of Service</h1>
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

          <section id="acceptance">
            <h2>1. Acceptance of Terms</h2>
            <p>
              Welcome to SUMMON ("Platform"), operated by Unstuck Labs LLC ("Company," "we," "us," or "our"), located in Arlington, Virginia. By accessing or using summon.dev and any related services, you agree to be bound by these Terms of Service ("Terms"). If you do not agree, do not use the Platform.
            </p>
            <p>
              These Terms constitute a legally binding agreement between you and Unstuck Labs LLC. Your continued use of the Platform after any modifications to these Terms constitutes acceptance of those changes.
            </p>
          </section>

          <section id="eligibility">
            <h2>2. Eligibility</h2>
            <p>
              You must be at least 13 years of age to use SUMMON. If you are between 13 and 18 years old, you may only use the Platform with the consent and supervision of a parent or legal guardian who agrees to be bound by these Terms. By using the Platform, you represent and warrant that you meet these eligibility requirements.
            </p>
          </section>

          <section id="accounts">
            <h2>3. Account Registration & Security</h2>
            <p>
              To access certain features, you must create an account. You agree to:
            </p>
            <ul>
              <li>Provide accurate, current, and complete information during registration.</li>
              <li>Maintain the security of your password and account credentials.</li>
              <li>Promptly notify us of any unauthorized use of your account.</li>
              <li>Accept responsibility for all activities that occur under your account.</li>
            </ul>
            <p>
              We reserve the right to suspend or terminate accounts that violate these Terms or that we reasonably believe have been compromised.
            </p>
          </section>

          <section id="platform">
            <h2>4. Platform Description</h2>
            <p>
              SUMMON is an AI-powered development platform that provides:
            </p>
            <ul>
              <li><strong>AI Code Builder:</strong> An intelligent code generation and development environment powered by artificial intelligence that helps users build software applications.</li>
              <li><strong>Developer Marketplace:</strong> A marketplace connecting users with vetted, professional developers for custom development work, code review, debugging, and other technical services.</li>
              <li><strong>Templates & Challenges:</strong> Pre-built project templates and coding challenges to help users learn and build faster.</li>
            </ul>
            <p>
              The Platform is provided on an "as available" basis and features may change, be updated, or be discontinued at our discretion.
            </p>
          </section>

          <section id="credits">
            <h2>5. Credits, Billing & Refunds</h2>
            <h3>Credits System</h3>
            <p>
              SUMMON operates on a credits-based system. Credits are used to access AI features, hire developers, and utilize premium Platform services. Credits are non-transferable and have no cash value outside the Platform.
            </p>
            <h3>Billing</h3>
            <p>
              Payments are processed through Stripe. By purchasing credits or subscribing to a plan, you authorize us to charge your payment method. All prices are in US Dollars unless otherwise stated. You are responsible for any applicable taxes.
            </p>
            <h3>Refunds</h3>
            <p>
              Unused credits may be refunded within 14 days of purchase, provided they have not been partially consumed. For developer marketplace services, refund eligibility is determined on a case-by-case basis. Disputes regarding developer work quality will be handled through our dispute resolution process. We reserve the right to deny refund requests that we determine are fraudulent or abusive.
            </p>
          </section>

          <section id="content">
            <h2>6. User Content & Intellectual Property</h2>
            <h3>Your Content</h3>
            <p>
              You retain all ownership rights to the code, projects, and other content you create using SUMMON ("User Content"). We do not claim ownership of your User Content.
            </p>
            <h3>License to SUMMON</h3>
            <p>
              By using the Platform, you grant Unstuck Labs a non-exclusive, worldwide, royalty-free license to host, display, reproduce, and distribute your User Content solely for the purpose of operating and improving the Platform. This includes displaying project showcases, thumbnails, and descriptions in public-facing areas of the Platform (e.g., template galleries, featured projects).
            </p>
            <h3>AI-Generated Code</h3>
            <p>
              Code generated by SUMMON's AI tools is provided to you without restriction. You are free to use, modify, and distribute AI-generated code. However, AI-generated code is provided "as-is" and you are responsible for reviewing, testing, and ensuring its suitability for your purposes.
            </p>
            <h3>SUMMON IP</h3>
            <p>
              All rights, title, and interest in the Platform itself-including its design, branding, AI models, algorithms, and underlying technology-remain the exclusive property of Unstuck Labs LLC.
            </p>
          </section>

          <section id="badge">
            <h2>7. "Built with SUMMON" Badge</h2>
            <p>
              Projects created on the free tier of SUMMON will display a "Built with SUMMON" badge or watermark. This badge must remain visible and unaltered on free-tier projects.
            </p>
            <p>
              Users on paid plans may remove the "Built with SUMMON" badge from their projects. Removing or obscuring the badge on free-tier projects is a violation of these Terms and may result in account suspension.
            </p>
          </section>

          <section id="marketplace">
            <h2>8. Developer Marketplace</h2>
            <h3>Independent Contractors</h3>
            <p>
              Developers available through the SUMMON Marketplace are independent contractors, not employees, agents, or representatives of Unstuck Labs LLC. We do not control the manner or method by which developers perform their work.
            </p>
            <h3>Platform Role</h3>
            <p>
              SUMMON acts as a platform facilitating connections between clients and developers. While we vet developers, provide quality assurance tools, maintain engagement records, and may help resolve disputes, developers are independent contractors.
            </p>
            <h3>Developer Terms</h3>
            <p>
              Developers are subject to the separate <Link to="/terms/developer" className="text-accent hover:underline">Developer Agreement</Link>. Clients engaging developers agree to the marketplace terms, including our dispute resolution process and payment policies.
            </p>
          </section>

          <section id="work-packs">
            <h2>9. Work Packs, Audit Logs & Verification</h2>
            <p>
              When you engage a developer through SUMMON, the Platform may create a work pack connected to the client, developer, project, scope, payments, repository activity, approvals, and related engagement events. The work pack is intended to create a clear record of who accepted what work, when it was accepted, what was delivered, and how payment was handled.
            </p>
            <p>
              Work packs may include confidentiality obligations, non-disclosure terms, intellectual property assignment terms, paid-work records, task scope, milestone approvals, commit or pull request references, dispute records, and verification receipts. Engagement-specific terms may supplement these Terms and the Developer Agreement.
            </p>
            <p>
              SUMMON may generate cryptographic hashes, timestamps, or smart-contract verification receipts for certain work pack events. These verification records are designed to prove that an event or agreement existed without publicly exposing private source code, business logic, credentials, client messages, or payment details.
            </p>
            <p>
              The Platform record is an operational and evidentiary tool. It does not guarantee that disputes, intellectual property misuse, data loss, or damages cannot occur. You remain responsible for reviewing code, managing secrets, approving repository access, and using appropriate legal counsel for your specific circumstances.
            </p>
          </section>

          <section id="prohibited">
            <h2>10. Prohibited Uses</h2>
            <p>
              You agree not to use the Platform to:
            </p>
            <ul>
              <li>Violate any applicable law or regulation.</li>
              <li>Create malware, viruses, or other harmful software.</li>
              <li>Generate content that is illegal, defamatory, or infringes on third-party rights.</li>
              <li>Attempt to reverse-engineer, decompile, or disassemble any part of the Platform.</li>
              <li>Scrape, crawl, or use automated means to access the Platform without authorization.</li>
              <li>Interfere with or disrupt the Platform's infrastructure or other users' access.</li>
              <li>Impersonate any person or entity or misrepresent your affiliation.</li>
              <li>Use the Platform to compete directly with SUMMON without written consent.</li>
            </ul>
            <p>
              For a complete list, see our <Link to="/acceptable-use" className="text-accent hover:underline">Acceptable Use Policy</Link>.
            </p>
          </section>

          <section id="disclaimers">
            <h2>11. Disclaimers</h2>
            <p>
              THE PLATFORM IS PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND, WHETHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT.
            </p>
            <p>
              WE DO NOT WARRANT THAT: (A) THE PLATFORM WILL BE UNINTERRUPTED, SECURE, OR ERROR-FREE; (B) AI-GENERATED CODE WILL BE ACCURATE, COMPLETE, OR FREE OF BUGS; (C) DEVELOPERS IN THE MARKETPLACE WILL MEET YOUR SPECIFIC REQUIREMENTS; OR (D) ANY DEFECTS WILL BE CORRECTED.
            </p>
          </section>

          <section id="liability">
            <h2>12. Limitation of Liability</h2>
            <p>
              TO THE MAXIMUM EXTENT PERMITTED BY LAW, UNSTUCK LABS LLC AND ITS OFFICERS, DIRECTORS, EMPLOYEES, AND AGENTS SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR ANY LOSS OF PROFITS, REVENUE, DATA, OR USE, ARISING OUT OF OR RELATED TO YOUR USE OF THE PLATFORM.
            </p>
            <p>
              OUR TOTAL AGGREGATE LIABILITY FOR ALL CLAIMS RELATED TO THE PLATFORM SHALL NOT EXCEED THE GREATER OF (A) THE AMOUNT YOU PAID TO US IN THE 12 MONTHS PRECEDING THE CLAIM, OR (B) ONE HUNDRED US DOLLARS ($100).
            </p>
          </section>

          <section id="termination">
            <h2>13. Termination</h2>
            <p>
              We may suspend or terminate your account at any time for any reason, including but not limited to violation of these Terms. Upon termination:
            </p>
            <ul>
              <li>Your right to access the Platform ceases immediately.</li>
              <li>We may delete your account data after a reasonable retention period (typically 30 days).</li>
              <li>You may request an export of your User Content prior to termination.</li>
              <li>Unused credits are forfeited unless a refund is required by applicable law.</li>
            </ul>
            <p>
              You may terminate your account at any time by contacting us or using the account deletion feature in your settings.
            </p>
          </section>

          <section id="governing-law">
            <h2>14. Governing Law</h2>
            <p>
              These Terms shall be governed by and construed in accordance with the laws of the Commonwealth of Virginia, without regard to its conflict of law provisions. Any disputes arising under these Terms shall be resolved exclusively in the state or federal courts located in Arlington County, Virginia.
            </p>
            <p>
              You agree to waive any right to a jury trial in connection with any action or litigation arising under these Terms.
            </p>
          </section>

          <section id="changes">
            <h2>15. Changes to Terms</h2>
            <p>
              We may update these Terms from time to time. We will notify you of material changes by posting the updated Terms on the Platform and updating the "Effective Date" above. Your continued use of the Platform after changes are posted constitutes acceptance of the revised Terms.
            </p>
          </section>

          <section id="contact">
            <h2>16. Contact</h2>
            <p>
              If you have any questions about these Terms, please contact us at:
            </p>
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

export default Terms;
