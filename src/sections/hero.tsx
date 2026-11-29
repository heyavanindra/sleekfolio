import { SocialLinks } from "@/components/social-links";
import { TextReveal } from "@/components/text-reveal";
import { heroConfig } from "@/config";

const Hero = () => {
  return (
    <TextReveal as="section" className="pt-14 md:pt-16">
      <p className="t-stagger-line t-stagger-line--1 type-page-title font-extrabold! max-w-full wrap-break-words text-pretty">
        {heroConfig.name}
      </p>

      <h1 className="t-stagger-line t-stagger-line--2 type-body-lg mt-6 max-w-3xl wrap-break-word text-pretty">
        {heroConfig.headline}
      </h1>

      <p className="t-stagger-line t-stagger-line--3 type-body mt-6 max-w-xl text-pretty">
        {heroConfig.description}
      </p>
      {/* 
      <div className="mt-7 flex flex-wrap gap-x-4 gap-y-2">
        <Link href="/#work" className="portfolio-link">
          View work
        </Link>
        <Link href="/#experience" className="portfolio-link">
          Experience
        </Link>
        <Link href="/#contact" className="portfolio-link">
          Contact
        </Link>
      </div> */}

      <div className="t-stagger-line t-stagger-line--4 mt-8">
        <SocialLinks links={heroConfig.links} />
      </div>
    </TextReveal>
  );
};

export default Hero;
