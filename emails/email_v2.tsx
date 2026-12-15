import {
  Html,
  Head,
  Body,
  Container,
  Section,
  Row,
  Column,
  Img,
  Text,
  Heading,
  Button,
  Hr,
  Link,
  Preview,
} from "react-email";
import * as React from "react";
import { stripHtml, styleEditorHtml } from "../src/lib/editor-html";
import {
  emptyData,
  sampleData,
  type NewsletterFormData,
} from "../src/stores/newsLetterStore";
import { CiFacebook, CiInstagram, CiYoutube } from "react-icons/ci";

// ── Brand tokens ──────────────────────────────────────────────────────────────
const c = {
  red: "#E63027",
  ink: "#141414",
  body: "#3a3a3a",
  bg: "#ffffff",
  band: "#171717",
  bandSoft: "#d7d4d0",
  panel: "#f4f2ef",
  emailBg: "#d4d2ce",
};

const font = "'Helvetica Neue', Helvetica, Arial, sans-serif";

const LOGO =
  "https://www.image2url.com/r2/default/images/1780923702289-7a0fc625-dbde-4960-a99e-eb3f7dfe6f2e.png";

const val = (value: string | null | undefined, fallback = "") =>
  value ?? fallback;
const link = (value: string | null | undefined) => val(value, "#");

type EmailProps = {
  data?: NewsletterFormData;
};

type SpotlightContent = {
  image: string | null;
  title: string | null;
  description: string | null;
  link: string | null;
};

// ── Shared components ─────────────────────────────────────────────────────────
const SOCIAL_ICON_SIZE = 30;
const socialIconColor = "#ffffff";

function SocialLink({
  href,
  Icon,
  last = false,
}: {
  href: string;
  Icon: React.ComponentType<{ size?: number; color?: string }>;
  last?: boolean;
}) {
  return (
    <Link
      href={href}
      style={{
        display: "inline-block",
        textDecoration: "none",
        marginRight: last ? 0 : 10,
        verticalAlign: "middle",
        fontSize: 0,
      }}
    >
      <Icon size={SOCIAL_ICON_SIZE} color={socialIconColor} />
    </Link>
  );
}

// Eyebrow label (replaces CSS ::before line with a unicode dash)
function Eyebrow({
  children,
  light = false,
}: {
  children: React.ReactNode;
  light?: boolean;
}) {
  return (
    <Text
      style={{
        fontFamily: font,
        fontSize: 12,
        fontWeight: 800,
        letterSpacing: "0.16em",
        textTransform: "uppercase",
        color: light ? "#ff6a62" : c.red,
        margin: "0 0 14px",
        lineHeight: "1",
      }}
    >
      <span
        style={{
          display: "inline-block",
          width: 22,
          height: 2,
          backgroundColor: light ? c.red : c.red,
          verticalAlign: "middle",
          marginRight: 8,
        }}
      />
      {children}
    </Text>
  );
}

function SpotlightBlock({ spotlight }: { spotlight: SpotlightContent }) {
  return (
    <Section className="pad-h" style={{ padding: "56px 44px 32px" }}>
      <Row>
        <Column
          className="spotlight-img-col"
          style={{ width: 240, verticalAlign: "top" }}
        >
          <Img
            src={val(spotlight.image)}
            width={240}
            height={290}
            alt={val(spotlight.title, "Spotlight")}
            style={{
              display: "block",
              width: "100%",
              height: 290,
              objectFit: "cover",
              borderRadius: 4,
            }}
          />
        </Column>

        <Column
          className="spotlight-text-col"
          style={{ paddingLeft: 36, verticalAlign: "top" }}
        >
          <Eyebrow>In the Spotlight</Eyebrow>
          <Heading
            as="h2"
            style={{
              fontFamily: font,
              fontWeight: 800,
              fontSize: 30,
              lineHeight: "1.08",
              letterSpacing: "-0.015em",
              color: c.ink,
              margin: "2px 0 18px",
            }}
          >
            {val(spotlight.title)}
          </Heading>
          <Text
            style={{
              fontFamily: font,
              fontSize: 14.5,
              color: c.body,
              margin: 0,
              lineHeight: "1.75",
            }}
          >
            {val(spotlight.description)}
          </Text>
          <Button
            href={link(spotlight.link)}
            style={{
              display: "inline-block",
              marginTop: 24,
              backgroundColor: c.red,
              color: "#fff",
              fontFamily: font,
              fontWeight: 700,
              fontSize: 12,
              letterSpacing: "0.12em",
              textDecoration: "none",
              padding: "13px 28px",
              borderRadius: 30,
              textTransform: "uppercase",
            }}
          >
            READ MORE
          </Button>
        </Column>
      </Row>
    </Section>
  );
}

export default function EmailV2({ data = sampleData }: EmailProps) {
  const content = data ?? emptyData;
  const introHtml = styleEditorHtml(val(content.mainArticle.description));
  const introPlain = stripHtml(val(content.mainArticle.description));

  return (
    <Html lang="en">
      <Head>
        <style>{`
          @media only screen and (max-width: 600px) {
            /* Container */
            .email-container {
              margin: 0 !important;
              width: 100% !important;
              max-width: 100% !important;
            }

            /* Sections — react-email moves padding onto the inner cell */
            .pad-h > tbody > tr > td,
            .pad-h > tr > td,
            .pad-h-sm > tbody > tr > td,
            .pad-h-sm > tr > td {
              padding-left: 16px !important;
              padding-right: 16px !important;
            }

            /* Hero */
            .hero-nav { padding: 20px 16px 0 !important; }
            .hero-title-block { padding: 36px 16px 16px !important; }
            .hero-h1 { font-size: 32px !important; line-height: 1.1 !important; }
            .hero-bg {
              width: 100% !important;
              height: auto !important;
              aspect-ratio: 16 / 9 !important;
            }

            /* Spotlight — stack image above text */
            .spotlight-img-col,
            .spotlight-text-col {
              display: block !important;
              width: 100% !important;
            }
            .spotlight-img-col img { height: 220px !important; }
            .spotlight-text-col { padding-left: 0 !important; padding-top: 24px !important; }

            /* Blog band — stack text above image */
            .blog-img-col,
            .blog-text-col {
              display: block !important;
              width: 100% !important;
            }
            .blog-img-col img { height: 200px !important; }
            .blog-img-col { padding-left: 0 !important; padding-top: 20px !important; }
            .blog-text-col { padding-left: 0 !important; }

            /* More from the field — stack text above heading */
            .more-heading-col {
              display: block !important;
              width: 100% !important;
              max-width: 100% !important;
              min-width: 100% !important;
              padding-left: 0 !important;
              padding-top: 20px !important;
              box-sizing: border-box !important;
            }
            .more-text-col {
              display: block !important;
              width: 100% !important;
              max-width: 100% !important;
              min-width: 100% !important;
              padding-left: 0 !important;
              box-sizing: border-box !important;
            }
            .more-field-h {
              font-size: 32px !important;
              margin-bottom: 20px !important;
              width: 100% !important;
              max-width: 100% !important;
            }

            /* Footer buttons — stack */
            .footer-btn-wrap { display: block !important; }
            .footer-btn-primary { display: block !important; margin-right: 0 !important; margin-bottom: 12px !important; }
            .footer-btn-ghost { display: block !important; }

            /* Feature band heading */
            .blog-heading { font-size: 28px !important; }

            /* What's next heading */
            .whats-next-h { font-size: 22px !important; }
          }
        `}</style>
      </Head>
      <Preview>
        {val(content.heroTitle, "Ascend Coaching — The Newsletter, Issue 01")}
      </Preview>
      <Body
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: c.emailBg,
          fontFamily: font,
          WebkitFontSmoothing: "antialiased",
        }}
      >
        <Container
          className="email-container"
          style={{
            maxWidth: 700,
            margin: "32px auto",
            backgroundColor: c.bg,
          }}
        >
          {/* ── HERO ─────────────────────────────────────────────────────── */}
          <Section style={{ padding: 0 }}>
            <Row>
              <Column style={{ padding: 0, width: "100%" }}>
                <div
                  className="hero-bg"
                  style={{
                    backgroundImage: `url(${val(content.heroImage)})`,
                    backgroundSize: "cover",
                    backgroundPosition: "center 30%",
                    backgroundColor: "#4f5a63",
                    width: "100%",
                    aspectRatio: "16 / 9",
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  {/* Nav bar */}
                  <table
                    width="100%"
                    cellPadding={0}
                    cellSpacing={0}
                    className="hero-nav"
                    style={{ padding: "30px 44px 0" }}
                  >
                    <tbody>
                      <tr>
                        <td>
                          <Img
                            src={LOGO}
                            height={40}
                            alt="Ascend"
                            style={{ display: "block" }}
                          />
                        </td>
                      </tr>
                    </tbody>
                  </table>

                  {/* Hero title block */}
                  <table
                    width="100%"
                    cellPadding={0}
                    cellSpacing={0}
                    className="hero-title-block"
                    style={{ marginTop: "auto", padding: "24px 44px 28px" }}
                  >
                    <tbody>
                      <tr>
                        <td>
                          {/* Red accent bar */}
                          <div
                            style={{
                              width: 92,
                              height: 5,
                              backgroundColor: c.red,
                              marginBottom: 20,
                            }}
                          />
                          <Text
                            style={{
                              fontFamily: font,
                              fontSize: 13,
                              fontWeight: 800,
                              letterSpacing: "0.18em",
                              textTransform: "uppercase",
                              color: "#fff",
                              margin: "0 0 14px",
                              opacity: 0.92,
                            }}
                          >
                            {val(content.heroSubtitle)}
                          </Text>
                          <Heading
                            as="h1"
                            className="hero-h1"
                            style={{
                              fontFamily: font,
                              fontSize: 56,
                              fontWeight: 800,
                              lineHeight: "1",
                              letterSpacing: "-0.02em",
                              color: "#fff",
                              margin: 0,
                              maxWidth: 540,
                            }}
                          >
                            {val(content.heroTitle)}
                          </Heading>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </Column>
            </Row>
          </Section>

          {/* ── EDITOR INTRO ─────────────────────────────────────────────── */}
          <Section className="pad-h" style={{ padding: "48px 44px 24px" }}>
            <Row>
              <Column style={{ textAlign: "left" }}>
                {introHtml ? (
                  <div dangerouslySetInnerHTML={{ __html: introHtml }} />
                ) : (
                  <>
                    {val(content.mainArticle.title).trim() ? (
                      <Heading
                        as="h2"
                        style={{
                          fontFamily: font,
                          fontWeight: 700,
                          fontSize: 32,
                          color: c.ink,
                          letterSpacing: "-0.02em",
                          margin: "0 0 22px",
                          lineHeight: "1.2",
                          textAlign: "left",
                        }}
                      >
                        {val(content.mainArticle.title)}
                      </Heading>
                    ) : null}
                    {introPlain ? (
                      <Text
                        style={{
                          fontFamily: font,
                          fontSize: 16,
                          color: c.body,
                          margin: 0,
                          lineHeight: "1.7",
                          textAlign: "left",
                          whiteSpace: "pre-line",
                        }}
                      >
                        {introPlain}
                      </Text>
                    ) : null}
                  </>
                )}
              </Column>
            </Row>
          </Section>

          {/* ── SPOTLIGHT ────────────────────────────────────────────────── */}
          <SpotlightBlock spotlight={content.spotlight} />

          {/* ── FEATURE BAND ─────────────────────────────────────────────── */}
          <Section
            className="pad-h"
            style={{ backgroundColor: c.band, padding: "48px 44px 48px" }}
          >
            <Row>
              <Column>
                <Eyebrow light>On the Blog</Eyebrow>
                <Heading
                  as="h2"
                  className="blog-heading"
                  style={{
                    fontFamily: font,
                    fontWeight: 800,
                    fontSize: 40,
                    lineHeight: "1",
                    letterSpacing: "-0.015em",
                    color: "#fff",
                    margin: "0 0 28px",
                  }}
                >
                  {val(content.blog.title)}
                </Heading>
              </Column>
            </Row>
            <Row>
              {/* Feature text */}
              <Column
                className="blog-text-col"
                style={{ verticalAlign: "middle" }}
              >
                <Text
                  style={{
                    fontFamily: font,
                    fontSize: 14,
                    color: c.bandSoft,
                    margin: 0,
                    lineHeight: "1.7",
                  }}
                >
                  {val(content.blog.description)}
                </Text>
                <Link
                  href={link(content.blog.link)}
                  style={{
                    display: "inline-block",
                    marginTop: 18,
                    color: c.red,
                    fontFamily: font,
                    fontWeight: 800,
                    fontSize: 12,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    textDecoration: "none",
                  }}
                >
                  Read More →
                </Link>
              </Column>
              {/* Feature image */}
              <Column
                className="blog-img-col"
                style={{ width: 240, paddingLeft: 36, verticalAlign: "middle" }}
              >
                <Img
                  src={val(content.blog.image)}
                  width={240}
                  height={150}
                  alt={val(content.blog.title, "Blog feature")}
                  style={{
                    display: "block",
                    width: "100%",
                    height: 150,
                    objectFit: "cover",
                    borderRadius: 4,
                  }}
                />
              </Column>
            </Row>
          </Section>

          {/* ── MORE FROM THE FIELD ──────────────────────────────────────── */}
          {val(content.blog.subBlog.title).trim() ? (
            <Section
              className="pad-h"
              style={{ backgroundColor: c.band, padding: "0 44px 56px" }}
            >
              <Hr
                style={{
                  borderColor: "rgba(255,255,255,0.12)",
                  margin: "0 0 40px",
                }}
              />
              <Row>
                {/* Text + ghost CTA */}
                <Column
                  className="more-text-col"
                  style={{ verticalAlign: "top" }}
                >
                  <Text
                    style={{
                      fontFamily: font,
                      fontSize: 14,
                      color: c.bandSoft,
                      margin: "0 0 24px",
                      lineHeight: "1.7",
                    }}
                  >
                    {val(content.blog.subBlog.description)}
                  </Text>
                  <Link
                    href={link(content.blog.subBlog.link)}
                    style={{
                      display: "inline-block",
                      marginTop: 18,
                      color: c.red,
                      fontFamily: font,
                      fontWeight: 800,
                      fontSize: 12,
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      textDecoration: "none",
                    }}
                  >
                    Read More →
                  </Link>
                </Column>
                {/* Big heading */}
                <Column
                  className="more-heading-col"
                  style={{ width: 240, paddingLeft: 36, verticalAlign: "top" }}
                >
                  <Heading
                    as="h2"
                    className="more-field-h"
                    style={{
                      fontFamily: font,
                      fontWeight: 800,
                      fontSize: 42,
                      lineHeight: "1.02",
                      letterSpacing: "-0.02em",
                      color: "#fff",
                      margin: 0,
                    }}
                  >
                    {val(content.blog.subBlog.title)}
                  </Heading>
                </Column>
              </Row>
            </Section>
          ) : null}

          {/* ── SPOTLIGHT 2 ──────────────────────────────────────────────── */}
          <SpotlightBlock spotlight={content.spotlight2} />

          {/* ── FULL-BLEED IMAGE ─────────────────────────────────────────── */}
          {/* Note: true CSS overlay not possible in email; dark caption band below image */}
          <Section style={{ padding: 0 }}>
            <Row>
              <Column>
                <Img
                  src={val(content.sideLines.image)}
                  width="100%"
                  alt={val(content.sideLines.title, "Featured image")}
                  style={{
                    display: "block",
                    width: "100%",
                    height: 300,
                    objectFit: "cover",
                    objectPosition: "center 35%",
                  }}
                />
              </Column>
            </Row>
            <Row>
              <Column
                className="pad-h"
                style={{ backgroundColor: c.band, padding: "28px 44px 32px" }}
              >
                <Eyebrow light>From the Sidelines</Eyebrow>
                <Heading
                  as="h3"
                  style={{
                    fontFamily: font,
                    fontWeight: 800,
                    fontSize: 26,
                    color: "#fff",
                    margin: "0 0 16px",
                    letterSpacing: "-0.015em",
                    lineHeight: "1.22",
                    maxWidth: 520,
                  }}
                >
                  {val(content.sideLines.title)}
                </Heading>
                <Link
                  href={link(content.sideLines.link)}
                  style={{
                    color: c.red,
                    fontFamily: font,
                    fontWeight: 800,
                    fontSize: 12,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    textDecoration: "none",
                  }}
                >
                  Read More →
                </Link>
              </Column>
            </Row>
          </Section>

          {/* ── WHAT'S NEXT ──────────────────────────────────────────────── */}
          <Section
            className="pad-h"
            style={{ backgroundColor: c.panel, padding: "52px 44px" }}
          >
            <Row>
              <Column style={{ textAlign: "center" }}>
                <Text
                  style={{
                    fontFamily: font,
                    fontSize: 12,
                    fontWeight: 800,
                    letterSpacing: "0.16em",
                    textTransform: "uppercase",
                    color: c.red,
                    margin: "0 0 14px",
                  }}
                >
                  What&apos;s Next?
                </Text>
                <Heading
                  as="h2"
                  className="whats-next-h"
                  style={{
                    fontFamily: font,
                    fontWeight: 800,
                    fontSize: 26,
                    color: c.ink,
                    letterSpacing: "-0.01em",
                    margin: "0 auto 14px",
                    maxWidth: 520,
                    lineHeight: "1.3",
                  }}
                >
                  {val(content.whatNext.title)}
                </Heading>
                <Text
                  style={{
                    fontFamily: font,
                    fontSize: 14.5,
                    color: c.body,
                    margin: "0 auto",
                    maxWidth: 540,
                    lineHeight: "1.75",
                  }}
                >
                  {val(content.whatNext.description)}
                </Text>
              </Column>
            </Row>
          </Section>

          {/* ── FOOTER ───────────────────────────────────────────────────── */}
          <Section
            className="pad-h"
            style={{ backgroundColor: c.band, padding: "40px 44px 0" }}
          >
            {/* Logo */}
            <Row>
              <Column style={{ textAlign: "center", paddingBottom: 28 }}>
                <Img
                  src={LOGO}
                  height={44}
                  alt="Ascend"
                  style={{ display: "inline-block" }}
                />
              </Column>
            </Row>

            {/* CTA buttons */}
            <Row>
              <Column
                className="footer-btn-wrap"
                style={{ textAlign: "center", paddingBottom: 28 }}
              >
                <Button
                  href="https://ascendapp.ca/#contact"
                  className="footer-btn-primary"
                  style={{
                    display: "inline-block",
                    backgroundColor: c.red,
                    color: "#fff",
                    fontFamily: font,
                    fontWeight: 700,
                    fontSize: 12,
                    letterSpacing: "0.12em",
                    textDecoration: "none",
                    padding: "13px 28px",
                    borderRadius: 30,
                    textTransform: "uppercase",
                    marginRight: 14,
                  }}
                >
                  Book a Demo
                </Button>
                <Button
                  href="https://ascendapp.ca/#contact"
                  className="footer-btn-ghost"
                  style={{
                    display: "inline-block",
                    backgroundColor: "transparent",
                    color: "#fff",
                    fontFamily: font,
                    fontWeight: 700,
                    fontSize: 12,
                    letterSpacing: "0.12em",
                    textDecoration: "none",
                    padding: "12px 28px",
                    borderRadius: 30,
                    border: "1.5px solid rgba(255,255,255,0.4)",
                    textTransform: "uppercase",
                  }}
                >
                  Contact Us
                </Button>
              </Column>
            </Row>

            {/* Social links */}
            <Row>
              <Column style={{ textAlign: "center", paddingBottom: 24 }}>
                <SocialLink
                  href="https://www.youtube.com/@AscendSportsCoaching"
                  Icon={CiYoutube}
                />
                <SocialLink
                  href="https://instagram.com/ascendcoachingapp"
                  Icon={CiInstagram}
                />
                <SocialLink
                  href="https://www.facebook.com/people/Ascend-Coaching-App/61575932845041/"
                  Icon={CiFacebook}
                  last
                />
              </Column>
            </Row>

            <Hr
              style={{
                borderColor: "rgba(255,255,255,0.12)",
                margin: "0 0 22px",
              }}
            />

            {/* Contact links */}
            <Row>
              <Column style={{ textAlign: "center", paddingBottom: 0 }}>
                <Text
                  style={{
                    fontFamily: font,
                    fontSize: 13,
                    fontWeight: 600,
                    color: "#fff",
                    letterSpacing: "0.03em",
                    margin: 0,
                  }}
                >
                  <Link
                    href="https://ascendapp.ca/"
                    style={{ color: "#fff", textDecoration: "none" }}
                  >
                    ascendapp.ca
                  </Link>
                  &nbsp;&nbsp;·&nbsp;&nbsp;
                  <Link
                    href="mailto:contact@ascendapp.ca"
                    style={{ color: "#fff", textDecoration: "none" }}
                  >
                    contact@ascendapp.ca
                  </Link>
                </Text>
              </Column>
            </Row>

            <Hr
              style={{
                borderColor: "rgba(255,255,255,0.12)",
                margin: "22px 0 18px",
              }}
            />

            {/* Legal */}
            <Row>
              <Column style={{ textAlign: "center", paddingBottom: 28 }}>
                <Text
                  style={{
                    fontFamily: font,
                    fontSize: 11.5,
                    color: "rgba(255,255,255,0.55)",
                    letterSpacing: "0.02em",
                    lineHeight: "1.7",
                    margin: 0,
                  }}
                >
                  You are receiving this because you are subscribed to the
                  Ascend app.
                  <br />
                  <Link
                    href="{% unsubscribe_link %}"
                    style={{
                      color: "rgba(255,255,255,0.75)",
                      textDecoration: "underline",
                    }}
                  >
                    Unsubscribe
                  </Link>
                  &nbsp;·&nbsp;
                  <Link
                    href="https://ascendapp.ca/privacy"
                    style={{
                      color: "rgba(255,255,255,0.75)",
                      textDecoration: "underline",
                    }}
                  >
                    Privacy Policy
                  </Link>
                </Text>
              </Column>
            </Row>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}
