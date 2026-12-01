import { ContactForm } from "@/components/contact-form";

const services = [
  { title: "Website redesign", text: "Fast, mobile-first sites that show your work and turn visitors into enquiries." },
  { title: "Lead capture", text: "Forms and flows that collect every enquiry in one place, never lost in an inbox." },
  { title: "Automation", text: "Instant notifications and replies so no lead waits and nothing is done by hand." },
  { title: "Client portals", text: "Secure spaces where customers share documents and track their jobs." },
  { title: "Quotation tools", text: "Professional quotes generated in minutes instead of hours." },
  { title: "CRM dashboards", text: "One clear view of customers, open jobs and where each lead stands." },
];

const steps = [
  { n: "1", title: "You send an enquiry", text: "Tell us what you need using the form below." },
  { n: "2", title: "We confirm straight away", text: "You get an email acknowledging your enquiry within moments." },
  { n: "3", title: "We follow up personally", text: "A real person reviews your request and replies with next steps." },
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="sticky top-0 z-10 border-b border-slate-200/70 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <a href="#top" className="flex items-center gap-2 font-semibold">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white" aria-hidden="true">
              T
            </span>
            Techsphere
          </a>
          <a
            href="#contact"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500"
          >
            Get in touch
          </a>
        </div>
      </header>

      <main id="top" className="flex-1">
        <section className="relative overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 -z-10 h-72 bg-gradient-to-b from-indigo-50 to-transparent dark:from-indigo-950/40"
          />
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
            <p className="mb-4 inline-block rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-300">
              Software and automation for small businesses
            </p>
            <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl">
              Never lose a customer enquiry again.
            </h1>
            <p className="mt-6 max-w-2xl text-lg text-slate-600 dark:text-slate-300">
              We build websites and automations that capture every enquiry, notify you instantly and keep your
              customers informed, so you can focus on the work.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a
                href="#contact"
                className="rounded-lg bg-indigo-600 px-6 py-3 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500"
              >
                Request a quote
              </a>
              <a
                href="#services"
                className="rounded-lg border border-slate-300 px-6 py-3 text-center text-sm font-semibold transition hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-900"
              >
                See what we do
              </a>
            </div>
          </div>
        </section>

        <section id="services" className="border-t border-slate-200 bg-slate-50 py-20 dark:border-slate-800 dark:bg-slate-900/40">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-3xl font-bold tracking-tight">What we do</h2>
            <p className="mt-3 max-w-2xl text-slate-600 dark:text-slate-300">
              Practical tools that save time and win work.
            </p>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((service) => (
                <div
                  key={service.title}
                  className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                >
                  <h3 className="font-semibold">{service.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{service.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-3xl font-bold tracking-tight">How it works</h2>
            <ol className="mt-10 grid gap-8 sm:grid-cols-3">
              {steps.map((step) => (
                <li key={step.n} className="flex gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold text-white">
                    {step.n}
                  </span>
                  <div>
                    <h3 className="font-semibold">{step.title}</h3>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="contact" className="border-t border-slate-200 bg-slate-50 py-20 dark:border-slate-800 dark:bg-slate-900/40">
          <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <h2 className="text-3xl font-bold tracking-tight">Tell us what you need</h2>
              <p className="mt-3 text-slate-600 dark:text-slate-300">
                Send an enquiry and we will confirm by email right away, then follow up personally.
              </p>
            </div>
            <div className="lg:col-span-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
                <ContactForm />
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 py-8 text-center text-sm text-slate-500 dark:border-slate-800">
        <p>
          &copy; Techsphere. Demo site built with SmartLead. Your details are only used to respond to your enquiry.
        </p>
      </footer>
    </div>
  );
}
