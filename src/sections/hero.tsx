import { HeroRole } from "@/components/hero-role";
import { SocialLinks } from "@/components/social-links";
import { heroConfig } from "@/config";

const Hero = () => {
  return (
    <section className="pt-14 md:pt-16">
      <header className="flex flex-col flex-wrap items-start gap-x-3 gap-y-2 min-[375px]:flex-row min-[375px]:items-center sm:gap-x-4">
        <h1 className="text-[1.625rem]/tight font-semibold tracking-tight text-foreground min-[480px]:text-3xl/tight sm:text-4xl/tight">
          {heroConfig.name}
        </h1>
        <HeroRole roles={heroConfig.roles} />
      </header>

      <p className="type-body mt-6 max-w-xl text-pretty">
        {heroConfig.description}
      </p>

      <div className="mt-7 sm:mt-8">
        <SocialLinks links={heroConfig.links} />
      </div>
    </section>
  );
};

export default Hero;
