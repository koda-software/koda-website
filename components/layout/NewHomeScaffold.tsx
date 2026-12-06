import Link from "next/link";
import ArrowRightIcon from "lucide-react/dist/esm/icons/arrow-right.mjs";
import type { ReactNode } from "react";
import type { NewHomeContent } from "@/content/types";
import { ArrivingSection } from "@/components/landing/ArrivingSection";
import { ExplainerVideo } from "@/components/landing/ExplainerVideo";
import { IntegrationsCarousel } from "@/components/landing/IntegrationsCarousel";
import { IconTextGrid } from "@/components/landing/LandingCards";
import { PillarStory } from "@/components/landing/pillars/PillarStory";
import {
  FinalCtaPanel,
  IndexNumber,
  LandingHero,
  LandingSection,
  landingShellClass,
  sectionDescriptionClass,
  sectionTitleClass,
  SectionIntro,
} from "@/components/landing/LandingPrimitives";
import { KodaSoftMarkAccent } from "@/components/landing/BrandMark";
import { Reveal } from "@/components/landing/Reveal";
import { SolutionScreenshotMock } from "@/components/landing/SolutionScreenshotMock";
import { Magnifier } from "@/components/layout/features/processes/Magnifier";
import { WorkflowTimeline } from "@/components/landing/WorkflowTimeline";
import { TwoTone } from "@/components/landing/TwoTone";
import { RecordDemo } from "./RecordDemo";

/**
 * Draft of the repositioned homepage (vault: website/homepage-repositioning-plan.md), rendered at
 * /new-homepage. Built from the same landing primitives as HomeScaffold so the two can be compared
 * side by side; the live homepage stays on HomeScaffold until this one is approved.
 */
type NewHomeScaffoldProps = {
  content: NewHomeContent;
  primaryHref: string;
  pricingHref: string;
  useCaseHref: string;
  recentArticles?: ReactNode;
};

function TextLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      className="group inline-flex items-center gap-2 text-[1.08rem] font-semibold text-[var(--color-blue)] transition-colors duration-150 hover:text-[var(--color-blue-deep)]"
      href={href}
    >
      <span className="border-b border-[rgba(56,182,255,0.34)] pb-0.5 transition-colors duration-150 group-hover:border-[rgba(20,112,184,0.55)]">{label}</span>
      <ArrowRightIcon className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" strokeWidth={1.8} />
    </Link>
  );
}

const darkBand = "bg-[var(--color-surface-dark)] [background-image:var(--gradient-hero)] px-[var(--page-gutter)] text-white";

export function NewHomeScaffold({ content, primaryHref, pricingHref, useCaseHref, recentArticles }: NewHomeScaffoldProps) {
  return (
    <>
      <LandingHero
        title={content.hero.title}
        description={content.hero.description}
        primaryCta={content.hero.primaryCta}
        primaryHref={primaryHref}
        secondaryCta={content.hero.secondaryCta}
        secondaryHref={pricingHref}
        support={content.hero.support}
      >
        <RecordDemo content={content.hero.recordDemo} />
      </LandingHero>

      {/* Is it my problem: the step after KSeF delivers the invoice. */}
      <ArrivingSection cut="card">
        <LandingSection>
          <Reveal>
            <SectionIntro title={content.problem.title} description={content.problem.description} split action={<TextLink href={content.problem.link.href} label={content.problem.link.label} />} />
          </Reveal>
          <ThreeCards items={content.problem.items} />
        </LandingSection>
      </ArrivingSection>

      {/* Does it work: the invoice workflow film. */}
      <ArrivingSection className="bg-[var(--color-mist)]" cut="card" id="film">
        <div className={`${landingShellClass} px-[var(--page-gutter)] py-[var(--section-y)]`}>
          <Reveal>
            <div className="mx-auto max-w-[900px] text-center">
              <h2 className={sectionTitleClass}><TwoTone text={content.video.title} /></h2>
              <p className={`${sectionDescriptionClass} mx-auto max-w-[760px]`}>{content.video.description}</p>
            </div>
          </Reveal>
          <Reveal className="mt-[clamp(2rem,4vw,3.2rem)]">
            <ExplainerVideo
              ariaLabel={content.video.ariaLabel}
              className="mx-auto w-full max-w-[72rem]"
              play={content.video.play}
              soundOff={content.video.soundOff}
              soundOn={content.video.soundOn}
              src={content.video.src}
            />
          </Reveal>
        </div>
      </ArrivingSection>

      {/* Can it grow: start with invoices, add processes in the same system. */}
      <ArrivingSection className={`${darkBand} py-[clamp(4rem,7vw,6rem)]`} cut="wipe">
        <div data-sink="none" className={`${landingShellClass} grid items-center gap-[clamp(2.75rem,5vw,5.75rem)] grid-cols-[minmax(0,1fr)_minmax(28rem,0.92fr)] max-[1200px]:grid-cols-1`}>
          <Reveal className="max-[1200px]:order-2 max-[809px]:hidden" from="left">
            <SolutionScreenshotMock className="relative h-auto w-full max-w-[64rem] select-none">
              <Magnifier image={{ alt: "", height: 840, src: "/hero/rule-editor-magnifier.webp", width: 840 }} placement={{ left: "74%", size: "40%", top: "46%" }} />
            </SolutionScreenshotMock>
          </Reveal>
          <div className="relative z-[1] max-[1200px]:order-1">
            <Reveal>
              <h2 data-arrive className={`${sectionTitleClass} text-white`}><TwoTone text={content.growth.title} /></h2>
              <p data-arrive className={`${sectionDescriptionClass} max-w-[38rem] text-white/82`}>{content.growth.description}</p>
            </Reveal>
            <ol className="mt-[clamp(1.8rem,3vw,2.5rem)] grid list-none gap-4 p-0">
              {content.growth.rungs.map((rung, index) => (
                <Reveal delay={index * 80} key={rung}>
                  <li className="grid grid-cols-[auto_1fr] items-center gap-4">
                    <IndexNumber index={index} invert />
                    <p className="m-0 text-[clamp(1rem,1.18vw,1.08rem)] font-display font-light leading-[1.5] text-white/86">{rung}</p>
                  </li>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>
      </ArrivingSection>

      <ArrivingSection cut="curtain">
        <LandingSection>
          <Reveal>
            <SectionIntro align="center" title={content.pillars.title} description={content.pillars.description} />
          </Reveal>
          <PillarStory items={content.pillars.items} stage={content.pillars.stage} />
        </LandingSection>
      </ArrivingSection>

      {/* AI as the reason implementation is fast, not as the headline. */}
      <ArrivingSection className="bg-[var(--color-mist)]" cut="slide">
        <LandingSection>
          <Reveal>
            <SectionIntro title={content.ai.title} description={content.ai.description} />
          </Reveal>
          <ThreeCards items={content.ai.items} />
          <Reveal className="mt-[clamp(2rem,4vw,3rem)] flex flex-wrap items-center justify-between gap-4">
            <p className="m-0 text-[clamp(1.2rem,1.8vw,1.5rem)] font-semibold tracking-[-0.03em] text-[var(--color-ink)]">{content.ai.closing}</p>
            <TextLink href={content.ai.link.href} label={content.ai.link.label} />
          </Reveal>
        </LandingSection>
      </ArrivingSection>

      {/* Why us: four gaps in named rivals. */}
      <ArrivingSection cut="open">
        <LandingSection>
          <Reveal>
            <SectionIntro title={content.why.title} description={content.why.description} />
          </Reveal>
          <IconTextGrid items={content.why.items} />
          <Reveal className="mt-[clamp(2rem,4vw,3rem)]">
            <p className="m-0 text-[0.9rem] font-semibold text-[var(--color-muted)]">{content.why.comparisonsLabel}</p>
            <ul className="mt-3 flex list-none flex-wrap gap-2 p-0">
              {content.why.comparisons.map((label) => (
                <li className="rounded-full border border-[rgba(11,17,22,0.12)] px-4 py-2 text-[0.92rem] text-[var(--color-ink-soft)]" key={label}>{label}</li>
              ))}
            </ul>
          </Reveal>
        </LandingSection>
      </ArrivingSection>

      {/* How do I start: the 30-day pilot. */}
      <ArrivingSection className={`${darkBand} py-[clamp(5rem,9vw,8rem)]`} cut="steps">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(56,182,255,0.42),rgba(56,182,255,0.38),transparent)]" aria-hidden="true" />
        <KodaSoftMarkAccent className="pointer-events-none absolute -right-28 top-10 h-[34rem] w-[34rem]" />
        <div className={`${landingShellClass} relative z-[1] grid items-start gap-[clamp(3rem,7vw,7rem)] grid-cols-[minmax(0,0.82fr)_minmax(26rem,1fr)] max-[980px]:grid-cols-1`}>
          <div className="sticky top-[clamp(6rem,14vh,9rem)] max-[980px]:static">
            <Reveal>
              <h2 className={`${sectionTitleClass} max-w-[720px] text-white`}><TwoTone text={content.pilot.title} /></h2>
              <p className={`${sectionDescriptionClass} max-w-[620px] text-white/70`}>{content.pilot.description}</p>
              <p className="mt-5 text-[1.05rem] font-semibold text-white/90">{content.pilot.note}</p>
              <Link className="action action-mist mt-7 w-fit" href={primaryHref}>
                {content.hero.primaryCta}
                <ArrowRightIcon className="h-4 w-4" strokeWidth={1.8} />
              </Link>
            </Reveal>
          </div>
          <WorkflowTimeline steps={content.pilot.steps} />
        </div>
      </ArrivingSection>

      {/* What does it cost. */}
      <ArrivingSection cut="slide" id="cennik">
        <LandingSection>
          <Reveal>
            <SectionIntro title={content.pricing.title} description={content.pricing.description} split action={<TextLink href={content.pricing.link.href} label={content.pricing.link.label} />} />
          </Reveal>
          <div className="mt-[clamp(2rem,4vw,3.25rem)] grid grid-cols-3 gap-px overflow-hidden rounded-[1.25rem] border border-[rgba(11,17,22,0.1)] bg-[rgba(11,17,22,0.1)] max-[900px]:grid-cols-1">
            {content.pricing.plans.map((plan, index) => (
              <Reveal className="h-full" delay={index * 90} key={plan.name}>
                <article className="flex h-full flex-col bg-[var(--color-paper)] p-[clamp(1.4rem,2.4vw,2rem)]">
                  <p className="m-0 text-[0.95rem] font-semibold text-[var(--color-muted)]">{plan.name}</p>
                  <p className="mb-3 mt-2 text-[clamp(2rem,3vw,2.6rem)] font-semibold leading-none tracking-[-0.04em] text-[var(--color-ink)]">{plan.price}</p>
                  <p className="m-0 text-[0.98rem] leading-[1.6] text-[var(--color-ink-soft)]">{plan.detail}</p>
                </article>
              </Reveal>
            ))}
          </div>
          <p className="mt-4 text-[0.95rem] text-[var(--color-muted)]">{content.pricing.note}</p>
        </LandingSection>
      </ArrivingSection>

      {/* Can I trust you, with no client logos yet. */}
      <ArrivingSection className="bg-[var(--color-mist)]" cut="card">
        <LandingSection>
          <Reveal>
            <SectionIntro title={content.trust.title} description={content.trust.description} />
          </Reveal>
          <IconTextGrid items={content.trust.items} />
          <Reveal className="mt-[clamp(2.4rem,5vw,3.5rem)]">
            <div className="flex flex-wrap items-center justify-between gap-6 rounded-[1.25rem] bg-[var(--color-surface-dark)] [background-image:var(--gradient-hero)] p-[clamp(1.5rem,3vw,2.5rem)] text-white">
              <div className="max-w-[44rem]">
                <h3 className="m-0 text-[clamp(1.3rem,2vw,1.7rem)] font-semibold tracking-[-0.03em]">{content.trust.invite.title}</h3>
                <p className="mb-0 mt-2 text-white/75">{content.trust.invite.description}</p>
              </div>
              <Link className="action action-mist w-fit" href={primaryHref}>
                {content.trust.invite.cta}
                <ArrowRightIcon className="h-4 w-4" strokeWidth={1.8} />
              </Link>
            </div>
          </Reveal>
        </LandingSection>
      </ArrivingSection>

      <ArrivingSection className="px-[var(--page-gutter)] py-[clamp(4.5rem,8vw,7rem)]" cut="slide">
        <div className={`${landingShellClass} relative z-[1]`}>
          <Reveal>
            <SectionIntro title={content.integrations.title} description={content.integrations.description} split action={<TextLink href={content.integrations.link.href} label={content.integrations.link.label} />} />
          </Reveal>
          <Reveal className="mt-[clamp(2rem,4vw,3.25rem)]">
            <div data-arrive>
              <IntegrationsCarousel fadeColor="var(--color-mist)" items={content.integrations.items} />
            </div>
          </Reveal>
        </div>
      </ArrivingSection>

      {/* Free tools: Polish compliance depth, and a way back from the tool traffic. */}
      <section className="px-[var(--page-gutter)] pb-[clamp(3rem,6vw,4.5rem)]">
        <div className={`${landingShellClass} grid items-center gap-6 border-t border-[rgba(11,17,22,0.09)] pt-[clamp(2rem,4vw,3rem)] grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] max-[900px]:grid-cols-1`}>
          <div>
            <h2 className="m-0 text-[clamp(1.4rem,2.2vw,1.9rem)] font-semibold tracking-[-0.03em] text-[var(--color-ink)]">{content.tools.title}</h2>
            <p className="mb-0 mt-2 text-[var(--color-muted)]">{content.tools.description}</p>
          </div>
          <ul className="flex list-none flex-wrap gap-2 p-0">
            {content.tools.links.map((tool) => (
              <li key={tool.href}>
                <Link className="inline-flex rounded-full border border-[rgba(11,17,22,0.14)] px-4 py-2 text-[0.95rem] font-medium text-[var(--color-ink)] transition-colors hover:border-[var(--color-blue)] hover:text-[var(--color-blue)]" href={tool.href}>
                  {tool.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {recentArticles}

      <ArrivingSection cut="open">
        <LandingSection className="my-[clamp(3rem,6vw,5.5rem)] pt-0">
          <Reveal>
            <div data-arrive>
              <FinalCtaPanel
                title={content.finalCta.title}
                description={content.finalCta.description}
                primaryCta={content.finalCta.primaryCta}
                primaryHref={primaryHref}
                secondaryCta={content.finalCta.secondaryCta}
                secondaryHref={useCaseHref}
              />
            </div>
          </Reveal>
        </LandingSection>
      </ArrivingSection>
    </>
  );
}

/** Three short cards in a row: the problem tiles and the AI points. */
function ThreeCards({ items }: { items: Array<{ title: string; description: string }> }) {
  return (
    <div className="mt-[clamp(2.2rem,4.5vw,3.5rem)] grid grid-cols-3 gap-x-[clamp(1.6rem,3vw,2.8rem)] gap-y-8 max-[900px]:grid-cols-1">
      {items.map((item, index) => (
        <Reveal className="h-full" delay={index * 100} key={item.title}>
          <article className="h-full">
            <div className="mb-4 flex items-center gap-3">
              <IndexNumber index={index} />
              <span aria-hidden="true" className="h-px flex-1 bg-[linear-gradient(90deg,rgba(56,182,255,0.35),rgba(11,17,22,0.08),transparent)]" />
            </div>
            <h3 className="m-0 text-[clamp(1.2rem,1.6vw,1.42rem)] font-semibold leading-[1.15] tracking-[-0.03em] text-[var(--color-ink)]">{item.title}</h3>
            <p className="mb-0 mt-3 text-[0.98rem] leading-[1.6] text-[var(--color-muted)]">{item.description}</p>
          </article>
        </Reveal>
      ))}
    </div>
  );
}
