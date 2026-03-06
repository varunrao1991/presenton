/**
 * UploadPage Component
 * 
 * This component handles the presentation generation upload process, allowing users to:
 * - Configure presentation settings (slides, language)
 * - Input prompts
 * - Upload supporting documents
 * 
 * @component
 */

"use client";
import React, { useMemo, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { PromptInput } from "./PromptInput";
import { LanguageType, PresentationConfig, ToneType, VerbosityType } from "../type";
import SupportingDoc from "./SupportingDoc";
import { Button } from "@/components/ui/button";
import { ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { PresentationGenerationApi } from "../../services/api/presentation-generation";
import { OverlayLoader } from "@/components/ui/overlay-loader";
import Wrapper from "@/components/Wrapper";
import { trackEvent, MixpanelEvent } from "@/utils/mixpanel";
import { ConfigurationSelects } from "./ConfigurationSelects";
import TemplateFlowConfigurator from "./TemplateFlowConfigurator";
import { buildOrderedLayoutFromFlow, getEnabledTemplateFlow, getTemplateFlow, TemplateFlowStep } from "@/app/presentation-templates/flow";
import { templates } from "@/app/presentation-templates";
import { TemplateLayoutsWithSettings } from "@/app/presentation-templates/utils";

// Types for loading state
interface LoadingState {
  isLoading: boolean;
  message: string;
  duration?: number;
  showProgress?: boolean;
  extra_info?: string;
}

const UploadPage = () => {
  const router = useRouter();
  const pathname = usePathname();
  const defaultTemplate = useMemo(
    () => templates.find((template) => template.settings.default) ?? templates[0],
    []
  );

  // State management
  const [files, setFiles] = useState<File[]>([]);
  const [config, setConfig] = useState<PresentationConfig>({
    slides: null,
    language: LanguageType.English,
    prompt: "",
    tone: ToneType.Default,
    verbosity: VerbosityType.Standard,
    instructions: "",
    includeTableOfContents: false,
    includeTitleSlide: false,
    webSearch: false,
  });

  const [loadingState, setLoadingState] = useState<LoadingState>({
    isLoading: false,
    message: "",
    duration: 4,
    showProgress: false,
    extra_info: "",
  });
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateLayoutsWithSettings | null>(defaultTemplate);
  const [selectedFlow, setSelectedFlow] = useState<TemplateFlowStep[]>(
    defaultTemplate ? getTemplateFlow(defaultTemplate) : []
  );

  /**
   * Updates the presentation configuration
   * @param key - Configuration key to update
   * @param value - New value for the configuration
   */
  const handleConfigChange = (key: keyof PresentationConfig, value: any) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  /**
   * Validates the current configuration and files
   * @returns boolean indicating if the configuration is valid
   */
  const validateConfiguration = (): boolean => {
    if (!config.language) {
      toast.error("Please select a language");
      return false;
    }

    if (!config.prompt.trim() && files.length === 0) {
      toast.error("No Prompt or Document Provided");
      return false;
    }

    if (!selectedTemplate) {
      toast.error("Please select a template");
      return false;
    }

    if (getEnabledTemplateFlow(selectedFlow).length < 2) {
      toast.error("Enable at least two template slides");
      return false;
    }
    return true;
  };

  const handleTemplateSelect = (template: TemplateLayoutsWithSettings) => {
    setSelectedTemplate(template);
    setSelectedFlow(getTemplateFlow(template));
  };

  const handleToggleStep = (stepId: string, enabled: boolean) => {
    setSelectedFlow((prev) =>
      prev.map((step) =>
        step.id === stepId && !step.required ? { ...step, enabled } : step
      )
    );
  };

  const handleMoveStep = (stepId: string, direction: "up" | "down") => {
    setSelectedFlow((prev) => {
      const index = prev.findIndex((step) => step.id === stepId);
      if (index === -1) {
        return prev;
      }

      const targetIndex = direction === "up" ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= prev.length) {
        return prev;
      }

      const next = [...prev];
      const [step] = next.splice(index, 1);
      next.splice(targetIndex, 0, step);
      return next.map((item, order) => ({ ...item, order }));
    });
  };

  /**
   * Handles the presentation generation process
   */
  const handleGeneratePresentation = async () => {
    if (!validateConfiguration()) return;

    try {
      await handlePresentationGeneration();
    } catch (error) {
      handleGenerationError(error);
    }
  };

  const handlePresentationGeneration = async () => {
    setLoadingState({
      isLoading: true,
      message: "Generating presentation from template...",
      showProgress: true,
      duration: 90,
      extra_info: files.length > 0 ? "Documents are being processed along with the template plan." : "",
    });

    let documentPaths: string[] = [];

    if (files.length > 0) {
      trackEvent(MixpanelEvent.Upload_Upload_Documents_API_Call);
      const uploadResponse = await PresentationGenerationApi.uploadDoc(files);
      documentPaths = uploadResponse;
    }

    trackEvent(MixpanelEvent.Upload_Create_Presentation_API_Call);
    const response = await PresentationGenerationApi.generatePresentation({
      content: config?.prompt ?? "",
      file_paths: documentPaths,
      language: config?.language ?? "",
      tone: config?.tone,
      verbosity: config?.verbosity,
      instructions: config?.instructions || null,
      web_search: !!config?.webSearch,
      layout: buildOrderedLayoutFromFlow(selectedTemplate!, selectedFlow),
    });

    const editPath = response.edit_path;
    trackEvent(MixpanelEvent.Navigation, { from: pathname, to: editPath });
    router.push(editPath);
  };

  /**
   * Handles errors during presentation generation
   */
  const handleGenerationError = (error: any) => {
    console.error("Error in upload page", error);
    setLoadingState({
      isLoading: false,
      message: "",
      duration: 0,
      showProgress: false,
    });
    toast.error("Error", {
      description: error.message || "Error in upload page.",
    });
  };

  return (
    <Wrapper className="pb-10 lg:max-w-[82%] 2xl:max-w-[88rem]">
      <OverlayLoader
        show={loadingState.isLoading}
        text={loadingState.message}
        showProgress={loadingState.showProgress}
        duration={loadingState.duration}
        extra_info={loadingState.extra_info}
      />
      <div className="rounded-2xl border border-slate-200/70 bg-white/80 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-white/60" >
        <div className="flex flex-col gap-4 md:items-center md:flex-row justify-between p-4">
          <div >
            <h2 className="text-lg font-unbounded tracking-tight text-slate-900 ">Configuration</h2>
            <p className="text-sm text-slate-500 font-syne">Define the context, choose a built-in template, and let the backend generate the full slide set in that template order.</p>
          </div>
          <ConfigurationSelects
            config={config}
            onConfigChange={handleConfigChange}
          />
        </div>
        <div className="border-t border-slate-200/70" />

        <div className="p-4 md:p-6">
          <h3 className="text-base font-normal font-unbounded  text-slate-900 mb-2">Content</h3>
          <div className="relative">
          <PromptInput
              value={config.prompt}
              onChange={(value) => handleConfigChange("prompt", value)}
              data-testid="prompt-input"
            />
          </div>
        </div>
        <div className="border-t border-slate-200/70" />
        <div className="p-4 md:p-6">
          <TemplateFlowConfigurator
            selectedTemplateId={selectedTemplate?.id ?? null}
            selectedFlow={selectedFlow}
            onSelectTemplate={handleTemplateSelect}
            onToggleStep={handleToggleStep}
            onMoveStep={handleMoveStep}
          />
        </div>
        <div className="border-t border-slate-200/70" />
        <div className="p-4 md:p-6">
          <h3 className="text-base font-normal font-unbounded text-slate-900 mb-2">Attachments (optional)</h3>


          <SupportingDoc
            files={[...files]}
            onFilesChange={setFiles}
            data-testid="file-upload-input"
          />
        </div>
        <div className="border-t border-slate-200/70" />

        <div className="p-4 md:p-6">
          <Button
            onClick={handleGeneratePresentation}
            className="w-full rounded-[28px] flex items-center justify-center py-5 bg-[#5141e5] text-white font-syne font-semibold text-lg hover:bg-[#5141e5]/85 focus-visible:ring-2 focus-visible:ring-[#5141e5]/40"
            data-testid="next-button"
          >
            <span>Generate Presentation</span>
            <ChevronRight className="!w-5 !h-5 ml-1.5" />
          </Button>
        </div>



      </div>
    </Wrapper>
  );
};

export default UploadPage;
