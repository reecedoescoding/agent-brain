import { PageFrame, PageFrameProps } from "./types"
import HeaderConstructor from "../Header"
import { pathToRoot } from "../../util/path"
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
        <a class="brain-badge show-in-brain" href={`${pathToRoot(slug)}/?focus=${slug}`}>
          Show in brain
        </a>
      )}
      {assisted && <span class="brain-badge assisted-badge">Written with Claude’s help</span>}
    </p>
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
          {left.map((BodyComponent) => (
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
