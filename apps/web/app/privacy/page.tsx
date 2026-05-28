import Link from 'next/link';
import { Bot } from 'lucide-react';

export const metadata = {
  title: 'Privacy Policy — RAGChat',
  description: 'How RAGChat collects, uses, and protects your personal data.',
};

const EFFECTIVE_DATE = 'May 28, 2026';

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans">

      {/* Nav */}
      <header className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-xl border-b border-slate-200/60">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 text-slate-900 font-bold text-lg tracking-tight">
            <div className="bg-[#2A8E9E] text-white p-1.5 rounded-lg shadow-sm">
              <Bot size={18} strokeWidth={2.5} />
            </div>
            <span>RAGChat</span>
          </Link>
          <Link href="/" className="text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors">← Back to home</Link>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-3xl mx-auto px-6 py-16 sm:py-24">
        <div className="mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#2A8E9E] mb-3">Legal</p>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-3 tracking-tight">Privacy Policy</h1>
          <p className="text-sm text-slate-500">Effective date: <strong>{EFFECTIVE_DATE}</strong></p>
        </div>

        <div className="prose prose-slate prose-sm sm:prose-base max-w-none [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-slate-900 [&_h2]:mt-10 [&_h2]:mb-3 [&_p]:leading-7 [&_p]:text-slate-600 [&_ul]:text-slate-600 [&_li]:leading-7 [&_a]:text-[#2A8E9E] [&_a]:no-underline [&_a:hover]:underline">

          <p>
            RAGChat Inc. (&quot;RAGChat&quot;, &quot;we&quot;, &quot;us&quot;, or &quot;our&quot;) operates the RAGChat platform available at ragchat.app.
            This Privacy Policy explains what information we collect, how we use it, and what rights you have.
          </p>

          <h2>1. Information We Collect</h2>
          <p><strong>Account information:</strong> When you create an account we collect your name, email address, and password (hashed). If you sign in with Google we receive your name and email from Google.</p>
          <p><strong>Chatbot and document data:</strong> Documents, text, and links you upload to your knowledge base. These are stored and processed solely to power your chatbot.</p>
          <p><strong>Usage data:</strong> Conversation logs between end-users and your chatbot, token counts, timestamps, and feature usage metrics.</p>
          <p><strong>Payment information:</strong> Billing is handled by DodoPayments. We store a customer reference ID but never your full card number or CVV.</p>
          <p><strong>Technical data:</strong> IP addresses, browser type, operating system, referring URLs, and cookies for security and analytics.</p>

          <h2>2. How We Use Your Information</h2>
          <ul>
            <li>To provide, operate, and improve the RAGChat platform.</li>
            <li>To process payments and manage your subscription.</li>
            <li>To send transactional emails (account verification, billing receipts, password reset).</li>
            <li>To detect and prevent fraud, abuse, and security incidents.</li>
            <li>To produce anonymised, aggregated product analytics.</li>
          </ul>
          <p>We do <strong>not</strong> sell your personal data to third parties. We do not use your uploaded documents to train general AI models.</p>

          <h2>3. Data Sharing</h2>
          <p>We share data only with:</p>
          <ul>
            <li><strong>Infrastructure providers</strong> (e.g. cloud hosting, CDN) under data-processing agreements.</li>
            <li><strong>Google Gemini API</strong> — your chatbot queries are sent to Google's API to generate responses. Queries are not used to train Google's models per our API agreement.</li>
            <li><strong>DodoPayments</strong> — for payment processing.</li>
            <li><strong>Law enforcement</strong> — only if required by a valid legal order.</li>
          </ul>

          <h2>4. Data Retention</h2>
          <p>We retain your account data for as long as your account is active. Conversation logs are retained for 12 months and then automatically purged unless you request earlier deletion. Uploaded documents are deleted within 30 days after you remove them from your knowledge base.</p>

          <h2>5. Cookies</h2>
          <p>We use strictly necessary cookies for session authentication and CSRF protection. We do not use advertising cookies or fingerprinting.</p>

          <h2>6. Your Rights</h2>
          <p>Depending on your jurisdiction you may have the right to:</p>
          <ul>
            <li>Access the personal data we hold about you.</li>
            <li>Correct inaccurate data.</li>
            <li>Request deletion of your data (&quot;right to be forgotten&quot;).</li>
            <li>Data portability (export your data in a machine-readable format).</li>
            <li>Object to or restrict certain processing.</li>
          </ul>
          <p>To exercise any of these rights, email us at <a href="mailto:privacy@ragchat.app">privacy@ragchat.app</a>. We will respond within 30 days.</p>

          <h2>7. Security</h2>
          <p>We encrypt data in transit (TLS 1.2+) and at rest. Knowledge base embeddings are stored in an isolated per-organisation vector namespace. We conduct periodic security reviews and follow responsible disclosure practices.</p>

          <h2>8. Children&apos;s Privacy</h2>
          <p>RAGChat is not directed at children under 13. We do not knowingly collect personal data from children. If you believe a child has provided us with personal data, contact us and we will delete it.</p>

          <h2>9. Changes to This Policy</h2>
          <p>We may update this Privacy Policy from time to time. We will notify you by email or via an in-app banner at least 14 days before material changes take effect.</p>

          <h2>10. Contact</h2>
          <p>For privacy-related questions: <a href="mailto:privacy@ragchat.app">privacy@ragchat.app</a><br />RAGChat Inc., registered in Delaware, USA.</p>

        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-100 py-8">
        <div className="max-w-3xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400 font-medium">
          <span>© {new Date().getFullYear()} RAGChat Inc. All rights reserved.</span>
          <div className="flex gap-5">
            <Link href="/privacy" className="text-[#2A8E9E]">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-slate-600 transition-colors">Terms of Service</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
