import Image from "next/image";
import Link from "next/link";
import ArrowRightIcon from "lucide-react/dist/esm/icons/arrow-right.mjs";
import BadgeCheckIcon from "lucide-react/dist/esm/icons/badge-check.mjs";
import BriefcaseIcon from "lucide-react/dist/esm/icons/briefcase-business.mjs";
import CalculatorIcon from "lucide-react/dist/esm/icons/calculator.mjs";
import ClockAlertIcon from "lucide-react/dist/esm/icons/clock-alert.mjs";
import CopyIcon from "lucide-react/dist/esm/icons/copy.mjs";
import MailIcon from "lucide-react/dist/esm/icons/mail.mjs";
import UserXIcon from "lucide-react/dist/esm/icons/user-round-x.mjs";
import CheckIcon from "lucide-react/dist/esm/icons/check.mjs";
import FileDownIcon from "lucide-react/dist/esm/icons/file-down.mjs";
import PenLineIcon from "lucide-react/dist/esm/icons/pen-line.mjs";
import PlugIcon from "lucide-react/dist/esm/icons/plug.mjs";
import ScanTextIcon from "lucide-react/dist/esm/icons/scan-text.mjs";
import SlidersIcon from "lucide-react/dist/esm/icons/sliders-horizontal.mjs";
import UserCheckIcon from "lucide-react/dist/esm/icons/user-check.mjs";
import XIcon from "lucide-react/dist/esm/icons/x.mjs";
import { Pinned } from "@/components/blog/Pinned";
import { BrowserFrame } from "@/components/landing/BrowserFrame";
import { ExplainerVideo } from "@/components/landing/ExplainerVideo";
import { FinalCtaPanel, IndexNumber, LandingSection, PageHero } from "@/components/landing/LandingPrimitives";
import { TwoTone } from "@/components/landing/TwoTone";
import type { UseCaseFact, UseCaseIcon, UseCaseLink, UseCasePageContent, UseCaseParagraph, UseCaseShot, UseCasesIndexContent } from "@/content/types";
import { useCasesBasePath } from "@/lib/i18n/use-cases";
import { FeatureFaqSection, ScreenshotPlaceholder, shellClass } from "./FeaturePageSections";
import { OperoBand } from "./OperoBand";
import { StepProgress } from "./StepProgress";
import { ToolLinkGrid } from "./ToolPage";
import { toolBodyClass, toolShellClass } from "./toolPrimitives";

/**
 * The use-case pages share one layout: the same sections in the same order, so a reader who has
 * seen the invoice page knows where to look on the contracts page. A section a page has nothing
 * to say in is left out of its content and simply does not render.
 */

const sectionClass = `${shellClass} py-[clamp(4rem,8vw,7rem)]`;
// The headings carry whole search phrases, so they run long; a size below the feature pages' display titles keeps them to two lines.
const titleClass = "m-0 max-w-[56rem] text-balance text-[clamp(1.8rem,3.1vw,2.7rem)] leading-[1.1] tracking-[-0.035em] text-[var(--color-ink)]";
// For a heading that shares its row with a card, where the full section title would wrap to four lines.
const subtitleClass = "m-0 text-balance text-[clamp(1.5rem,2.4vw,2.05rem)] leading-[1.15] tracking-[-0.03em] text-[var(--color-ink)]";
const bodyClass = "m-0 max-w-[46rem] text-[1.04rem] leading-[1.72] text-[var(--color-muted)]";
const linkClass = "text-[var(--color-blue)] underline underline-offset-4 hover:text-[var(--color-blue-deep)]";
const darkBodyClass = "m-0 max-w-[46rem] text-[1.04rem] leading-[1.72] text-white/72";
const darkLinkClass = "text-[var(--color-blue-soft)] underline underline-offset-4 hover:text-white";
const ruleClass = "border-t border-[rgba(11,17,22,0.1)]";
const cardTitleClass = "m-0 text-[1.08rem] font-semibold tracking-[-0.01em] text-[var(--color-ink)]";
const cardBodyClass = "mb-0 mt-2 text-[0.94rem] leading-[1.6] text-[var(--color-muted)]";
const heroClass = "pb-[clamp(3.5rem,7vw,5.5rem)] pt-[clamp(7rem,11vw,9rem)]";

const stepId = (index: number) => `krok-${index + 1}`;

type Ctas = { primary: string; secondary: string };

function Rich({ text, dark }: { text: UseCaseParagraph; dark?: boolean }) {
  if (typeof text === "string") return <>{text}</>;

  return (
    <>
      {text.map((part, index) =>
        typeof part === "string" ? (
          part
        ) : (
          <Link className={dark ? darkLinkClass : linkClass} href={part.href} key={index}>
            {part.label}
          </Link>
        ),
      )}
    </>
  );
}

function Paragraphs({ items, className = "", dark }: { items: UseCaseParagraph[]; className?: string; dark?: boolean }) {
  return (
    <div className={`grid gap-4 ${className}`.trim()}>
      {items.map((item, index) => (
        <p className={dark ? darkBodyClass : bodyClass} key={index}>
          <Rich dark={dark} text={item} />
        </p>
      ))}
    </div>
  );
}

/** The real screenshot once it exists; until then a labelled slot that says what belongs there. */
function Shot({ shot, placeholderLabel, sizes, priority }: { shot: UseCaseShot; placeholderLabel: string; sizes: string; priority?: boolean }) {
  if (!shot.image) {
    return <ScreenshotPlaceholder label={placeholderLabel} title={shot.brief} />;
  }

  return (
    <BrowserFrame
      chromeClassName="h-11 bg-[#eef2f5]"
      className="rounded-[12px] border border-[rgba(11,17,22,0.12)] bg-white shadow-[0_28px_70px_-34px_rgba(7,26,43,0.5),0_12px_28px_-20px_rgba(7,26,43,0.25)]"
      data-reveal
    >
      <Image
        alt={shot.image.alt}
        className="block h-auto w-full"
        height={shot.image.height}
        priority={priority}
        sizes={sizes}
        src={shot.image.src}
        width={shot.image.width}
      />
    </BrowserFrame>
  );
}

function Breadcrumb({ label, current }: { label: string; current?: string }) {
  return (
    <nav aria-label={label} className="mb-8 text-[0.92rem] text-[var(--color-muted)]">
      {current ? (
        <>
          <Link className="underline-offset-4 hover:underline" href={useCasesBasePath}>
            {label}
          </Link>
          <span aria-hidden="true" className="px-2">
            /
          </span>
          <span aria-current="page">{current}</span>
        </>
      ) : (
        <span aria-current="page">{label}</span>
      )}
    </nav>
  );
}

/** The whole route in one line. The first and last nodes are systems outside Opero, so they are drawn dashed. */
function FlowDiagram({ label, nodes }: { label: string; nodes: string[] }) {
  return (
    <ol aria-label={label} className="m-0 mt-10 flex list-none flex-wrap items-center gap-y-3 p-0" data-reveal>
      {nodes.map((node, index) => {
        const outside = index === 0 || index === nodes.length - 1;

        return (
          <li className="flex items-center" key={node}>
            <span
              className={`rounded-full border px-4 py-2 text-[0.95rem] font-medium ${
                outside
                  ? "border-dashed border-[rgba(11,17,22,0.32)] text-[var(--color-muted)]"
                  : "border-[rgba(10,116,179,0.35)] bg-[rgba(56,182,255,0.07)] text-[var(--color-ink)]"
              }`}
            >
              {node}
            </span>
            {index < nodes.length - 1 ? <ArrowRightIcon aria-hidden="true" className="mx-2 h-4 w-4 shrink-0 text-[var(--color-muted)]" /> : null}
          </li>
        );
      })}
    </ol>
  );
}

const icons: Record<UseCaseIcon, typeof CheckIcon> = {
  scan: ScanTextIcon,
  plug: PlugIcon,
  badgeCheck: BadgeCheckIcon,
  calculator: CalculatorIcon,
  pen: PenLineIcon,
  userCheck: UserCheckIcon,
  briefcase: BriefcaseIcon,
  userX: UserXIcon,
  mail: MailIcon,
  clock: ClockAlertIcon,
  copy: CopyIcon,
};

function IconTile({ icon, className = "", tone = "blue" }: { icon: UseCaseIcon; className?: string; tone?: "blue" | "ink" }) {
  const Icon = icons[icon];

  return (
    <span
      aria-hidden="true"
      className={`grid h-12 w-12 place-items-center rounded-[14px] border shadow-[0_10px_24px_-16px_rgba(7,26,43,0.45)] ${
        tone === "ink" ? "border-transparent bg-[var(--color-ink)] text-white" : "border-[rgba(10,116,179,0.22)] bg-white text-[var(--color-blue)]"
      } ${className}`.trim()}
    >
      <Icon className="h-[1.35rem] w-[1.35rem]" strokeWidth={1.6} />
    </span>
  );
}

const factStyles: Record<UseCaseFact["kind"], { icon: typeof CheckIcon; mark: string; label: string }> = {
  ready: { icon: CheckIcon, mark: "bg-[rgba(56,182,255,0.16)] text-[var(--color-blue-deep)]", label: "text-[var(--color-blue)]" },
  setup: { icon: SlidersIcon, mark: "bg-[rgba(11,17,22,0.07)] text-[var(--color-ink)]", label: "text-[var(--color-ink-soft)]" },
  outside: { icon: XIcon, mark: "border border-dashed border-[rgba(11,17,22,0.3)] text-[var(--color-muted)]", label: "text-[var(--color-muted)]" },
};

/** A section's claims at a glance, with the limits given the same weight as the features. */
function FactCard({ facts, labels }: { facts: UseCaseFact[]; labels: UseCasesIndexContent["labels"] }) {
  const kindLabels = { ready: labels.factReady, setup: labels.factSetup, outside: labels.factOutside };

  return (
    <aside
      aria-label={labels.facts}
      className="rounded-[var(--radius-card)] border border-[rgba(11,17,22,0.1)] bg-white p-[clamp(1.25rem,2.4vw,1.75rem)] shadow-[0_24px_60px_-40px_rgba(7,26,43,0.45)]"
      data-reveal
    >
      <p className="m-0 text-[0.72rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-muted)]">{labels.facts}</p>
      <ul className="m-0 mt-2 list-none p-0">
        {facts.map((fact) => {
          const style = factStyles[fact.kind];
          const Icon = style.icon;

          return (
            <li className="flex items-start gap-3 border-t border-[rgba(11,17,22,0.08)] py-3.5 first:border-t-0 last:pb-0" key={fact.text}>
              <span aria-hidden="true" className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full ${style.mark}`}>
                <Icon className="h-3.5 w-3.5" strokeWidth={2} />
              </span>
              <span className="grid gap-0.5">
                <span className={`text-[0.7rem] font-semibold uppercase tracking-[0.09em] ${style.label}`}>{kindLabels[fact.kind]}</span>
                <span className="text-[0.98rem] leading-[1.5] text-[var(--color-ink-soft)]">{fact.text}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}

function DownloadSection({ download, placeholderLabel }: { download: NonNullable<UseCasePageContent["download"]>; placeholderLabel: string }) {
  return (
    <section aria-labelledby="use-case-download" className={`${sectionClass} pt-0`}>
      <div
        className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-8 rounded-[var(--radius-panel)] p-[clamp(1.5rem,4vw,3rem)] max-[760px]:grid-cols-1 ${
          download.file ? "bg-[var(--color-mist)]" : "border border-dashed border-[rgba(11,17,22,0.22)]"
        }`}
        data-reveal
      >
        <div>
          <h2 className="m-0 text-[clamp(1.5rem,2.4vw,2rem)] leading-[1.15] tracking-[-0.03em] text-[var(--color-ink)]" id="use-case-download">
            {download.title}
          </h2>
          <p className={`${bodyClass} mt-4`}>{download.description}</p>
          {download.file ? null : (
            <p className="mb-0 mt-5 text-[0.9rem] leading-[1.6] text-[var(--color-muted)]">
              <span className="mr-2 text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-blue)]">{placeholderLabel}</span>
              {download.brief}
            </p>
          )}
        </div>
        {download.file ? (
          <a className="action action-ink" download href={download.file}>
            <FileDownIcon aria-hidden="true" className="h-4 w-4" />
            {download.cta}
          </a>
        ) : null}
      </div>
    </section>
  );
}

export function UseCasePage({ content, index, ctas }: { content: UseCasePageContent; index: UseCasesIndexContent; ctas: Ctas }) {
  const { labels } = index;
  const { division, rules, integrations, roles, benefits, wider, rollout, download } = content;

  return (
    <>
      <PageHero
        description={content.hero.description}
        primaryCta={content.hero.primaryCta}
        primaryHref={ctas.primary}
        secondaryCta={content.hero.secondaryCta}
        secondaryHref="#proces"
        sectionClassName={heroClass}
        // A film needs more room than a screenshot: the visual column takes the larger share.
        shellClassName={content.hero.video ? "!grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] max-[980px]:!grid-cols-1" : ""}
        title={content.hero.title}
      >
        {content.hero.video ? (
          // Played like the homepage explainer: nothing loads until the reader scrolls or presses play.
          <ExplainerVideo
            ariaLabel={content.hero.video.name}
            className="w-full"
            play={labels.videoPlay}
            soundOff={labels.videoSoundOff}
            soundOn={labels.videoSoundOn}
            src={content.hero.video.src}
          />
        ) : (
          // Above the fold, so it is the page's largest paint once the screenshot exists.
          <Shot placeholderLabel={labels.shotPlaceholder} priority shot={content.hero.shot} sizes="(max-width: 980px) 100vw, 36vw" />
        )}
      </PageHero>

      <section aria-labelledby="use-case-problem" className="bg-[var(--color-mist)]">
        <div className={sectionClass}>
          <Breadcrumb current={content.navLabel} label={index.breadcrumbLabel} />
          <div className="grid grid-cols-2 items-end gap-[clamp(1.5rem,4vw,4rem)] max-[980px]:grid-cols-1" data-reveal>
            <h2 className={titleClass} id="use-case-problem">
              <TwoTone text={content.problem.title} />
            </h2>
            <p className={bodyClass}>{content.problem.description}</p>
          </div>
          <ul className="m-0 mt-10 grid list-none grid-cols-4 gap-4 p-0 max-[1100px]:grid-cols-2 max-[620px]:grid-cols-1">
            {content.problem.items.map((item) => (
              <li className="rounded-[var(--radius-card)] border border-[rgba(11,17,22,0.08)] bg-white p-6" data-reveal key={item.title}>
                {item.icon ? <IconTile className="mb-5" icon={item.icon} tone="ink" /> : null}
                <h3 className={cardTitleClass}>{item.title}</h3>
                <p className={cardBodyClass}>{item.description}</p>
              </li>
            ))}
          </ul>
          <p className="mb-0 mt-10 max-w-[52rem] border-l-2 border-[var(--color-blue)] pl-5 text-[1.08rem] leading-[1.7] text-[var(--color-ink-soft)]" data-reveal>
            {content.problem.closing}
          </p>
        </div>
      </section>

      {division ? (
        <section
          aria-labelledby="use-case-division"
          className="isolate border-y border-white/8 bg-[var(--color-surface-dark)] [background-image:var(--gradient-hero)] text-white"
        >
          <div className={sectionClass}>
            <h2 className={`${titleClass} !text-white`} data-reveal id="use-case-division">
              <TwoTone text={division.title} />
            </h2>
            <Paragraphs className="mt-6" dark items={division.paragraphs} />
            <div className="mt-10 grid grid-cols-[minmax(0,0.8fr)_auto_minmax(0,1.2fr)] items-stretch gap-[clamp(1rem,2vw,1.75rem)] max-[900px]:grid-cols-1" data-reveal>
              <div className="rounded-[var(--radius-card)] border border-dashed border-white/25 p-[clamp(1.25rem,2.4vw,2rem)]">
                <h3 className="m-0 text-[0.78rem] font-semibold uppercase tracking-[0.09em] text-white/60">{division.externalLabel}</h3>
                <ul className="m-0 mt-5 grid list-none gap-3 p-0 text-[1.02rem] leading-[1.55] text-white/72">
                  {division.external.map((item) => (
                    <li className="flex items-start gap-3" key={item}>
                      <span aria-hidden="true" className="mt-[0.6rem] h-1.5 w-1.5 shrink-0 rounded-full bg-white/45" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <span aria-hidden="true" className="grid place-items-center text-white/50">
                <ArrowRightIcon className="h-6 w-6 max-[900px]:rotate-90" strokeWidth={1.6} />
              </span>
              <div className="rounded-[var(--radius-card)] border border-[rgba(56,182,255,0.45)] bg-[rgba(56,182,255,0.08)] p-[clamp(1.25rem,2.4vw,2rem)]">
                <h3 className="m-0 text-[0.78rem] font-semibold uppercase tracking-[0.09em] text-[var(--color-blue-soft)]">{division.operoLabel}</h3>
                <ul className="m-0 mt-5 grid list-none grid-cols-2 gap-x-6 gap-y-3 p-0 text-[1.02rem] leading-[1.55] text-white max-[620px]:grid-cols-1">
                  {division.opero.map((item) => (
                    <li className="flex items-start gap-3" key={item}>
                      <span aria-hidden="true" className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[rgba(56,182,255,0.2)] text-[var(--color-blue-soft)]">
                        <CheckIcon className="h-3.5 w-3.5" strokeWidth={2.2} />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            {division.closing ? <Paragraphs className="mt-10" dark items={[division.closing]} /> : null}
          </div>
        </section>
      ) : null}

      <section aria-labelledby="use-case-process" className={`${ruleClass} bg-[var(--color-paper-soft)]`} id="proces">
        <div className={sectionClass} data-pin-bounds>
          <h2 className={titleClass} data-reveal id="use-case-process">
            <TwoTone text={content.process.title} />
          </h2>
          <p className={`${bodyClass} mt-6`} data-reveal>
            {content.process.description}
          </p>
          <FlowDiagram label={content.process.diagramLabel} nodes={content.process.diagram} />
          {/* Follows the reader down the steps and lets go where the section ends. */}
          <Pinned className="z-20 mt-[clamp(2.5rem,5vw,4rem)]">
            <StepProgress label={content.process.title} steps={content.process.steps.map((step, stepIndex) => ({ id: stepId(stepIndex), label: step.label }))} />
          </Pinned>
          <ol className="m-0 mt-[clamp(3rem,6vw,5rem)] grid list-none gap-[clamp(3rem,6vw,5.5rem)] p-0">
            {content.process.steps.map((step, stepIndex) => (
              <li
                className={`relative grid items-center gap-[clamp(2rem,4vw,4rem)] max-[980px]:grid-cols-1 ${step.shot ? "grid-cols-2" : "grid-cols-1"}`}
                key={step.title}
              >
                {/* The jump target sits above the step, because a jump lands its target at the very top
                    of the window, where the site header and the progress bar are. */}
                <span aria-hidden="true" className="pointer-events-none absolute -top-[11.5rem] left-0" id={stepId(stepIndex)} />
                <div className={stepIndex % 2 ? "min-[981px]:order-2" : ""} data-reveal>
                  <IndexNumber index={stepIndex} />
                  <h3 className="mb-0 mt-3 text-[clamp(1.35rem,2.1vw,1.75rem)] font-medium leading-[1.2] tracking-[-0.025em] text-[var(--color-ink)]">{step.title}</h3>
                  <Paragraphs className="mt-4" items={step.paragraphs} />
                </div>
                {step.shot ? <Shot placeholderLabel={labels.shotPlaceholder} shot={step.shot} sizes="(max-width: 980px) 100vw, 46vw" /> : null}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {rules ? (
        <section aria-labelledby="use-case-rules" className={sectionClass}>
          <div className={`grid items-center gap-[clamp(2rem,4vw,4rem)] max-[980px]:grid-cols-1 ${rules.shot ? "grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]" : "grid-cols-1"}`}>
            <div data-reveal>
              <h2 className={titleClass} id="use-case-rules">
                <TwoTone text={rules.title} />
              </h2>
              <Paragraphs className="mt-6" items={rules.paragraphs} />
            </div>
            {rules.shot ? <Shot placeholderLabel={labels.shotPlaceholder} shot={rules.shot} sizes="(max-width: 980px) 100vw, 54vw" /> : null}
          </div>
        </section>
      ) : null}

      {integrations?.length ? (
        <div className="bg-[var(--color-mist)]">
          <div className={sectionClass}>
            {integrations.map((item, itemIndex) => {
              const aside = item.shot ? (
                <Shot placeholderLabel={labels.shotPlaceholder} shot={item.shot} sizes="(max-width: 980px) 100vw, 40vw" />
              ) : item.facts?.length ? (
                <FactCard facts={item.facts} labels={labels} />
              ) : null;

              return (
                <section
                  aria-labelledby={`use-case-integration-${itemIndex}`}
                  className={`grid items-start gap-[clamp(2rem,4vw,4rem)] max-[980px]:grid-cols-1 ${aside ? "grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]" : "grid-cols-1"} ${
                    itemIndex ? `${ruleClass} mt-[clamp(2.5rem,5vw,4rem)] pt-[clamp(2.5rem,5vw,4rem)]` : ""
                  }`}
                  key={item.title}
                >
                  <div data-reveal>
                    {item.icon ? <IconTile className="mb-5" icon={item.icon} /> : null}
                    <h2 className={subtitleClass} id={`use-case-integration-${itemIndex}`}>
                      <TwoTone text={item.title} />
                    </h2>
                    <Paragraphs className="mt-5" items={item.paragraphs} />
                  </div>
                  {aside}
                </section>
              );
            })}
          </div>
        </div>
      ) : null}

      {roles ? (
        <section aria-labelledby="use-case-roles" className={`${sectionClass} grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] items-start gap-[clamp(2rem,4vw,4rem)] max-[980px]:grid-cols-1`}>
          <div data-reveal>
            <h2 className={titleClass} id="use-case-roles">
              <TwoTone text={roles.title} />
            </h2>
            <Paragraphs className="mt-6" items={roles.paragraphs} />
          </div>
          <ul className="m-0 grid list-none grid-cols-2 gap-4 p-0 max-[560px]:grid-cols-1">
            {roles.items.map((item) => (
              <li className="rounded-[var(--radius-card)] border border-[rgba(11,17,22,0.08)] bg-white p-6" data-reveal key={item.title}>
                {item.icon ? <IconTile className="mb-5" icon={item.icon} /> : null}
                <h3 className={cardTitleClass}>{item.title}</h3>
                <p className={cardBodyClass}>{item.description}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {benefits || wider ? (
        <section aria-label={benefits?.title ?? wider?.title} className={`${ruleClass} bg-[var(--color-paper-soft)]`}>
          <div className={sectionClass}>
            {benefits ? (
              <>
                <h2 className={titleClass} data-reveal>
                  <TwoTone text={benefits.title} />
                </h2>
                <ol className="m-0 mt-10 grid list-none grid-cols-3 gap-4 p-0 max-[980px]:grid-cols-2 max-[620px]:grid-cols-1">
                  {benefits.items.map((item, itemIndex) => (
                    <li className="rounded-[var(--radius-card)] border border-[rgba(11,17,22,0.08)] bg-white p-6" data-reveal key={item}>
                      <IndexNumber index={itemIndex} />
                      <p className="mb-0 mt-3 text-[1.02rem] leading-[1.55] text-[var(--color-ink-soft)]">{item}</p>
                    </li>
                  ))}
                </ol>
              </>
            ) : null}
            {wider ? (
              <div
                className={`grid grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] items-start gap-[clamp(1.5rem,4vw,4rem)] rounded-[var(--radius-panel)] border border-[rgba(10,116,179,0.22)] bg-white p-[clamp(1.5rem,4vw,3rem)] max-[980px]:grid-cols-1 ${
                  benefits ? "mt-[clamp(2.5rem,5vw,4rem)]" : ""
                }`}
                data-reveal
              >
                <h2 className={subtitleClass}>
                  <TwoTone text={wider.title} />
                </h2>
                <div>
                  <Paragraphs items={wider.paragraphs} />
                  {index.planned.length ? (
                    <div className="mt-6">
                      <p className="m-0 text-[0.72rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-muted)]">{labels.planned}</p>
                      <ul className="m-0 mt-3 flex list-none flex-wrap gap-2 p-0">
                        {index.planned.map((item) => (
                          <li className="rounded-full border border-[rgba(11,17,22,0.14)] px-3.5 py-1.5 text-[0.9rem] text-[var(--color-ink-soft)]" key={item.label}>
                            {item.label}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      {rollout ? (
        <section
          aria-labelledby="use-case-rollout"
          className={`${sectionClass} grid items-start gap-[clamp(2rem,4vw,4rem)] max-[980px]:grid-cols-1 ${rollout.steps?.length ? "grid-cols-2" : "grid-cols-1"}`}
        >
          <div data-reveal>
            <h2 className={titleClass} id="use-case-rollout">
              <TwoTone text={rollout.title} />
            </h2>
            <Paragraphs className="mt-6" items={rollout.paragraphs} />
          </div>
          {rollout.steps?.length ? (
            <ol className="m-0 list-none p-0">
              {rollout.steps.map((step, stepIndex) => (
                <li className="relative flex gap-5 pb-8 last:pb-0" data-reveal key={step.title}>
                  {stepIndex < rollout.steps!.length - 1 ? (
                    <span aria-hidden="true" className="absolute bottom-0 left-[1.3125rem] top-11 w-px bg-[rgba(10,116,179,0.3)]" />
                  ) : null}
                  <span
                    aria-hidden="true"
                    className="grid h-[2.625rem] w-[2.625rem] shrink-0 place-items-center rounded-full border border-[rgba(10,116,179,0.35)] bg-[rgba(56,182,255,0.07)] text-[0.95rem] font-semibold text-[var(--color-blue-deep)]"
                  >
                    {stepIndex + 1}
                  </span>
                  <div className="pt-1.5">
                    <h3 className={cardTitleClass}>{step.title}</h3>
                    <p className={cardBodyClass}>{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          ) : null}
        </section>
      ) : null}

      {download ? <DownloadSection download={download} placeholderLabel={labels.downloadPlaceholder} /> : null}

      <FeatureFaqSection faq={content.faq} />

      <section aria-labelledby="use-case-related" className={sectionClass}>
        <h2 className="m-0 mb-8 text-[clamp(1.5rem,2.4vw,2rem)] tracking-[-0.03em] text-[var(--color-ink)]" id="use-case-related">
          {content.related.title}
        </h2>
        <ToolLinkGrid tools={content.related.items} />
      </section>

      <LandingSection className="pt-0">
        <FinalCtaPanel
          description={content.finalCta.description}
          primaryCta={content.finalCta.primaryCta}
          primaryHref={ctas.primary}
          secondaryCta={content.finalCta.secondaryCta}
          secondaryHref={ctas.secondary}
          title={content.finalCta.title}
        />
      </LandingSection>
    </>
  );
}

/** The hub: the pages that exist as cards, the planned ones named without a link, then the Opero pitch. */
export function UseCasesIndexPage({ content, links, ctas }: { content: UseCasesIndexContent; links: UseCaseLink[]; ctas: Ctas }) {
  return (
    <>
      <PageHero
        description={content.hero.description}
        sectionClassName="!min-h-[19rem] pb-[clamp(3rem,6vw,4.5rem)] pt-[clamp(7rem,11vw,9rem)]"
        title={content.hero.title}
      />

      <section aria-label={content.navLabel} className={`${toolShellClass} pb-[clamp(3rem,6vw,4rem)] pt-[clamp(2rem,4vw,3rem)]`}>
        <Breadcrumb label={content.breadcrumbLabel} />
        <p className={`${toolBodyClass} mb-10 max-w-[46rem]`}>{content.intro}</p>
        <ToolLinkGrid tools={links} />
      </section>

      {content.planned.length ? (
        <section aria-labelledby="use-cases-planned" className={`${toolShellClass} pb-[clamp(4rem,8vw,6rem)]`}>
          <h2 className="m-0 mb-6 text-[1.5rem] tracking-[-0.02em] text-[var(--color-ink)]" id="use-cases-planned">
            {content.labels.planned}
          </h2>
          <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(17.5rem,1fr))] gap-4 p-0">
            {content.planned.map((item) => (
              <li className="flex flex-col gap-2 rounded-[var(--radius-card)] border border-dashed border-[rgba(11,17,22,0.18)] p-6" key={item.label}>
                <span className="text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-[var(--color-muted)]">{content.labels.plannedBadge}</span>
                <span className="font-display text-[1.15rem] font-semibold text-[var(--color-ink)]">{item.label}</span>
                <span className="text-[0.98rem] leading-[1.55] text-[var(--color-muted)]">{item.description}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <OperoBand
        body={content.opero.body}
        id="use-cases-opero"
        primary={{ label: content.opero.primaryCta, href: ctas.primary }}
        secondary={{ label: content.opero.secondaryCta, href: ctas.secondary }}
        title={content.opero.title}
      />
    </>
  );
}

/** Links from a related page (a feature page, a tool, the home page) to the use-case pages it leads to. Renders nothing while they are drafts. */
export function UseCaseLinksStrip({ title, links, allLabel }: { title: string; links: UseCaseLink[]; allLabel: string }) {
  if (!links.length) return null;

  return (
    <section aria-labelledby="use-case-strip" className={`${toolShellClass} border-t border-[var(--color-border-light)] py-[clamp(2.5rem,5vw,3.5rem)]`}>
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-4">
        <h2 className="m-0 text-[1.2rem] tracking-[-0.01em] text-[var(--color-ink)]" id="use-case-strip">
          {title}
        </h2>
        <Link className={`${linkClass} text-[0.98rem]`} href={useCasesBasePath}>
          {allLabel}
        </Link>
      </div>
      <ToolLinkGrid tools={links} />
    </section>
  );
}
