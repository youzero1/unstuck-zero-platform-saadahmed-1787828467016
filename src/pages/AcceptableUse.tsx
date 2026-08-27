import { Link } from "@/lib/router-compat";
import { ArrowLeft } from "lucide-react";
import ReaderSurface from "@/components/reader/ReaderSurface";

const sections = [
  { id: "overview", title: "1. Overview" },
  { id: "prohibited-content", title: "2. Prohibited Content" },
  { id: "prohibited-behavior", title: "3. Prohibited Behavior" },
  { id: "ai-restrictions", title: "4. AI Usage Restrictions" },
  { id: "rate-limiting", title: "5. Rate Limiting & Fair Use" },
  { id: "reporting", title: "6. Reporting Violations" },
  { id: "enforcement", title: "7. Enforcement Actions" },
  { id: "contact", title: "8. Contact" },
];

const AcceptableUse = () => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="max-w-4xl mx-auto px-6 py-16">
        <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 transition-colors">
          <ArrowLeft size={16} />
          Back to Home
        </Link>

        <h1 className="text-4xl font-bold mb-2">Acceptable Use Policy</h1>
        <p className="text-muted-foreground mb-8">Effective Date: February 25, 2026</p>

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
              This Acceptable Use Policy ("AUP") outlines prohibited activities on the SUMMON platform (summon.dev), operated by Unstuck Labs LLC. This AUP supplements our <Link to="/terms" className="text-accent hover:underline">Terms of Service</Link> and applies to all users, including clients and developers.
            </p>
            <p>
              Violations of this AUP may result in content removal, account suspension, or permanent termination. We reserve the right to determine what constitutes a violation at our sole discretion.
            </p>
          </section>

          <section id="prohibited-content">
            <h2>2. Prohibited Content</h2>
            <p>You may not use SUMMON to create, store, host, or distribute:</p>
            <ul>
              <li><strong>Malware & Exploits:</strong> Viruses, worms, trojans, ransomware, spyware, adware, cryptominers, exploit kits, or any code designed to damage, disrupt, or gain unauthorized access to systems.</li>
              <li><strong>Illegal Content:</strong> Any content that violates applicable laws, including but not limited to content related to illegal drugs, weapons trafficking, human trafficking, or terrorism.</li>
              <li><strong>Harmful Content:</strong> Content that promotes violence, self-harm, harassment, discrimination, or hatred against individuals or groups based on protected characteristics.</li>
              <li><strong>Infringing Content:</strong> Content that infringes on copyrights, trademarks, patents, trade secrets, or other intellectual property rights of third parties.</li>
              <li><strong>Fraudulent Content:</strong> Phishing pages, scam websites, deceptive applications, or any content designed to defraud or mislead users.</li>
              <li><strong>CSAM:</strong> Any child sexual abuse material. We report such content to NCMEC and relevant law enforcement immediately.</li>
              <li><strong>Non-consensual Intimate Content:</strong> Intimate imagery shared without consent, including AI-generated intimate content of real people.</li>
            </ul>
          </section>

          <section id="prohibited-behavior">
            <h2>3. Prohibited Behavior</h2>
            <p>You may not engage in the following activities:</p>
            <ul>
              <li><strong>Abuse & Harassment:</strong> Threatening, bullying, doxxing, or harassing other users, developers, or SUMMON staff.</li>
              <li><strong>Scraping & Data Collection:</strong> Using automated tools to scrape, crawl, or extract data from the Platform without written authorization.</li>
              <li><strong>Reverse Engineering:</strong> Attempting to reverse-engineer, decompile, disassemble, or derive the source code of the Platform, its AI models, or proprietary algorithms.</li>
              <li><strong>Unauthorized Access:</strong> Attempting to access accounts, systems, or data that you are not authorized to access, including other users' projects or admin interfaces.</li>
              <li><strong>Service Disruption:</strong> Actions intended to disrupt, degrade, or overload the Platform, including denial-of-service attacks or resource exhaustion.</li>
              <li><strong>Account Abuse:</strong> Creating multiple accounts to circumvent limits, bans, or restrictions. Selling or transferring accounts.</li>
              <li><strong>Impersonation:</strong> Impersonating SUMMON staff, other users, or any person or entity.</li>
              <li><strong>Spam:</strong> Sending unsolicited messages, promotional content, or repetitive communications through the Platform.</li>
            </ul>
          </section>

          <section id="ai-restrictions">
            <h2>4. AI Usage Restrictions</h2>
            <p>When using SUMMON's AI-powered features, you may not:</p>
            <ul>
              <li>Generate code intended to exploit vulnerabilities, create malware, or facilitate cyberattacks.</li>
              <li>Attempt to extract or reconstruct the underlying AI model weights, training data, or system prompts.</li>
              <li>Use AI features to generate content that violates the Prohibited Content section above.</li>
              <li>Systematically probe the AI system to find and exploit weaknesses or bypass safety measures ("jailbreaking").</li>
              <li>Use AI-generated outputs to mislead others about the origin or authorship of code in contexts where disclosure is required.</li>
              <li>Automate AI interactions at scale without prior authorization (see Rate Limiting below).</li>
            </ul>
          </section>

          <section id="rate-limiting">
            <h2>5. Rate Limiting & Fair Use</h2>
            <p>To ensure fair access for all users, SUMMON implements rate limits on Platform features:</p>
            <ul>
              <li>AI generation requests are subject to per-minute and per-hour limits based on your plan tier.</li>
              <li>API calls (where available) are rate-limited per account.</li>
              <li>Excessive usage that degrades the experience for other users may result in temporary throttling.</li>
            </ul>
            <p>Specific rate limits are documented in our developer documentation and may be updated as the Platform evolves. Attempts to circumvent rate limits (e.g., through multiple accounts or proxy rotation) are a violation of this AUP.</p>
          </section>

          <section id="reporting">
            <h2>6. Reporting Violations</h2>
            <p>If you encounter content or behavior that violates this AUP, please report it to us:</p>
            <ul>
              <li><strong>In-platform:</strong> Use the "Report" button available on projects, profiles, and messages.</li>
              <li><strong>Email:</strong> Send details to <a href="mailto:abuse@unstucklabs.com" className="text-accent hover:underline">abuse@unstucklabs.com</a>.</li>
            </ul>
            <p>Please include as much detail as possible, including URLs, screenshots, and descriptions of the violation. All reports are reviewed within 48 hours. We do not disclose the identity of reporters.</p>
          </section>

          <section id="enforcement">
            <h2>7. Enforcement Actions</h2>
            <p>Violations of this AUP may result in one or more of the following actions, at our sole discretion:</p>
            <ul>
              <li><strong>Warning:</strong> A written notice requiring you to cease the violating activity.</li>
              <li><strong>Content Removal:</strong> Removal of offending projects, code, or content.</li>
              <li><strong>Feature Restriction:</strong> Temporary or permanent restriction of specific features (e.g., AI access, marketplace participation).</li>
              <li><strong>Account Suspension:</strong> Temporary suspension of your account for a defined period.</li>
              <li><strong>Account Termination:</strong> Permanent termination of your account and forfeiture of credits.</li>
              <li><strong>Legal Action:</strong> Referral to law enforcement or pursuit of legal remedies where appropriate.</li>
            </ul>
            <p>The severity of enforcement depends on the nature of the violation, whether it is a first or repeat offense, and the potential harm to other users or the Platform.</p>
          </section>

          <section id="contact">
            <h2>8. Contact</h2>
            <p>For questions about this Acceptable Use Policy, contact us at:</p>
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

export default AcceptableUse;
