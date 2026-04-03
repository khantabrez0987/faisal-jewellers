import { ContactForm } from '@/components/ContactForm';

export default function ContactPage() {
  return (
    <div>
      <div className="mb-16 rounded-[2rem] border border-[color:var(--line)] bg-[color:var(--panel)] px-8 py-10 shadow-[0_18px_40px_rgba(31,24,16,0.08)]">
        <span className="text-sm font-semibold uppercase tracking-[0.28em] text-[color:var(--accent-strong)]">
          Contact
        </span>
        <h1 className="mt-3 text-5xl font-black text-[color:var(--ink)] md:text-6xl">
          Talk to the team behind your next piece.
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-[color:var(--muted)]">
          Questions about ring sizing, custom work, gifting, or shipping? Send a
          message and we typically reply within one business day.
        </p>
      </div>

      <div className="mb-12 grid gap-12 md:grid-cols-2">
        <div>
          <h2 className="mb-8 text-3xl font-black text-[color:var(--ink)]">Reach out</h2>

          <div className="space-y-6">
            <div className="rounded-[2rem] border border-[color:var(--line)] bg-[color:var(--panel)] p-8 shadow-[0_18px_40px_rgba(31,24,16,0.08)]">
              <div className="flex items-start gap-4">
                <span className="text-4xl">✉</span>
                <div className="flex-1">
                  <h3 className="mb-2 text-lg font-black text-[color:var(--ink)]">Email</h3>
                  <p className="mb-3 font-semibold text-[color:var(--muted)]">hello@faisaljewellers.com</p>
                  <a
                    href="mailto:hello@faisaljewellers.com"
                    className="inline-block rounded-full bg-[color:var(--ink)] px-4 py-2 text-sm font-bold uppercase tracking-[0.14em] text-white hover:-translate-y-0.5 hover:bg-[color:var(--accent-strong)]"
                  >
                    Send Email
                  </a>
                </div>
              </div>
            </div>

            <div className="rounded-[2rem] border border-[color:var(--line)] bg-[color:var(--panel)] p-8 shadow-[0_18px_40px_rgba(31,24,16,0.08)]">
              <div className="flex items-start gap-4">
                <span className="text-4xl">⌁</span>
                <div className="flex-1">
                  <h3 className="mb-2 text-lg font-black text-[color:var(--ink)]">Phone</h3>
                  <p className="mb-3 font-semibold text-[color:var(--muted)]">+1 (800) 555-0148</p>
                  <a
                    href="tel:+18005550148"
                    className="inline-block rounded-full bg-[color:var(--ink)] px-4 py-2 text-sm font-bold uppercase tracking-[0.14em] text-white hover:-translate-y-0.5 hover:bg-[color:var(--accent-strong)]"
                  >
                    Call Us
                  </a>
                </div>
              </div>
            </div>

            <div className="rounded-[2rem] border border-[color:var(--line)] bg-[color:var(--panel)] p-8 shadow-[0_18px_40px_rgba(31,24,16,0.08)]">
              <div className="flex items-start gap-4">
                <span className="text-4xl">◷</span>
                <div className="flex-1">
                  <h3 className="mb-3 text-lg font-black text-[color:var(--ink)]">Business Hours</h3>
                  <p className="space-y-2 text-sm text-[color:var(--muted)]">
                    <span className="block">
                      <strong className="text-[color:var(--ink)]">Monday - Friday:</strong> 9:00 AM - 6:00 PM EST
                    </span>
                    <span className="block">
                      <strong className="text-[color:var(--ink)]">Saturday:</strong> 10:00 AM - 3:00 PM EST
                    </span>
                    <span className="block">
                      <strong className="text-[color:var(--ink)]">Sunday:</strong> Closed
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-[2rem] border border-[color:var(--line)] bg-[color:var(--panel)] p-10 shadow-[0_18px_40px_rgba(31,24,16,0.08)]">
          <h2 className="mb-8 text-3xl font-black text-[color:var(--ink)]">Send us a message</h2>
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
