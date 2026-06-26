import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return <section className="not-found"><span>404</span><p className="kicker">The flame wandered off</p><h1>This page has<br /><em>burned away.</em></h1><Link className="button button--dark" href="/">Return home <ArrowRight /></Link></section>;
}
