'use client';

import { ArrowLeft, ArrowRight, ArrowUpRight, CalendarDays, Check, Copy, Crown, ImagePlus, Loader2, ShieldCheck, Users, X, Zap } from 'lucide-react';
import Image from 'next/image';
import { useState, type FormEvent } from 'react';

import { BookingCalendar } from '@/components/partner/booking-calendar';
import { GCASH } from '@/lib/booking/gcash';
import { BUDGETS, DECISION, SERVICES, SIZES, STARTS, type LeadAnswers } from '@/lib/booking/lead-score';

type Contact = { fullName: string; email: string; phone: string; company: string };
type Result = { tier: 'ceo' | 'sales'; leadId: string } | { tier: 'nurture' };

const QUESTIONS: { key: keyof LeadAnswers; title: string; options: readonly string[] }[] = [
  { key: 'service', title: 'Which service do you need?', options: SERVICES },
  { key: 'companySize', title: "What's your company size?", options: SIZES },
  { key: 'budget', title: "What's your budget range?", options: BUDGETS },
  { key: 'start', title: 'When do you want to start?', options: STARTS },
  { key: 'decisionMaker', title: 'Are you the decision-maker?', options: DECISION },
];

const INPUT =
  'w-full rounded-xl border border-black/15 bg-white px-4 py-3 text-[15px] text-ink placeholder:text-black/35 focus:border-gold-deep focus:outline-none focus:ring-2 focus:ring-gold/40';
const LABEL = 'mb-1.5 block text-[11px] font-medium tracking-[0.2em] text-black/55 uppercase';

export function BookACallFlow() {
  const [path, setPath] = useState<'ceo' | 'sales' | null>(null);
  const [paymentRef, setPaymentRef] = useState('');
  const [proof, setProof] = useState<string | null>(null);
  const [proofBusy, setProofBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Partial<LeadAnswers>>({});
  const [contact, setContact] = useState<Contact>({ fullName: '', email: '', phone: '', company: '' });
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  // CEO: payment → contact. Sales team: 5 questions → contact.
  const total = path === 'ceo' ? 2 : QUESTIONS.length + 1;
  const onContact = step === total - 1;
  const onPayment = path === 'ceo' && step === 0;
  const q = path === 'sales' ? QUESTIONS[step] : undefined;

  function next() {
    setError(null);
    setFieldErrors({});
    if (q && !answers[q.key]) return setError('Pick one to continue.');
    if (onPayment && !proof) {
      setFieldErrors({ proof: 'Upload your payment screenshot' });
      return setError('Upload a screenshot of your GCash payment to continue.');
    }
    if (onPayment && paymentRef.trim().length < 6) {
      setFieldErrors({ paymentRef: 'Enter the GCash reference number' });
      return setError('Enter your GCash reference number to continue.');
    }
    setStep((s) => s + 1);
  }

  // Shrink the screenshot in the browser (max 1600px JPEG) so the upload stays small.
  async function pickProof(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith('image/')) return setFieldErrors({ proof: 'Choose an image file' });
    setProofBusy(true);
    setFieldErrors({});
    try {
      const url = URL.createObjectURL(file);
      const img = await new Promise<HTMLImageElement>((ok, bad) => {
        const i = new window.Image();
        i.onload = () => ok(i);
        i.onerror = bad;
        i.src = url;
      });
      const k = Math.min(1, 1600 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      setProof(c.toDataURL('image/jpeg', 0.85));
    } catch {
      setFieldErrors({ proof: 'Could not read that image. Try another.' });
    } finally {
      setProofBusy(false);
    }
  }

  function back() {
    setError(null);
    setFieldErrors({});
    if (step === 0) return setPath(null);
    setStep((s) => s - 1);
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!onContact) return next();
    setSubmitting(true);
    setError(null);
    setFieldErrors({});
    try {
      const res = await fetch('/api/book-a-call', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path, ...(path === 'ceo' ? { paymentRef, paymentProof: proof } : answers), ...contact, _hp: String(new FormData(e.currentTarget).get('_hp') ?? '') }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        const errs: Record<string, string> = {};
        for (const i of json.issues ?? []) errs[String(i.path[0])] = i.message;
        setFieldErrors(errs);
        if (errs.paymentRef) setStep(0);
        setError(json.error ?? 'Something went wrong. Please try again.');
        return;
      }
      setResult(json as Result);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setError('Could not reach our servers. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (result?.tier === 'nurture') {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-black/5 bg-white p-8 text-center shadow-[0_30px_60px_-30px_rgba(0,0,0,0.25)] md:p-12">
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-gold/15 text-gold-deep">
          <Check className="size-6" />
        </span>
        <h2 className="mt-5 font-display text-3xl">Thanks, {contact.fullName.split(' ')[0]}.</h2>
        <p className="mt-3 text-[16px] leading-relaxed text-black/60">
          We sent a thank-you to <strong className="text-ink">{contact.email}</strong>. Our team will look over your details and follow up with ideas
          and next steps that fit where you are right now.
        </p>
      </div>
    );
  }

  if (result) {
    return (
      <div>
        <div className="text-center">
          <p className="text-[11px] font-medium tracking-[0.3em] text-gold-deep uppercase">{result.tier === 'ceo' ? 'Reference saved' : 'You\u2019re a fit'}</p>
          <h2 className="mt-3 font-display text-3xl md:text-4xl">
            {result.tier === 'ceo' ? 'Book a call with our CEO' : 'Book a call with our team'}
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-[16px] text-black/60">Pick a time below. The Google Meet link goes straight to your inbox.</p>
        </div>
        <div className="booking-light mt-10">
          <BookingCalendar
            mode="book"
            leadId={result.leadId}
            prefill={{ fullName: contact.fullName, email: contact.email, phone: contact.phone }}
          />
        </div>
      </div>
    );
  }

  if (!path) {
    return (
      <div className="relative">
        <div className="relative max-w-xl">
          <p className="text-[11px] font-semibold tracking-[0.35em] text-ink uppercase">Book a meeting</p>
          <h1 className="mt-2 font-display text-[34px] leading-[1.02] font-bold tracking-tight text-ink sm:text-[42px] lg:text-[clamp(40px,6.2vh,56px)]">
            Let&rsquo;s Talk About
            <br />
            Your <span className="bg-gold px-2">Business.</span>
          </h1>
          <p className="mt-3 max-w-md text-[15px] leading-relaxed text-black/65 md:text-[16px] [@media(max-height:760px)]:mt-2">
            Choose the right session and connect with the team that fits your goals.
          </p>
          <span aria-hidden className="mt-3 block h-1.5 w-16 rounded-full bg-gold" />
        </div>

        <div className="relative mx-auto mt-6 grid max-w-4xl gap-4 text-left sm:grid-cols-2 md:gap-6 lg:mt-[3vh]">
          {(
            [
              {
                id: 'sales',
                Icon: Users,
                tag: 'Complimentary · 30 min',
                title: 'Book with our Sales Team',
                body: 'Get quick answers, explore your options, and find a time that works for your schedule.',
                points: ['Tailored to your goals', 'Google Meet invite by email'],
              },
              {
                id: 'ceo',
                Icon: Crown,
                tag: 'Premium',
                title: 'Book with our CEO',
                body: 'A one-on-one strategy session with our CEO. Secure your slot via GCash, then pick a time.',
                points: ['Direct access to the CEO', 'Priority scheduling'],
              },
            ] as const
          ).map(({ id, Icon, tag, title, body, points }) => {
            const dark = id === 'ceo';
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setPath(id);
                  setStep(0);
                  setError(null);
                }}
                className={`group relative flex flex-col overflow-hidden rounded-[22px] p-5 transition duration-300 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/60 md:p-7 [@media(max-height:760px)]:md:p-5 ${
                  dark
                    ? 'bg-[#141414] text-white shadow-[0_40px_80px_-40px_rgba(0,0,0,0.7)]'
                    : 'border border-black/[0.06] bg-white text-ink shadow-[0_30px_60px_-35px_rgba(0,0,0,0.25)]'
                }`}
              >
                {/* yellow corner swoosh */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute right-0 bottom-0 h-24 w-20 bg-[linear-gradient(135deg,#ffd84d,#e9b10f)] [clip-path:polygon(100%_0,100%_100%,0_100%,35%_85%,75%_55%)]"
                />
                <span
                  aria-hidden
                  className="pointer-events-none absolute right-0 bottom-0 h-16 w-28 bg-gold/45 [clip-path:polygon(100%_20%,100%_100%,0_100%,55%_75%)]"
                />
                <span className="relative flex items-center justify-center gap-4">
                  <span className={`grid size-11 shrink-0 place-items-center rounded-full ${dark ? 'bg-gold/15 text-gold' : 'bg-gold/20 text-gold-deep'}`}>
                    <Icon className="size-5" strokeWidth={1.75} />
                  </span>
                  <span className={`text-[11px] font-semibold tracking-[0.24em] uppercase ${dark ? 'text-gold' : 'text-gold-deep'}`}>{tag}</span>
                </span>
                <span className="relative mt-4 text-center font-display text-[24px] leading-tight font-bold md:text-[27px]">{title}</span>
                <span className={`relative mt-2 text-center text-[14px] leading-relaxed md:text-[15px] ${dark ? 'text-white/70' : 'text-black/60'}`}>{body}</span>
                <span className={`relative mt-4 space-y-2 border-t pt-4 [@media(max-height:760px)]:mt-3 [@media(max-height:760px)]:pt-3 ${dark ? 'border-white/10' : 'border-black/[0.07]'}`}>
                  {points.map((pt) => (
                    <span key={pt} className={`flex items-center gap-3 text-[14px] md:text-[15px] ${dark ? 'text-white/90' : 'text-ink'}`}>
                      <Check className="size-4 text-gold" strokeWidth={2.25} />
                      {pt}
                    </span>
                  ))}
                </span>
                <span
                  className={`relative mx-auto mt-5 inline-flex w-[88%] items-center justify-center gap-2 rounded-full px-6 py-3 text-[15px] font-semibold md:mt-6 [@media(max-height:760px)]:mt-4 transition duration-300 ${
                    dark ? 'bg-gold text-ink group-hover:bg-[#ffd84d]' : 'bg-ink text-white group-hover:bg-black'
                  }`}
                >
                  Book Now
                  <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative mx-auto mt-14 hidden max-w-5xl gap-6 sm:grid sm:grid-cols-3 sm:divide-x sm:divide-black/10 lg:mt-[9vh] [@media(max-height:760px)]:sm:hidden">
          {(
            [
              { Icon: CalendarDays, title: 'Flexible Scheduling', body: 'Pick a time that works for you.' },
              { Icon: Zap, title: 'Focused & Relevant', body: 'Get the answers you need, faster.' },
              { Icon: ShieldCheck, title: 'Trusted by Businesses', body: 'A partner for marketing, advertising, and growth.' },
            ] as const
          ).map(({ Icon, title, body }) => (
            <div key={title} className="flex items-start gap-4 sm:px-6">
              <Icon className="size-7 shrink-0 text-gold" strokeWidth={1.5} />
              <div>
                <p className="text-[15px] font-semibold text-ink">{title}</p>
                <p className="mt-0.5 text-[13px] text-black/55">{body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className={`mx-auto ${onPayment ? 'max-w-3xl' : 'max-w-2xl'}`}>
      <div className="h-1 w-full overflow-hidden rounded-full bg-black/10">
        <div className="h-full bg-gold-deep transition-all duration-500" style={{ width: `${((step + 1) / total) * 100}%` }} />
      </div>
      <p className={`text-center text-[11px] tracking-[0.3em] text-black/45 uppercase ${onPayment ? 'mt-2.5' : 'mt-4'}`}>
        Step {String(step + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
      </p>

      <div className="mt-4 rounded-3xl border border-black/5 bg-white shadow-[0_30px_60px_-30px_rgba(0,0,0,0.25)]">
        <div className={onPayment ? 'p-5 md:px-8 md:py-6' : 'p-6 md:p-10'}>
          {onPayment ? (
            <div>
              <div className="text-center">
                <p className="flex items-center justify-center gap-3 text-[10.5px] font-medium tracking-[0.3em] text-gold-deep uppercase">
                  <span aria-hidden className="h-px w-6 bg-gold-deep/50" />
                  CEO strategy session
                  <span aria-hidden className="h-px w-6 bg-gold-deep/50" />
                </p>
                <h2 className="mt-2 font-display text-[26px] leading-tight md:text-[30px]">Secure your session</h2>
              </div>

              <div className="mt-5 grid gap-4 md:grid-cols-[200px_1fr]">
                {/* QR pass */}
                <div className="relative overflow-hidden rounded-[20px] border border-gold/25 bg-[linear-gradient(160deg,#1b1914_0%,#0e0e0f_75%)] p-4 text-center text-white shadow-[0_30px_60px_-35px_rgba(0,0,0,0.7)]">
                  <span aria-hidden className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-gold/70 to-transparent" />
                  <p className="text-[10px] tracking-[0.3em] text-gold uppercase">Scan to pay</p>
                  <div className="relative mx-auto mt-3 aspect-square w-full max-w-[160px] rounded-xl bg-white">
                    <Image src={GCASH.qrSrc} alt="GCash QR code" fill sizes="160px" className="object-contain p-2" />
                  </div>
                  <p className="mt-3 text-[11.5px] text-white/50">Open GCash › Pay QR</p>
                </div>

                {/* details */}
                <div className="flex flex-col rounded-[20px] border border-black/[0.07] bg-[#fcfaf5] px-5 py-4">
                  <p className="text-[10.5px] tracking-[0.24em] text-black/45 uppercase">Amount due</p>
                  <p className="mt-1 font-display text-[34px] leading-none text-ink">{GCASH.amount}</p>
                  <dl className="mt-3 divide-y divide-black/[0.07] border-y border-black/[0.07] text-[14px]">
                    <div className="flex items-center justify-between gap-3 py-2.5">
                      <dt className="whitespace-nowrap text-black/50">GCash number</dt>
                      <dd className="flex items-center gap-2 whitespace-nowrap font-medium tracking-wide text-ink">
                        {GCASH.number}
                        <button
                          type="button"
                          onClick={() => {
                            void navigator.clipboard?.writeText(GCASH.number.replace(/\s/g, '')).then(() => {
                              setCopied(true);
                              setTimeout(() => setCopied(false), 1600);
                            });
                          }}
                          className="inline-flex items-center gap-1 rounded-full border border-black/10 bg-white px-2.5 py-1 text-[11px] font-medium tracking-[0.12em] text-black/60 uppercase transition hover:border-gold-deep hover:text-gold-deep"
                        >
                          {copied ? <Check className="size-3" /> : <Copy className="size-3" />}
                          {copied ? 'Copied' : 'Copy'}
                        </button>
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-3 py-2.5">
                      <dt className="text-black/50">Account name</dt>
                      <dd className="font-medium text-ink">{GCASH.name}</dd>
                    </div>
                  </dl>
                  <ol className="mt-3 space-y-1.5 text-[13px] text-black/60">
                    {['Scan the QR or send to the number', 'Pay the exact amount', 'Upload the receipt and enter the reference'].map((t, i) => (
                      <li key={t} className="flex items-center gap-3">
                        <span className="grid size-5 shrink-0 place-items-center rounded-full bg-ink text-[10px] font-semibold text-white">{i + 1}</span>
                        {t}
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              <div className="mt-4">
                <span className={LABEL}>Payment screenshot</span>
                {proof ? (
                  <div className="relative flex items-center gap-4 rounded-2xl border border-black/10 bg-[#f7f5ef] p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={proof} alt="Payment screenshot" className="h-20 w-auto rounded-lg border border-black/10 object-contain" />
                    <span className="flex items-center gap-1.5 text-[13px] text-black/70">
                      <Check className="size-4 text-gold-deep" strokeWidth={2} /> Screenshot added
                    </span>
                    <button
                      type="button"
                      onClick={() => setProof(null)}
                      aria-label="Remove screenshot"
                      className="ml-auto grid size-8 place-items-center rounded-full border border-black/10 bg-white text-black/55 transition hover:text-black"
                    >
                      <X className="size-4" />
                    </button>
                  </div>
                ) : (
                  <label className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed border-black/20 bg-[#f7f5ef] px-4 py-6 text-center transition hover:border-gold">
                    {proofBusy ? <Loader2 className="size-5 animate-spin text-gold-deep" /> : <ImagePlus className="size-5 text-gold-deep" strokeWidth={1.75} />}
                    <span className="text-[13px] font-medium text-black/75">Upload your GCash receipt</span>
                    <span className="text-[11px] text-black/45">PNG or JPG screenshot</span>
                    <input type="file" accept="image/*" className="sr-only" onChange={(e) => pickProof(e.target.files?.[0])} />
                  </label>
                )}
                {fieldErrors.proof ? <span className="mt-1 block text-xs text-red-600">{fieldErrors.proof}</span> : null}
              </div>

              <label className="mt-4 block">
                <span className={LABEL}>GCash reference number</span>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="e.g. 1234 567 890123"
                  value={paymentRef}
                  onChange={(e) => setPaymentRef(e.target.value)}
                  className={`${INPUT} text-[16px] tracking-[0.08em]`}
                />
                {fieldErrors.paymentRef ? <span className="mt-1 block text-xs text-red-600">{fieldErrors.paymentRef}</span> : null}
              </label>
              <p className="mt-2 flex items-start gap-2 text-[12px] leading-relaxed text-black/45">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-gold-deep" strokeWidth={1.75} />
                Every payment is verified before your session.
              </p>
            </div>
          ) : q ? (
            <fieldset>
              <legend className="w-full text-center font-display text-2xl md:text-3xl">{q.title}</legend>
              <div className="mt-7 grid gap-3">
                {q.options.map((opt) => {
                  const on = answers[q.key] === opt;
                  return (
                    <label
                      key={opt}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3.5 text-[15px] transition ${
                        on ? 'border-gold-deep bg-gold/10' : 'border-black/12 hover:border-black/30'
                      }`}
                    >
                      <input
                        type="radio"
                        name={q.key}
                        value={opt}
                        checked={on}
                        onChange={() => {
                          setAnswers((a) => ({ ...a, [q.key]: opt }));
                          setError(null);
                        }}
                        className="size-4 accent-[#b8902a]"
                      />
                      {opt}
                    </label>
                  );
                })}
              </div>
            </fieldset>
          ) : (
            <div>
              <h2 className="text-center font-display text-2xl md:text-3xl">Where should we send the details?</h2>
              <div className="mt-7 grid gap-4 sm:grid-cols-2">
                {(
                  [
                    ['fullName', 'Full name', 'text', 'name', true],
                    ['email', 'Email', 'email', 'email', true],
                    ['phone', 'Phone', 'tel', 'tel', false],
                    ['company', 'Company', 'text', 'organization', false],
                  ] as const
                ).map(([key, label, type, auto, required]) => (
                  <label key={key} className="block">
                    <span className={LABEL}>
                      {label}
                      {required ? '' : ' (optional)'}
                    </span>
                    <input
                      type={type}
                      autoComplete={auto}
                      required={required}
                      value={contact[key]}
                      onChange={(e) => setContact((c) => ({ ...c, [key]: e.target.value }))}
                      className={INPUT}
                    />
                    {fieldErrors[key] ? <span className="mt-1 block text-xs text-red-600">{fieldErrors[key]}</span> : null}
                  </label>
                ))}
              </div>
              <input type="text" name="_hp" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
            </div>
          )}
          {error ? <p className="mt-5 text-center text-sm text-red-600">{error}</p> : null}
        </div>

        <div className="flex items-center justify-between border-t border-black/5 px-6 py-4 md:px-10">
          <button
            type="button"
            onClick={back}
            className="inline-flex items-center gap-2 text-[12px] tracking-[0.2em] text-black/55 uppercase transition hover:text-ink"
          >
            <ArrowLeft className="size-4" /> Previous
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-lg bg-ink px-6 py-3 text-[12px] font-semibold tracking-[0.2em] text-white uppercase transition hover:bg-black/80 disabled:opacity-60"
          >
            {submitting ? <Loader2 className="size-4 animate-spin" /> : null}
            {onContact ? 'Continue' : 'Next'}
            {!submitting ? <ArrowRight className="size-4" /> : null}
          </button>
        </div>
      </div>
    </form>
  );
}
