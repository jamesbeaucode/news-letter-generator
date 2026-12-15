import { useMutation, useQuery } from "convex/react";
import { render } from "react-email";
import { useRef, useState } from "react";
import { PlusIcon } from "@phosphor-icons/react";
import { api } from "../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { EmailPreviewModal } from "@/components/email-preview-modal";
import { NewsletterCard } from "@/components/newsletter-card";
import {
  emailTemplateIds,
  emailTemplates,
  getEmailTemplateOrDefault,
  type EmailTemplateId,
} from "@/lib/email-templates";
import type { NewsletterFormData } from "@/stores/newsLetterStore";
import type { SavedNewsletter } from "@/stores/newslettersStore";

type NewsletterPageProps = {
  onCreateNewsletter: () => void;
  onEditNewsletter: (newsletterId: SavedNewsletter["_id"]) => void;
};

function isEmailTemplateId(id: string): id is EmailTemplateId {
  return (emailTemplateIds as readonly string[]).includes(id);
}

function toFormData(data: SavedNewsletter["data"]): NewsletterFormData {
  return {
    ...data,
    blog: {
      ...data.blog,
      subBlog: {
        title: data.blog.subBlog.title,
        description: data.blog.subBlog.description,
        link: data.blog.subBlog.link ?? null,
      },
    },
  };
}

export function NewsletterPage({
  onCreateNewsletter,
  onEditNewsletter,
}: NewsletterPageProps) {
  const newsletters = useQuery(api.newsletters.list);
  const removeNewsletter = useMutation(api.newsletters.remove);
  const updateNewsletter = useMutation(api.newsletters.update);

  const [previewNewsletter, setPreviewNewsletter] =
    useState<SavedNewsletter | null>(null);
  const [previewTemplateId, setPreviewTemplateId] =
    useState<EmailTemplateId>("ascend-newsletter");
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);
  const [previewNotice, setPreviewNotice] = useState<string | null>(null);
  const [isRenderingPreview, setIsRenderingPreview] = useState(false);
  const [isSavingTemplate, setIsSavingTemplate] = useState(false);
  const [copyStatus, setCopyStatus] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<SavedNewsletter["_id"] | null>(
    null,
  );
  const renderSeq = useRef(0);

  const renderPreview = async (
    newsletter: SavedNewsletter,
    templateId: EmailTemplateId,
  ) => {
    const seq = ++renderSeq.current;
    setIsRenderingPreview(true);
    try {
      const template = getEmailTemplateOrDefault(templateId);
      const TemplateComponent = template.component;
      const html = await render(
        <TemplateComponent data={toFormData(newsletter.data)} />,
      );
      if (seq !== renderSeq.current) return;
      setPreviewHtml(html);
    } catch (error) {
      if (seq !== renderSeq.current) return;
      setPreviewNotice(
        error instanceof Error ? error.message : "Failed to render preview",
      );
    } finally {
      if (seq === renderSeq.current) setIsRenderingPreview(false);
    }
  };

  const openPreview = (newsletter: SavedNewsletter) => {
    const templateId = isEmailTemplateId(newsletter.templateId)
      ? newsletter.templateId
      : "ascend-newsletter";
    setPreviewNewsletter(newsletter);
    setPreviewTemplateId(templateId);
    setPreviewHtml(newsletter.html);
    setPreviewNotice(null);
    void renderPreview(newsletter, templateId);
  };

  const closePreview = () => {
    renderSeq.current += 1;
    setPreviewNewsletter(null);
    setPreviewHtml(null);
    setPreviewNotice(null);
    setIsRenderingPreview(false);
  };

  const handleTemplateChange = (templateId: string) => {
    if (!previewNewsletter || !isEmailTemplateId(templateId)) return;
    setPreviewTemplateId(templateId);
    setPreviewNotice(null);
    void renderPreview(previewNewsletter, templateId);
  };

  const handleUseTemplate = async () => {
    if (
      !previewNewsletter ||
      !previewHtml ||
      isSavingTemplate ||
      isRenderingPreview ||
      previewTemplateId === previewNewsletter.templateId
    ) {
      return;
    }

    setIsSavingTemplate(true);
    setPreviewNotice(null);
    try {
      await updateNewsletter({
        id: previewNewsletter._id,
        newsletter: {
          title: previewNewsletter.title,
          html: previewHtml,
          data: previewNewsletter.data,
          templateId: previewTemplateId,
        },
      });
      setPreviewNewsletter({
        ...previewNewsletter,
        templateId: previewTemplateId,
        html: previewHtml,
      });
      setPreviewNotice("Template saved");
    } catch (error) {
      setPreviewNotice(
        error instanceof Error ? error.message : "Failed to save template",
      );
    } finally {
      setIsSavingTemplate(false);
    }
  };

  const copyHtml = async (html: string, label: string) => {
    try {
      await navigator.clipboard.writeText(html);
      setCopyStatus(label);
      setTimeout(() => setCopyStatus(null), 2000);
    } catch {
      setCopyStatus("Copy failed");
      setTimeout(() => setCopyStatus(null), 2000);
    }
  };

  const handleDelete = async (newsletter: SavedNewsletter) => {
    if (deletingId) return;

    setDeletingId(newsletter._id);
    try {
      await removeNewsletter({ id: newsletter._id });
    } finally {
      setDeletingId(null);
    }
  };

  const isLoading = newsletters === undefined;
  const usingSavedTemplate =
    previewNewsletter !== null &&
    previewTemplateId === previewNewsletter.templateId;

  return (
    <>
      <div className="flex flex-1 flex-col gap-4 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-medium">All newsletters</h2>
            <p className="text-xs text-muted-foreground">
              Saved newsletters with HTML previews.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {copyStatus && (
              <span className="text-xs text-muted-foreground">{copyStatus}</span>
            )}
            <Button type="button" size="sm" onClick={onCreateNewsletter}>
              <PlusIcon />
              Create Newsletter
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex min-h-[320px] flex-1 items-center justify-center rounded-xl border border-border bg-muted/30 px-6 py-16">
            <p className="text-sm text-muted-foreground">Loading newsletters...</p>
          </div>
        ) : newsletters.length === 0 ? (
          <div className="flex min-h-[320px] flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/30 px-6 py-16 text-center">
            <p className="mb-4 text-sm text-muted-foreground">
              No newsletters yet. Create your first one to get started.
            </p>
            <Button type="button" onClick={onCreateNewsletter}>
              <PlusIcon />
              Create Newsletter
            </Button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {newsletters.map((newsletter) => (
              <NewsletterCard
                key={newsletter._id}
                newsletter={newsletter}
                isDeleting={deletingId === newsletter._id}
                onPreview={() => openPreview(newsletter)}
                onEdit={() => onEditNewsletter(newsletter._id)}
                onCopy={() =>
                  copyHtml(newsletter.html, `Copied ${newsletter.title}`)
                }
                onDelete={() => handleDelete(newsletter)}
              />
            ))}
          </div>
        )}
      </div>

      <EmailPreviewModal
        html={previewHtml ?? ""}
        title={previewNewsletter?.title ?? "Email Preview"}
        open={Boolean(previewNewsletter)}
        onClose={closePreview}
        templateOptions={emailTemplates.map((template) => ({
          id: template.id,
          name: template.name,
        }))}
        templateId={previewTemplateId}
        onTemplateChange={handleTemplateChange}
        onUseTemplate={() => void handleUseTemplate()}
        useTemplateDisabled={
          !previewNewsletter ||
          !previewHtml ||
          isRenderingPreview ||
          isSavingTemplate ||
          usingSavedTemplate
        }
        useTemplateLabel={
          isSavingTemplate
            ? "Saving..."
            : usingSavedTemplate
              ? "Using this template"
              : "Use this template"
        }
        notice={
          isRenderingPreview ? "Updating preview..." : previewNotice
        }
      />
    </>
  );
}
