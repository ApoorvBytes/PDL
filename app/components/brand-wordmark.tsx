import Link from "next/link";

export default function BrandWordmark({ href, className = "" }: { href: string; className?: string }) {
  return (
    <Link className={`wordmark ${className}`.trim()} href={href} aria-label="Product Design Launchpad home">
      <span className="wordmark-icon" aria-hidden="true" />
      <span className="wordmark-name">PRODUCT DESIGN<br />LAUNCHPAD</span>
    </Link>
  );
}
