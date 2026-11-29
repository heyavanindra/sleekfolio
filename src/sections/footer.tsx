import { GetInTouchCopy } from "@/components/contact/get-in-touch-copy";
import { footerConfig } from "@/config";

export default function Footer() {
  return (
    <footer id="contact" className="mt-20 scroll-mt-20 pb-28 sm:pb-32 md:mt-24">
      <div className="mb-8 flex min-w-0 items-center gap-4">
        <h2 className="type-section-label shrink-0">
          {footerConfig.section.label}
        </h2>
        <div className="h-px flex-1 bg-border" />
      </div>

      <GetInTouchCopy className="mt-4" />

      <p className="type-caption mt-12">{footerConfig.copyright}</p>
    </footer>
  );
}
