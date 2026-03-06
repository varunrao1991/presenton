"use client";

import React, { memo } from "react";
import { ArrowDown, ArrowUp, Lock, Sparkles } from "lucide-react";
import { templates } from "@/app/presentation-templates";
import { TemplateLayoutsWithSettings, TemplateWithData } from "@/app/presentation-templates/utils";
import { TemplateFlowStep } from "@/app/presentation-templates/flow";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

const LayoutPreview = memo(({ layout }: { layout: TemplateWithData }) => {
    const LayoutComponent = layout.component;

    return (
        <div className="relative overflow-hidden rounded-lg border border-slate-200 bg-slate-50 aspect-video">
            <div className="absolute inset-0 z-10 bg-transparent" />
            <div
                className="origin-top-left scale-[0.12]"
                style={{ width: "833.33%", height: "833.33%" }}
            >
                <LayoutComponent data={layout.sampleData} />
            </div>
        </div>
    );
});

LayoutPreview.displayName = "LayoutPreview";

interface TemplateFlowConfiguratorProps {
    selectedTemplateId: string | null;
    selectedFlow: TemplateFlowStep[];
    onSelectTemplate: (template: TemplateLayoutsWithSettings) => void;
    onToggleStep: (stepId: string, enabled: boolean) => void;
    onMoveStep: (stepId: string, direction: "up" | "down") => void;
}

function TemplateFlowConfigurator({
    selectedTemplateId,
    selectedFlow,
    onSelectTemplate,
    onToggleStep,
    onMoveStep,
}: TemplateFlowConfiguratorProps) {
    return (
        <div className="space-y-6">
            <div className="space-y-2">
                <h3 className="text-base font-normal font-unbounded text-slate-900">Template</h3>
                <p className="text-sm text-slate-500 font-syne">
                    Pick the built-in template first. Then adjust the template flow by enabling optional slides and changing the order.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                {templates.map((template) => {
                    const isSelected = template.id === selectedTemplateId;

                    return (
                        <Card
                            key={template.id}
                            className={[
                                "cursor-pointer overflow-hidden border transition-all duration-200",
                                isSelected
                                    ? "border-[#5141E5] shadow-[0_0_0_1px_rgba(81,65,229,0.2)]"
                                    : "border-slate-200 hover:border-slate-300",
                            ].join(" ")}
                            onClick={() => onSelectTemplate(template)}
                        >
                            <div className="border-b border-slate-200 bg-slate-50/70 p-4">
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <h4 className="text-sm font-semibold font-syne text-slate-900">{template.name}</h4>
                                        <p className="mt-1 text-xs text-slate-500 font-syne">{template.description}</p>
                                    </div>
                                    {isSelected ? (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-[#E9E2F8] px-2.5 py-1 text-xs font-medium text-[#5141E5]">
                                            <Sparkles className="h-3.5 w-3.5" />
                                            Active
                                        </span>
                                    ) : null}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2 p-4">
                                {template.layouts.slice(0, 4).map((layout) => (
                                    <LayoutPreview key={layout.layoutId} layout={layout} />
                                ))}
                            </div>
                        </Card>
                    );
                })}
            </div>

            {selectedTemplateId ? (
                <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 md:p-5">
                    <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
                        <div>
                            <h4 className="text-sm font-semibold font-syne text-slate-900">Template Flow</h4>
                            <p className="text-sm text-slate-500 font-syne">
                                Mandatory slides stay enabled. Optional slides can be turned on or off, and the whole sequence can be reordered.
                            </p>
                        </div>
                        <div className="text-xs font-medium font-syne text-slate-500">
                            {selectedFlow.filter((step) => step.required || step.enabled).length} active template slots
                        </div>
                    </div>

                    <div className="mt-4 space-y-3">
                        {selectedFlow.map((step, index) => {
                            const isActive = step.required || step.enabled;

                            return (
                                <div
                                    key={step.id}
                                    className={[
                                        "grid gap-3 rounded-xl border bg-white p-4 md:grid-cols-[auto_1fr_auto]",
                                        isActive ? "border-slate-200" : "border-slate-100 opacity-60",
                                    ].join(" ")}
                                >
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-slate-700">
                                        {index + 1}
                                    </div>

                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <p className="text-sm font-semibold font-syne text-slate-900">{step.layoutName}</p>
                                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-slate-600">
                                                {step.role}
                                            </span>
                                            {step.required ? (
                                                <span className="inline-flex items-center gap-1 rounded-full bg-slate-900 px-2 py-0.5 text-[11px] font-medium text-white">
                                                    <Lock className="h-3 w-3" />
                                                    Mandatory
                                                </span>
                                            ) : (
                                                <span className="rounded-full bg-[#E9E2F8] px-2 py-0.5 text-[11px] font-medium text-[#5141E5]">
                                                    Optional
                                                </span>
                                            )}
                                        </div>
                                        <p className="mt-1 text-sm text-slate-500 font-syne">{step.layoutDescription}</p>
                                    </div>

                                    <div className="flex items-center justify-between gap-2 md:justify-end">
                                        {!step.required ? (
                                            <div className="flex items-center gap-2 rounded-full border border-slate-200 px-3 py-2">
                                                <span className="text-xs font-medium text-slate-600">Include</span>
                                                <Switch
                                                    checked={step.enabled}
                                                    onCheckedChange={(checked) => onToggleStep(step.id, checked)}
                                                />
                                            </div>
                                        ) : null}

                                        <div className="flex items-center gap-1">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="icon"
                                                className="h-9 w-9"
                                                disabled={index === 0}
                                                onClick={() => onMoveStep(step.id, "up")}
                                            >
                                                <ArrowUp className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="icon"
                                                className="h-9 w-9"
                                                disabled={index === selectedFlow.length - 1}
                                                onClick={() => onMoveStep(step.id, "down")}
                                            >
                                                <ArrowDown className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            ) : null}
        </div>
    );
}

export default TemplateFlowConfigurator;
