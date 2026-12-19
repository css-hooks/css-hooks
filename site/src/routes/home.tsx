import type { CSSProperties, ReactElement, ReactNode } from "react";
import { Fragment, useState } from "react";
import { prerenderToNodeStream } from "react-dom/static";
import { Link } from "react-router";

import { version } from "../../package.json";
import { Block } from "../components/block.tsx";
import { Hr } from "../components/hr.tsx";
import { CheckIcon, ContentCopyIcon } from "../components/icons.tsx";
import { Preformatted } from "../components/preformatted.tsx";
import { ScreenReaderOnly } from "../components/screen-reader-only.tsx";
import { SyntaxHighlighter } from "../components/syntax-highlighter.tsx";
import {
  and,
  dark,
  enable,
  extractClassName,
  intent,
  intentAdjacentSibling,
  light,
  mergeStyles,
  not,
  on,
  or,
  pageContentTimeline,
  withAlpha,
} from "../css.ts";
import {
  black,
  blue,
  gray,
  green,
  pink,
  purple,
  red,
  teal,
  white,
} from "../design/colors.ts";
import { monospace } from "../design/typography.ts";
import type { Route } from "./+types/home.ts";

export async function loader() {
  const [userInteraction, responsive, inheritedState] = await Promise.all(
    [
      <UserInteractionDemoSource key="user-interaction" />,
      <ResponsiveDemoSource key="responsive" />,
      <InheritedStateDemoSource key="inherited-state" />,
    ].map(async jsx => {
      const { prelude: stream } = await prerenderToNodeStream(jsx);
      return await new Promise<string>((resolve, reject) => {
        const chunks: Buffer[] = [];
        stream.on("data", chunk => chunks.push(Buffer.from(chunk)));
        stream.on("error", err => reject(err));
        stream.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
      });
    }),
  );
  if (!userInteraction || !responsive || !inheritedState) {
    throw new Response("A demo source was unexpectedly empty.", {
      status: 500,
      statusText: "Internal Server Error",
    });
  }
  return { demoSource: { userInteraction, responsive, inheritedState } };
}

export default function Home({
  loaderData: { demoSource },
}: Route.ComponentProps) {
  return (
    <main>
      <section
        style={{
          position: "sticky",
          top: 0,
          zIndex: 0,
          overflowX: "clip",
          marginTop: "calc(-48px - 2em)",
          width: "100%",
        }}
      >
        {/* Zone A: content */}
        <div
          style={mergeStyles(
            {
              position: "relative",
              overflow: "hidden",
              paddingTop: 140,
              paddingBottom: 64,
            },
            on(not(dark), {
              background: [
                "radial-gradient(80% 60% at 50% -10%, rgba(0, 0, 0, 0.04), transparent 60%)",
                "radial-gradient(60% 40% at 50% 80%, rgba(124, 58, 237, 0.12), rgba(124, 58, 237, 0.04) 40%, transparent 70%)",
                "linear-gradient(to bottom, #ffffff, #f7f7fb)",
              ].join(", "),
            }),
            on(dark, {
              background: `linear-gradient(to bottom, ${gray(95)}, ${gray(95)} calc(48px + 2em), ${purple(90)} 55%)`,
            }),
          )}
        >
          {/* Ambient glow clipped to Zone A */}
          <div
            role="presentation"
            style={mergeStyles(
              {},
              on(dark, {
                position: "absolute",
                pointerEvents: "none",
                left: "50%",
                top: "50%",
                width: "130%",
                height: "100%",
                transform: "translate(-50%, -50%)",
                background:
                  "radial-gradient( ellipse at bottom, rgba(100, 70, 255, 0.65) 0%, rgba(70, 40, 220, 0.45) 40%, rgba(40, 20, 140, 0.25) 65%, rgba(0, 0, 0, 0) 100%)",
              }),
            )}
          />
          <Block>
            <div
              style={{
                position: "relative",
                zIndex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                gap: 8,
              }}
            >
              <h1
                style={mergeStyles(
                  {
                    margin: 0,
                    fontSize: "4em",
                    fontWeight: 300,
                    lineHeight: 1.125,
                    color: gray(75),
                  },
                  on(not(dark), {
                    color: purple(76),
                    textShadow: "0 0 20px rgba(124, 58, 237, 0.08)",
                  }),
                  on(dark, {
                    color: "inherit",
                  }),
                )}
              >
                <strong
                  style={mergeStyles(
                    {
                      fontWeight: 600,
                      color: purple(61),
                    },
                    on(dark, {
                      color: "inherit",
                    }),
                  )}
                >
                  CSS power.
                </strong>
                <br />
                Inline style simplicity.
              </h1>
              <p
                style={mergeStyles(
                  {
                    fontSize: "1.5em",
                    lineHeight: 4 / 3,
                    maxWidth: 720,
                    textWrap: "balance",
                    color: gray(60),
                  },
                  on(not(dark), {
                    color: purple(60),
                  }),
                  on(dark, {
                    color: gray(25),
                  }),
                )}
              >
                Respond to user interaction, layout context, and inherited
                state. All CSS-driven. All without leaving the{" "}
                <Code>style</Code> prop.
              </p>
              <div
                style={{
                  display: "inline-grid",
                  gridTemplateColumns: "1fr 1fr",
                  width: "100%",
                  maxWidth: 480,
                  gap: 16,
                  marginTop: 16,
                }}
              >
                <CtaButton to="/docs" theme="primary">
                  Docs
                </CtaButton>
                <div
                  style={mergeStyles(
                    {
                      display: "contents",
                    },
                    on("@media (width >= 44em)", {
                      display: "none",
                    }),
                  )}
                >
                  <CtaButton to="https://github.com/css-hooks/css-hooks">
                    Star
                  </CtaButton>
                </div>
                <div
                  style={mergeStyles(
                    {
                      display: "none",
                    },
                    on("@media (width >= 44em)", {
                      display: "contents",
                    }),
                  )}
                >
                  <CtaButton
                    to={`https://stackblitz.com/github/css-hooks/css-hooks/tree/v${version}/example?file=src/app.tsx`}
                  >
                    Demo
                  </CtaButton>
                </div>
              </div>
            </div>
          </Block>
        </div>
      </section>
      <div
        style={mergeStyles(
          {
            position: "relative",
            zIndex: 1,
            viewTimelineName: pageContentTimeline,
            viewTimelineAxis: "block",
            viewTimelineInset: 0,
            background: white,
            display: "flex",
            flexDirection: "column",
            gap: 48,
            paddingTop: 64,
            paddingBottom: 96,
          },
          on(dark, { background: gray(90) }),
        )}
      >
        <Demo
          icon={<UserInteractionIcon />}
          title="User interaction"
          source={demoSource.userInteraction}
          preview={<UserInteractionDemoPreview />}
        />
        <Demo
          icon={<ResponsiveIcon />}
          title="Responsive design"
          source={demoSource.responsive}
          preview={<ResponsiveDemoPreview />}
        />
        <Demo
          icon={<InheritedStateIcon />}
          title="Inherited state"
          source={demoSource.inheritedState}
          preview={<InheritedStateDemoPreview />}
        />
        <section>
          <ScreenReaderOnly>
            <h1>Benefits</h1>
          </ScreenReaderOnly>
          <Block>
            <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
              {[
                {
                  label: "Expressive",
                  colorFn: purple,
                  headline: "Best of both worlds",
                  body: (
                    <>
                      Stop bouncing between files. Use pseudo-classes,
                      selectors, and responsive queries directly within the{" "}
                      <Code>style</Code> prop. You get the power of CSS where it
                      makes the most sense—on the target element itself—without
                      the <Code>className</Code> overhead.
                    </>
                  ),
                },
                {
                  label: "Colocated",
                  colorFn: blue,
                  headline: "Local reasoning",
                  body: (
                    <>
                      Keep styles and markup in the same context. When
                      components are self-contained, you stop hunting through
                      external stylesheets to find a layout bug. You can
                      refactor confidently, knowing your changes are scoped
                      exactly where they’re written.
                    </>
                  ),
                },
                {
                  label: "Type-safe",
                  colorFn: teal,
                  headline: "Strictly typed styles",
                  body: (
                    <>
                      Catch errors in your editor, not the browser. Every
                      property and value is fully typed, eliminating magic
                      strings and non-standard shorthands. Because styles are
                      just plain objects, your existing refactoring tools and
                      type-checking work out of the box—no custom IDE plugins or
                      complex configurations required.
                    </>
                  ),
                },
                {
                  label: "Deterministic",
                  colorFn: pink,
                  headline: "No more cascade",
                  body: (
                    <>
                      Eliminate the complexities of specificity, source order,
                      and cascade layers. By defining styles directly on the
                      target element, you ensure that they render exactly as
                      intended. Since the styling logic lives in your component
                      rather than a complex global stylesheet, you can say
                      goodbye to hydration mismatches and flashes of unstyled
                      content.
                    </>
                  ),
                },
                {
                  label: "Efficient",
                  colorFn: green,
                  headline: "Static stability, dynamic delivery",
                  body: (
                    <>
                      This approach combines component-local styles with the
                      performance of static CSS. A tiny stylesheet added once at
                      startup handles the plumbing, and CSS variable fallbacks
                      handle the rest—ensuring that your styling payload stays
                      proportional to your <strong>active UI</strong> instead of
                      your <strong>entire application</strong>. All without the
                      overhead of client-side style injection.
                    </>
                  ),
                },
              ].map(({ label, colorFn, headline, body }) => {
                const itemStyle: CSSProperties = {
                  flexBasis: "calc((640px - 100%) * 999)",
                  flexGrow: 1,
                  maxWidth: "100%",
                };
                return (
                  <Fragment key={label}>
                    <Hr />
                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: 16,
                      }}
                    >
                      <div
                        style={{
                          ...itemStyle,
                          minWidth: "25%",
                          display: "flex",
                          flexDirection: "column",
                          gap: 12,
                        }}
                      >
                        <span
                          style={mergeStyles(
                            {
                              display: "inline-block",
                              alignSelf: "flex-start",
                              fontSize: "0.75em",
                              lineHeight: 1,
                              fontWeight: 700,
                              letterSpacing: "0.0625em",
                              textTransform: "uppercase",
                              paddingBlock: 4,
                              paddingInline: 8,
                              borderRadius: 999,
                              background: withAlpha(colorFn(50), 0.12),
                              color: colorFn(60),
                              boxShadow: `0 0 0 1px ${withAlpha(colorFn(50), 0.25)}`,
                            },
                            on(dark, {
                              background: withAlpha(colorFn(40), 0.15),
                              color: colorFn(30),
                              boxShadow: `0 0 0 1px ${withAlpha(colorFn(40), 0.3)}`,
                            }),
                          )}
                        >
                          {label}
                        </span>
                        <h2
                          style={mergeStyles(
                            {
                              margin: 0,
                              fontSize: 20,
                              fontWeight: 700,
                              lineHeight: 1.25,
                              color: gray(65),
                            },
                            on(dark, {
                              color: gray(10),
                            }),
                          )}
                        >
                          {headline}
                        </h2>
                      </div>
                      <p
                        style={mergeStyles(
                          {
                            ...itemStyle,
                            minWidth: "55%",
                            margin: 0,
                            lineHeight: 1.75,
                            color: gray(60),
                          },
                          on(dark, { color: gray(35) }),
                        )}
                      >
                        {body}
                      </p>
                    </div>
                  </Fragment>
                );
              })}
              <Hr />
            </div>
          </Block>
        </section>
        <section>
          <ScreenReaderOnly>
            <h1>Packages</h1>
          </ScreenReaderOnly>
          <Block>
            <div
              style={mergeStyles(
                {
                  display: "grid",
                  gap: 32,
                },
                on("@container (width >= 64ch)", {
                  gridTemplateColumns: "repeat(2, 1fr)",
                }),
                on("@container (width >= 112ch)", {
                  gridTemplateColumns: "repeat(4, 1fr)",
                }),
              )}
            >
              {[
                {
                  framework: "React",
                  logo: (
                    <svg
                      style={{
                        height: 160,
                        maxWidth: "100%",
                        color: "#149eca",
                      }}
                      viewBox="-11.5 -10.23174 23 20.46348"
                    >
                      <circle cx="0" cy="0" r="2.05" fill="currentColor" />
                      <g stroke="currentColor" strokeWidth="1" fill="none">
                        <ellipse rx="11" ry="4.2" />
                        <ellipse rx="11" ry="4.2" transform="rotate(60)" />
                        <ellipse rx="11" ry="4.2" transform="rotate(120)" />
                      </g>
                    </svg>
                  ),
                },
                {
                  framework: "Preact",
                  logo: (
                    <svg
                      viewBox="0 0 512 512"
                      style={{ height: 160, maxWidth: "100%" }}
                    >
                      <g transform="translate(256,256)">
                        <path
                          d="M0,-256 222,-128 222,128 0,256 -222,128 -222,-128z"
                          fill="#673ab8"
                        />
                        <ellipse
                          cx="0"
                          cy="0"
                          strokeWidth="16"
                          rx="75"
                          ry="196"
                          fill="none"
                          stroke="#ffffff"
                          transform="rotate(52.5)"
                        />

                        <ellipse
                          cx="0"
                          cy="0"
                          strokeWidth="16"
                          rx="75"
                          ry="196"
                          fill="none"
                          stroke="#ffffff"
                          transform="rotate(-52.5)"
                        />
                        <circle cx="0" cy="0" r="34" fill="#ffffff" />
                      </g>
                    </svg>
                  ),
                },
                {
                  framework: "Solid",
                  logo: (
                    <svg
                      viewBox="0 0 200.97 187.15"
                      style={{ height: 160, maxWidth: "100%" }}
                      fill="none"
                      role="img"
                      aria-label="Solid"
                    >
                      <title>Solid</title>
                      <defs>
                        <linearGradient
                          id="sheen-a"
                          x1="69.7992"
                          y1="15.8502"
                          x2="191.203"
                          y2="65.7034"
                          gradientUnits="userSpaceOnUse"
                        >
                          <stop
                            style={mergeStyles(
                              { stopColor: "#008EDC" },
                              on(dark, { stopColor: "#65C5FF" }),
                            )}
                          />
                          <stop
                            offset="1"
                            style={mergeStyles(
                              { stopColor: "#0265B2" },
                              on(dark, { stopColor: "#0AA0EF" }),
                            )}
                          />
                        </linearGradient>
                        <linearGradient
                          id="sheen-b"
                          x1="161.665"
                          y1="65.8232"
                          x2="-0.983195"
                          y2="133.997"
                          gradientUnits="userSpaceOnUse"
                        >
                          <stop
                            style={mergeStyles(
                              { stopColor: "#0265B2" },
                              on(dark, { stopColor: "#0AA0EF" }),
                            )}
                          />
                          <stop
                            offset="1"
                            style={mergeStyles(
                              { stopColor: "#008EDC" },
                              on(dark, { stopColor: "#65C5FF" }),
                            )}
                          />
                        </linearGradient>
                      </defs>
                      <path
                        d="M200.972 39.4325C200.972 39.4325 133.981 -9.6248 82.1586 1.69612L78.3667 2.954C70.7829 5.46976 64.463 9.2434 60.6711 14.2749L58.1432 18.0486L39.1836 50.7535L72.0468 57.0429C85.9505 65.848 103.646 69.6217 120.078 65.848L178.22 77.1689L200.972 39.4325Z"
                        fill="url(#sheen-a)"
                      />
                      <path
                        d="M60.6725 39.4325L55.6166 40.6904C34.1291 46.9798 27.8093 67.1059 39.185 84.7163C51.8247 101.069 78.3681 109.874 99.8556 103.584L178.222 77.169C178.222 77.169 111.231 28.1116 60.6725 39.4325Z"
                        style={mergeStyles(
                          { fill: "#0A4593" },
                          on(dark, { fill: "#ffffff" }),
                        )}
                      />
                      <path
                        d="M164.316 96.0372C157.24 87.239 147.685 80.7432 136.876 77.3818C126.068 74.0203 114.497 73.9462 103.646 77.1689L25.2794 102.327L0 146.352L141.565 170.252L166.844 124.968C171.9 116.163 170.636 106.1 164.316 96.0372Z"
                        fill="url(#sheen-b)"
                      />
                      <path
                        d="M139.037 141.108C131.96 132.309 122.406 125.814 111.597 122.452C100.788 119.091 89.2174 119.017 78.3662 122.239L0 147.397C0 147.397 66.9904 197.712 118.813 185.133L122.605 183.876C144.093 177.586 151.676 157.46 139.037 141.108Z"
                        style={mergeStyles(
                          { fill: "#0A4593" },
                          on(dark, { fill: "#ffffff" }),
                        )}
                      />
                    </svg>
                  ),
                },
                {
                  framework: "Qwik",
                  logo: (
                    <svg
                      width="500"
                      height="506"
                      viewBox="0 0 500 506"
                      fill="none"
                      style={{ height: 160, maxWidth: "100%" }}
                    >
                      <path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M250 449.707L431.102 505.511L343.037 423.652L129.174 224.859L179.178 174.86L156.157 16.117L8.34822 193.702C-2.78296 212.982 -2.78273 236.736 8.34883 256.016L102.191 418.551C113.323 437.831 133.894 449.707 156.156 449.707L250 449.707Z"
                        fill="#18B6F6"
                      />
                      <path
                        d="M343.843 0L156.157 1.74069e-05C133.894 1.94717e-05 113.323 11.8771 102.192 31.1573L8.34822 193.702L156.157 16.117L370.826 224.859L330.828 264.86L343.037 423.652L431.102 505.511C436.18 507.075 440.635 501.755 438.204 497.031L397.809 418.551L491.651 256.016C502.783 236.736 502.783 212.982 491.652 193.702L397.808 31.1572C386.677 11.8771 366.106 -2.06475e-06 343.843 0Z"
                        fill="#AC7EF4"
                      />
                      <path
                        d="M370.826 224.859L156.157 16.117L179.178 174.86L129.174 224.859L343.037 423.652L330.828 264.86L370.826 224.859Z"
                        fill="white"
                      />
                    </svg>
                  ),
                },
              ].map(({ framework, logo }) => (
                <div
                  key={framework}
                  style={mergeStyles(
                    {
                      background: gray(10),
                      color: gray(80),
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      padding: 32,
                      gap: 24,
                      borderRadius: 6,
                    },
                    on(dark, {
                      background: gray(85),
                      color: gray(10),
                    }),
                  )}
                >
                  <h1
                    style={mergeStyles(
                      {
                        margin: 0,
                        fontWeight: 400,
                        fontSize: "2em",
                      },
                      on(not(dark), {
                        color: gray(55),
                      }),
                    )}
                  >
                    {framework}
                  </h1>
                  <div style={{ order: 99 }}>
                    <CtaButton
                      to={`/docs/quickstart/${framework.toLowerCase()}/`}
                      theme="subtle"
                    >
                      Quickstart
                    </CtaButton>
                  </div>
                  <div
                    style={mergeStyles(
                      {
                        opacity: 0.75,
                        filter: "grayscale(0.75)",
                      },
                      on(intentAdjacentSibling, {
                        opacity: 1,
                        filter: "grayscale(0)",
                      }),
                    )}
                  >
                    {logo}
                  </div>
                  <div style={{ order: 100 }}>
                    <InstallCommand framework={framework} />
                  </div>
                </div>
              ))}
            </div>
          </Block>
        </section>
        <Section title="Opinions">
          <div
            style={mergeStyles(
              {
                display: "grid",
                gap: 32,
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(min(32ch, 100%), 1fr))",
                padding: 32,
                background: gray(10),
              },
              on(dark, {
                background: gray(95),
              }),
            )}
          >
            <Testimonial
              href="https://twitter.com/markdalgleish/status/1729399475494608923"
              author={
                <TestimonialAuthor
                  name="Mark Dalgleish"
                  handle="markdalgleish"
                  avatar="https://github.com/markdalgleish.png"
                />
              }
            >
              <p style={{ margin: 0 }}>
                Check out CSS Hooks. This is *very* cool.
              </p>
              <p style={{ margin: 0 }}>
                It lets you write type-safe inline styles (literally the{" "}
                {"`style`"}
                attribute *BUT* with support for a custom set of pseudo-classes,
                selectors, media/container queries — and nested too!
              </p>
            </Testimonial>
            <Testimonial
              href="https://twitter.com/ryanflorence/status/1729501647313748410"
              author={
                <TestimonialAuthor
                  name="Ryan Florence"
                  handle="ryanflorence"
                  avatar="https://github.com/ryanflorence.png"
                />
              }
            >
              <p style={{ margin: 0 }}>
                That’s how I always wished the style prop worked!
              </p>
            </Testimonial>
            <Testimonial
              href="https://twitter.com/mryechkin/status/1730695960781545538"
              author={
                <TestimonialAuthor
                  name="Mykhaylo"
                  handle="mryechkin"
                  avatar="https://github.com/mryechkin.png"
                />
              }
            >
              <p style={{ margin: 0 }}>
                I absolutely love it. There’s just something &quot;fresh&quot;
                about it. Simple to get started, practically no overhead, and it
                just makes sense. Best part is that it does this all using
                native CSS features, nothing fancy - just really cleverly done.
              </p>
            </Testimonial>
            <Testimonial
              href="https://twitter.com/nicolas_dev_/status/1730744552372273644"
              author={
                <TestimonialAuthor
                  name="Nicolas"
                  handle="nicolas_dev_"
                  avatar="https://pbs.twimg.com/profile_images/1524863101992157184/HtBSEHbV_400x400.jpg"
                />
              }
            >
              <p style={{ margin: 0 }}>
                Looks exactly like what I always wanted the style property to be
              </p>
              <p style={{ margin: 0 }}>Will be trying it out for sure!</p>
            </Testimonial>
            <Testimonial
              href="https://twitter.com/Julien_Delort/status/1730949885891842315"
              author={
                <TestimonialAuthor
                  name="Julien Delort"
                  handle="Julien_Delort"
                  avatar="https://github.com/JulienDelort.png"
                />
              }
            >
              <p style={{ margin: 0 }}>
                I was _hooked_ at &quot;no build step&quot;!
              </p>
            </Testimonial>
            <Testimonial
              href="https://twitter.com/b_e_n_t_e_n_/status/1733210680030072993"
              author={
                <TestimonialAuthor
                  name="Benton Boychuk-Chorney"
                  handle="b_e_n_t_e_n_"
                  avatar="https://github.com/b3nten.png"
                />
              }
            >
              <p style={{ margin: 0 }}>
                I’m curious if there is a &quot;catch&quot; to css hooks,
                because from first glance it seems too good to be true!
              </p>
            </Testimonial>
          </div>
        </Section>
      </div>
    </main>
  );
}

function InstallCommand({ framework }: { framework: string }) {
  const [copied, setCopied] = useState(false);
  const command = `npm i @css-hooks/${framework.toLowerCase()}${version.includes("-next.") ? "@next" : ""}`;
  return (
    <div
      style={mergeStyles(
        {
          display: "flex",
          alignItems: "center",
          gap: "0.5em",
          fontFamily: monospace,
          fontSize: "0.75em",
          lineHeight: 4 / 3,
          color: gray(55),
        },
        on(dark, {
          color: gray(47),
        }),
      )}
    >
      <span>{command}</span>
      <button
        title={copied ? "Copied!" : "Copy to clipboard"}
        onClick={() => {
          navigator.clipboard.writeText(command).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          });
        }}
        style={mergeStyles(
          {
            background: "none",
            border: "none",
            padding: 0,
            cursor: "pointer",
            color: "inherit",
            display: "flex",
            alignItems: "center",
            borderRadius: 4,
            outlineWidth: 0,
            outlineStyle: "solid",
            outlineColor: purple(20),
            outlineOffset: 2,
          },
          on(and(intent, light), {
            color: gray(65),
          }),
          on(and("&:active", light), {
            color: gray(75),
          }),
          on(and(intent, dark), {
            color: gray(25),
          }),
          on(and("&:active", dark), {
            color: white,
          }),
          on(dark, {
            outlineColor: purple(50),
          }),
          on("&:focus-visible", {
            outlineWidth: 2,
          }),
        )}
      >
        {copied ? <CheckIcon /> : <ContentCopyIcon />}
      </button>
    </div>
  );
}

function CtaButton({
  theme = "secondary",
  ...linkProps
}: {
  children: ReactNode;
  to: string;
  theme?: "primary" | "secondary" | "subtle";
}) {
  const primary = `&.a`;
  const secondary = "&.b";
  const subtle = `&.c`;
  return (
    <Link
      className={extractClassName({ primary, secondary, subtle }[theme])}
      style={mergeStyles(
        {
          display: "inline-flex",
          justifyContent: "center",
          textDecoration: "none",
          paddingBlock: 16,
          paddingInline: 48,
          fontSize: "1.25em",
          letterSpacing: "-0.025em",
          fontWeight: 400,
          lineHeight: 1,
          borderRadius: 6,
          outlineWidth: 0,
          outlineStyle: "solid",
          outlineColor: purple(20),
          outlineOffset: 2,
        },
        on("&:focus-visible", {
          outlineWidth: 2,
        }),
        on(
          light,
          mergeStyles(
            {
              background: white,
              color: black,
            },
            on(
              primary,
              mergeStyles(
                {
                  background: purple(61),
                },
                on(intent, {
                  background: purple(64),
                }),
                on("&:active", {
                  background: purple(67),
                }),
              ),
            ),
            on(
              secondary,
              mergeStyles(
                {
                  color: purple(61),
                },
                on(intent, {
                  color: purple(64),
                }),
                on("&:active", {
                  color: purple(67),
                }),
              ),
            ),
            on(
              subtle,
              mergeStyles(
                {
                  background: gray(12),
                  color: gray(55),
                },
                on(intent, {
                  background: gray(15),
                  color: gray(58),
                }),
                on("&:active", {
                  background: gray(18),
                  color: gray(61),
                }),
              ),
            ),
          ),
        ),
        on(
          dark,
          mergeStyles(
            {
              background: black,
              color: white,
              outlineColor: purple(50),
            },
            on(
              primary,
              mergeStyles(
                {
                  background: gray(15),
                  color: purple(90),
                },
                on(intent, {
                  background: gray(12),
                }),
                on("&:active", {
                  background: gray(9),
                }),
              ),
            ),
            on(
              secondary,
              mergeStyles(
                {
                  background: purple(90),
                },
                on(intent, {
                  background: purple(88),
                }),
                on("&:active", {
                  background: purple(86),
                }),
              ),
            ),
            on(
              subtle,
              mergeStyles(
                {
                  background: gray(80),
                },
                on(intent, {
                  background: gray(78),
                }),
                on("&:active", {
                  background: gray(76),
                }),
              ),
            ),
          ),
        ),
        on(or(and(light, primary), and(dark, secondary), and(dark, subtle)), {
          color: white,
        }),
      )}
      {...linkProps}
    />
  );
}

function Section({
  children,
  title,
}: {
  children?: ReactNode;
  title?: ReactNode;
}) {
  return (
    <section>
      <Block>
        <ScreenReaderOnly>
          <h1>{title}</h1>
        </ScreenReaderOnly>
        <div>{children}</div>
      </Block>
    </section>
  );
}

function CodeWindow({ children }: { children: ReactNode }) {
  const bg = mergeStyles(
    { backgroundColor: white },
    on(dark, { backgroundColor: withAlpha(gray(95), 0.45) }),
  );
  const border = mergeStyles(
    { borderColor: gray(19) },
    on(dark, { borderColor: withAlpha(gray(55), 0.25) }),
  );
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "stretch",
        height: "100%",
      }}
    >
      <div
        style={mergeStyles(
          {
            display: "flex",
            padding: 7,
            gap: 4,
            borderWidth: 1,
            borderStyle: "solid",
            borderTopLeftRadius: 8,
            borderTopRightRadius: 8,
          },
          bg,
          border,
        )}
      >
        {[0, 1, 2].map(i => (
          <div
            key={i}
            style={mergeStyles(
              {
                width: 12,
                aspectRatio: 1,
                borderRadius: 999,
                background: gray(19),
              },
              on(dark, { background: withAlpha(white, 0.15) }),
            )}
          />
        ))}
      </div>
      <div
        style={mergeStyles(
          {
            flex: 1,
            borderWidth: 1,
            borderStyle: "solid",
            borderBottomLeftRadius: 8,
            borderBottomRightRadius: 8,
            padding: 16,
            overflow: "auto",
          },
          bg,
          border,
        )}
      >
        {children}
      </div>
    </div>
  );
}

function Demo({
  source,
  preview,
  title,
  icon,
}: {
  source: string;
  preview: ReactNode;
  title: ReactNode;
  icon: ReactNode;
}) {
  return (
    <section>
      <Block>
        <div
          style={mergeStyles(
            {
              position: "relative",
              overflow: "hidden",
              borderRadius: 16,
              background: gray(11),
              padding: 24,
              boxShadow: `inset 0 1px 0 ${gray(19)}, 0 2px 8px ${withAlpha(black, 0.15)}`,
            },
            on(dark, {
              background: [
                `radial-gradient(ellipse 120% 100% at center top, ${withAlpha(gray(50), 0.3)}, ${withAlpha(gray(55), 0.1)} 55%, transparent 85%)`,
                gray(93),
              ].join(", "),
              boxShadow: `inset 0 1px 0 ${withAlpha(white, 0.07)}, 0 2px 8px ${black}`,
            }),
          )}
        >
          {/* Card header */}
          <div
            style={{
              position: "relative",
              zIndex: 1,
              display: "flex",
              alignItems: "center",
              gap: 16,
              marginBottom: 16,
            }}
          >
            <div
              style={mergeStyles(
                {
                  width: 28,
                  height: 28,
                  borderRadius: 6,
                  border: `1px solid ${gray(19)}`,
                  backgroundColor: gray(14),
                  display: "grid",
                  placeItems: "center",
                  flexShrink: 0,
                  color: gray(51),
                },
                on(dark, {
                  border: `1px solid ${withAlpha(gray(55), 0.25)}`,
                  backgroundColor: withAlpha(gray(60), 0.3),
                  color: gray(40),
                }),
              )}
            >
              {icon}
            </div>
            <span
              style={mergeStyles(
                {
                  color: gray(70),
                  fontWeight: 700,
                  letterSpacing: "-0.01em",
                },
                on(dark, { color: gray(20) }),
              )}
            >
              {title}
            </span>
          </div>
          {/* Panels */}
          <div
            style={mergeStyles(
              {
                position: "relative",
                zIndex: 1,
                display: "flex",
                alignItems: "stretch",
                flexDirection: "column-reverse",
                gap: 16,
              },
              on("@media (width >= 44em)", {
                flexDirection: "row",
              }),
            )}
          >
            <div style={{ flex: 1 }}>
              <CodeWindow>
                <Preformatted dangerouslySetInnerHTML={{ __html: source }} />
              </CodeWindow>
            </div>
            <div
              style={mergeStyles(
                {
                  flex: 1,
                  minHeight: 280,
                  display: "grid",
                  placeItems: "center",
                  borderRadius: 8,
                  backgroundColor: white,
                  backgroundSize: "5px 24px, 24px 5px",
                  border: `1px solid ${gray(19)}`,
                },
                on(dark, {
                  backgroundColor: withAlpha(gray(95), 0.25),
                  border: `1px solid ${withAlpha(gray(55), 0.25)}`,
                }),
              )}
            >
              {preview}
            </div>
          </div>
        </div>
      </Block>
    </section>
  );
}

function UserInteractionDemoSource() {
  return (
    <SyntaxHighlighter language="tsx">{`<button
  style={mergeStyles(
    {
      background: "${blue(60)}",
      color: "${white}",
    },
    on("&:hover", {
      background: "${blue(50)}",
    }),
    on("&:active", {
      background: "${red(50)}",
    })
  })}
>
  Save changes
</button>`}</SyntaxHighlighter>
  );
}

function UserInteractionDemoPreview() {
  return (
    <button
      style={mergeStyles(
        {
          margin: 0,
          padding: "0.75em 1em",
          borderRadius: "0.5em",
          border: 0,
          fontFamily: "sans-serif",
          fontWeight: 700,
          fontSize: "1em",
          lineHeight: 1,
          background: blue(60),
          color: white,
        },
        on("&:hover", {
          background: blue(50),
        }),
        on("&:active", {
          background: red(50),
        }),
      )}
    >
      Save changes
    </button>
  );
}

function ResponsiveDemoSource() {
  return (
    <SyntaxHighlighter language="tsx">{`<span
  style={mergeStyles(
    { display: "none" },
    on("@container (width >= 50px)", {
      display: "revert-layer"
    }),
    on("@container (width >= 100px)", {
      display: "none"
    })
  )}
>
  sm
</span>
<span
  style={mergeStyles(
    { display: "none" },
    on("@container (width >= 100px)", {
      display: "revert-layer"
    })
  )}
>
  lg
</span>`}</SyntaxHighlighter>
  );
}

function ResponsiveDemoPreview() {
  const scale = 150;

  const [width, setWidth] = useState(scale);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={mergeStyles(
          {
            background: white,
            color: black,
            fontFamily: "sans-serif",
            fontWeight: 700,
            fontSize: "3em",
            height: scale,
            width,
            display: "grid",
            placeItems: "center",
            containerType: "inline-size",
          },
          on(dark, {
            background: black,
            color: white,
          }),
          on(not(dark), {
            boxShadow: `inset 0 0 0 1px ${gray(20)}`,
          }),
        )}
      >
        <span
          style={mergeStyles(
            {
              display: "none",
              fontSize: "0.5em",
              lineHeight: 4 / 3,
            },
            on("@container (width >= 50px)", {
              display: "revert-layer",
            }),
            on("@container (width >= 100px)", {
              display: "none",
            }),
          )}
        >
          sm
        </span>
        <span
          style={mergeStyles(
            { display: "none" },
            on("@container (width >= 100px)", {
              display: "revert-layer",
            }),
          )}
        >
          lg
        </span>
      </div>
      <label>
        <ScreenReaderOnly>Container width</ScreenReaderOnly>
        <input
          type="range"
          style={{ width: scale }}
          max={scale}
          value={width}
          onInput={e => {
            setWidth(parseInt(e.currentTarget.value));
          }}
        />
      </label>
    </div>
  );
}

function InheritedStateDemoSource() {
  return (
    <SyntaxHighlighter language="tsx">{`<div
  style={mergeStyles(
    { padding: 24 },
    on("&:hover", enable("%active"))
  )}
>
  Hover parent
  <span
    style={mergeStyles(
      { color: "gray" },
      on("%active", { color: "purple" })
    )}
  >
    Child responds
  </span>
</div>`}</SyntaxHighlighter>
  );
}

function InheritedStateDemoPreview() {
  return (
    <div
      style={mergeStyles(
        {
          display: "flex",
          flexDirection: "column",
          gap: 12,
          minWidth: 160,
          padding: 20,
          borderRadius: 8,
          borderWidth: 1,
          borderStyle: "solid",
          borderColor: gray(20),
          background: gray(10),
          color: gray(60),
          fontFamily: "sans-serif",
          fontWeight: 700,
        },
        on(dark, {
          borderColor: gray(70),
          background: gray(85),
          color: gray(30),
        }),
        on("&:hover", enable("%active")),
      )}
    >
      <span style={{ fontSize: "0.75em" }}>Hover parent</span>
      <span
        style={mergeStyles(
          {
            padding: 12,
            borderRadius: 6,
            background: white,
            color: gray(60),
            textAlign: "center",
            boxShadow: `inset 0 0 0 1px ${gray(20)}`,
          },
          on(dark, {
            background: gray(90),
            color: gray(30),
            boxShadow: `inset 0 0 0 1px ${gray(70)}`,
          }),
          on("%active", {
            background: purple(60),
            color: white,
            boxShadow: "none",
          }),
        )}
      >
        Child responds
      </span>
    </div>
  );
}

function TestimonialAuthor({
  name,
  handle,
  avatar,
}: {
  name: string;
  handle: string;
  avatar: string;
}) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateAreas: "'avatar name' 'avatar handle'",
        gridTemplateColumns: "auto 1fr",
        rowGap: 0,
        columnGap: 16,
      }}
    >
      <div
        style={{ display: "flex", alignItems: "center", gridArea: "avatar" }}
      >
        <img
          src={avatar}
          alt={name}
          width={48}
          height={48}
          style={{ gridArea: "photo", borderRadius: 999 }}
        />
      </div>
      <div style={{ gridArea: "name" }}>{name}</div>
      <div
        style={mergeStyles(
          { gridArea: "handle", color: gray(50) },
          on(dark, { color: gray(45) }),
        )}
      >{`@${handle}`}</div>
    </div>
  );
}

function Testimonial({
  author,
  children,
  href,
}: {
  author: ReactNode;
  children: ReactNode;
  href: string;
}) {
  return (
    <blockquote style={{ display: "contents" }} cite={href}>
      <a
        href={href}
        style={mergeStyles(
          {
            textDecoration: "none",
            color: "inherit",
            background: white,
            flexDirection: "column",
            gap: 16,
            padding: 32,
            outlineWidth: 0,
            outlineOffset: 2,
            outlineColor: purple(20),
            outlineStyle: "solid",
          },
          on("&:focus-visible", {
            outlineWidth: 2,
          }),
          on("&:active", {
            boxShadow: `0 0 0 1px ${gray(20)}`,
          }),
          on(dark, {
            boxShadow: `inset 0 0 0 1px ${gray(70)}`,
            background: gray(90),
            outlineColor: purple(50),
          }),
          on(and(dark, "&:active"), {
            background: gray(85),
          }),
        )}
      >
        <div>{author}</div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "1em",
            marginTop: "1em",
          }}
        >
          {children}
        </div>
      </a>
    </blockquote>
  );
}

function DemoIconSvg({ children }: { children: ReactElement }) {
  const size = "14px";
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      style={{
        minWidth: size,
        maxWidth: size,
        minHeight: size,
        maxHeight: size,
      }}
    >
      {children}
    </svg>
  );
}

function UserInteractionIcon() {
  return (
    <DemoIconSvg>
      <path
        d="M13.64,21.97C13.14,22.21 12.54,22 12.31,21.5L10.13,16.76L7.62,18.78C7.45,18.92 7.24,19 7,19A1,1 0 0,1 6,18V3A1,1 0 0,1 7,2C7.24,2 7.47,2.09 7.64,2.23L7.65,2.22L19.14,11.86C19.57,12.22 19.62,12.85 19.27,13.27C19.12,13.45 18.91,13.57 18.7,13.61L15.54,14.23L17.74,18.96C18,19.46 17.76,20.05 17.26,20.28L13.64,21.97Z"
        fill="currentColor"
      />
    </DemoIconSvg>
  );
}

function InheritedStateIcon() {
  return (
    <DemoIconSvg>
      <path
        d="M4 3h8v6H9v2h7v3h4v7h-8v-7h3v-1H8v1H4v7H0v-7h4v-3h3V9H4V3Zm2 2v2h4V5H6Zm8 11v3h4v-3h-4ZM2 16v3h4v-3H2Z"
        fill="currentColor"
      />
    </DemoIconSvg>
  );
}

function ResponsiveIcon() {
  return (
    <DemoIconSvg>
      <path
        d="M4 6h18V4H4c-1.1 0-2 .9-2 2v11H0v3h14v-3H4V6zm19 2h-6c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h6c.55 0 1-.45 1-1V9c0-.55-.45-1-1-1zm-1 9h-4v-7h4v7z"
        fill="currentColor"
      />
    </DemoIconSvg>
  );
}

function Code({ children }: { children?: ReactNode }) {
  return (
    <code
      style={mergeStyles(
        { color: teal(60), fontFamily: monospace },
        on(dark, { color: teal(30) }),
      )}
    >
      {children}
    </code>
  );
}
