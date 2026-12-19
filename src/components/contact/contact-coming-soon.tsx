import { GetInTouchCopy } from "@/components/contact/get-in-touch-copy";
import { PageIntro } from "@/components/page-intro";

export function ContactComingSoon() {
  return (
    <PageIntro title="Get in touch">
      <GetInTouchCopy className="t-stagger-line t-stagger-line--2 mt-3.5" />
    </PageIntro>
  );
}
