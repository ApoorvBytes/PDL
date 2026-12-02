import Link from "next/link";

export default function StickyApplyBar({ durationDays, price, gstTreatment }: { durationDays: number; price: string; gstTreatment: string }) {
  const duration = durationDays === 30 ? "30 days" : `${durationDays} days`;
  return (
    <aside className="sticky-apply-bar" aria-label="Apply to Frontend Tech Pack">
      <div className="sticky-apply-fact"><span>COURSE</span><strong>Frontend Tech Pack</strong></div>
      <div className="sticky-apply-fact sticky-apply-duration"><span>DURATION</span><strong>{duration} · proposed</strong></div>
      <div className="sticky-apply-fact sticky-apply-fee"><span>STANDARD FEE</span><strong>{price} + GST</strong><small>{gstTreatment}</small></div>
      <Link href="/apply" className="sticky-apply-cta">Apply now <span aria-hidden="true">↗</span></Link>
    </aside>
  );
}
