import type { ComponentType } from "react";
import Email from "../../emails/email";
import EmailV2 from "../../emails/email_v2";
import { EDITOR_INTRO_LETTER_HTML } from "@/lib/editor-html";
import { sampleData, type NewsletterFormData } from "@/stores/newsLetterStore";

export const emailTemplateIds = ["ascend-newsletter", "template-two"] as const;

export type EmailTemplateId = (typeof emailTemplateIds)[number];

export type EmailTemplateDefinition = {
  id: EmailTemplateId;
  name: string;
  source: string;
  description: string;
  cardColor: string;
  component: ComponentType<{ data?: NewsletterFormData }>;
  previewData: NewsletterFormData;
};

export const DEFAULT_EMAIL_TEMPLATE_ID = "ascend-newsletter" satisfies EmailTemplateId;

export const emailTemplates: EmailTemplateDefinition[] = [
  {
    id: DEFAULT_EMAIL_TEMPLATE_ID,
    name: "Ascend Newsletter",
    source: "emails/email.tsx",
    description: "Primary newsletter layout used when creating campaigns.",
    cardColor: "#E63027",
    component: Email,
    previewData: sampleData,
  },
  {
    id: "template-two",
    name: "Editor Intro",
    source: "emails/email_v2.tsx",
    description:
      "Same newsletter layout with a letter written in the main article editor.",
    cardColor: "#141414",
    component: EmailV2,
    previewData: {
      ...sampleData,
      mainArticle: {
        subTitle: null,
        title: "A Season of Shared Purpose",
        description: EDITOR_INTRO_LETTER_HTML,
      },
    },
  },
];

export function getEmailTemplate(id: string) {
  return emailTemplates.find((template) => template.id === id);
}

export function getEmailTemplateOrDefault(id: string) {
  return getEmailTemplate(id) ?? emailTemplates[0];
}
