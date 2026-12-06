import { PageFrame, PageFrameProps } from "./types"
import HeaderConstructor from "../Header"
import { pathToRoot } from "../../util/path"
import { readTrailsConfig, trailsForSlug } from "../../util/trails"
import type { QuartzComponentProps } from "../types"

const Header = HeaderConstructor()

/** Agent Brain: one row of badges under the note title: open in the 3D brain, written with Claude's help. */
function NoteBadges({ fileData }: QuartzComponentProps) {
  const slug = fileData?.slug
  if (!slug) return null
  const isNote = slug.startsWith("notes/")
  const assisted = fileData.frontmatter?.assisted === true
  if (!isNote && !assisted) return null
  return (
    <p class="note-actions">
      {isNote && (
        <a
          class="brain-badge show-in-brain"
          href={`${pathToRoot(slug)}/?focus=${slug}`}
          data-router-ignore=""
        >
          Show in brain
        </a>
      )}
      {assisted && <span class="brain-badge assisted-badge">Written with Claude’s help</span>}
    </p>
  )
}

/** Agent Brain: original brain outline icon shared across home and reading pages. */
export function BrainIcon() {
  return (
    <svg
      class="brain-symbol"
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      stroke-width="1.6"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {/* left and right hemispheres */}
      <path d="M15 5.5c-1.2-1.6-3.6-1.9-5.1-.6-2.2-.2-4 1.5-3.9 3.6-1.9 1-2.6 3.3-1.6 5.1-1.2 1.7-.7 4.1 1 5.2-.1 2.1 1.5 3.8 3.5 3.8 1 1.5 3 2.1 4.5 1.2 1 .6 1.6.5 1.6.5V5.5z" />
      <path d="M17 5.5c1.2-1.6 3.6-1.9 5.1-.6 2.2-.2 4 1.5 3.9 3.6 1.9 1 2.6 3.3 1.6 5.1 1.2 1.7.7 4.1-1 5.2.1 2.1-1.5 3.8-3.5 3.8-1 1.5-3 2.1-4.5 1.2-1 .6-1.6.5-1.6.5V5.5z" />
      {/* a few folds */}
      <path d="M15 11c-1.6-.2-3.2.3-4.2 1.5M15 16.5c-2 0-3.6-.8-4.6-2.2M15 21.5c-1.8.1-3.2-.5-4-1.6" />
      <path d="M17 11c1.6-.2 3.2.3 4.2 1.5M17 16.5c2 0 3.6-.8 4.6-2.2M17 21.5c1.8.1 3.2-.5 4-1.6" />
      {/* brain stem */}
      <path d="M15 27.5c.3 1.4 1.7 1.4 2 0" />
    </svg>
  )
}

/** Agent Brain: a simple original brain outline that links back to the 3D brain (home page). */
function BrainHomeLink({ fileData }: QuartzComponentProps) {
  const slug = fileData?.slug
  if (!slug) return null
  return (
    <a
      class="brain-home-link"
      href={pathToRoot(slug)}
      aria-label="Back to the brain (home)"
      data-router-ignore=""
    >
      <BrainIcon />
    </a>
  )
}

/** Agent Brain: inline reading-trail navigation bar at the bottom of trail notes. */
function NoteTrails({ fileData, allFiles }: QuartzComponentProps) {
  const slug = fileData?.slug
  if (!slug || !slug.startsWith("notes/")) return null
  const trails = readTrailsConfig()
  if (!trails.length) return null

  const titleBySlug = new Map<string, string>()
  for (const f of allFiles ?? []) {
    if (f.slug) titleBySlug.set(f.slug, String(f.frontmatter?.title ?? f.slug))
  }
  const entries = trailsForSlug(slug, trails, titleBySlug)
  if (!entries.length) return null

  const root = pathToRoot(slug)
  return (
    <>
      {entries.map((t) => (
        <nav class="note-trail" aria-label={`Reading trail: ${t.title}`}>
          <div class="note-trail-meta">
            <span>
              Trail · <strong>{t.title}</strong> · Step {t.stepIndex + 1} of {t.totalSteps}
            </span>
            <a class="note-trail-brain" href={`${root}/?trail=${t.id}`} data-router-ignore="">
              View trail in brain
            </a>
          </div>
          <div class="note-trail-links">
            {t.prev ? (
              <a class="note-trail-prev" href={`${root}/${t.prev.slug}`}>
                ← {t.prev.title}
              </a>
            ) : (
              <span />
            )}
            {t.next && (
              <a class="note-trail-next" href={`${root}/${t.next.slug}`}>
                {t.next.title} →
              </a>
            )}
          </div>
        </nav>
      ))}
    </>
  )
}

/**
 * The default page frame — three-column layout with left sidebar, center
 * content (header + body + afterBody), and right sidebar, followed by a footer.
 *
 * This is the original Quartz layout, extracted from renderPage.tsx.
 */
export const DefaultFrame: PageFrame = {
  name: "default",
  render({
    componentData,
    header,
    beforeBody,
    pageBody: Content,
    afterBody,
    left,
    right,
    footer,
    sidebars,
  }: PageFrameProps) {
    return (
      <>
        <aside class="left sidebar" data-sidebar-mode={sidebars?.left ?? "fit"}>
          {/* the brain icon sits beside the site title (the first left component) on every page */}
          {left.length > 0 ? (
            <div class="brand-row">
              <BrainHomeLink {...componentData} />
              {(() => {
                const First = left[0]
                return <First {...componentData} />
              })()}
            </div>
          ) : null}
          {left.slice(1).map((BodyComponent) => (
            <BodyComponent {...componentData} />
          ))}
        </aside>
        <main class="center">
          <div class="page-header">
            <Header {...componentData}>
              {header.map((HeaderComponent) => (
                <HeaderComponent {...componentData} />
              ))}
            </Header>
            <div class="popover-hint">
              {beforeBody.map((BodyComponent) => (
                <BodyComponent {...componentData} />
              ))}
              <NoteBadges {...componentData} />
            </div>
          </div>
          <Content {...componentData} />
          <NoteTrails {...componentData} />
          <hr />
          <div class="page-footer">
            {afterBody.map((BodyComponent) => (
              <BodyComponent {...componentData} />
            ))}
          </div>
        </main>
        <aside class="right sidebar" data-sidebar-mode={sidebars?.right ?? "fit"}>
          {right.map((BodyComponent) => (
            <BodyComponent {...componentData} />
          ))}
        </aside>
        {footer.map((FooterComponent) => (
          <FooterComponent {...componentData} />
        ))}
      </>
    )
  },
}
