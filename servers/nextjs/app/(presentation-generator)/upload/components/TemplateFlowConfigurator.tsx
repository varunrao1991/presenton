"use client";

import React, { memo } from "react";
import { ArrowDown, ArrowUp, Lock } from "lucide-react";
import { defaultTemplates } from "@/app/presentation-templates";
import { TemplateLayoutsWithSettings, TemplateWithData } from "@/app/presentation-templates/utils";
import { TemplateFlowStep } from "@/app/presentation-templates/flow";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

const PREVIEW_CANVAS_WIDTH = 1600;
const PREVIEW_CANVAS_HEIGHT = 900;
const PREVIEW_SCALE = 0.19;

const LayoutPreview = memo(({ layout }: { layout: TemplateWithData }) => {
    const LayoutComponent = layout.component;

    return (
        <div className="relative aspect-[16/9] overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
            <div className="pointer-events-none absolute inset-0 z-10 ring-1 ring-inset ring-slate-200/80" />
            <div
                className="absolute left-0 top-0 origin-top-left"
                style={{
                    width: PREVIEW_CANVAS_WIDTH,
                    height: PREVIEW_CANVAS_HEIGHT,
                    transform: `scale(${PREVIEW_SCALE})`,
                    transformOrigin: "top left",
                }}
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

function getSlideStatus(step: TemplateFlowStep) {
    if (step.required) {
        return {
            label: "Locked",
            className: "bg-slate-900 text-white",
        };
    }

    if (step.enabled) {
        return {
            label: "Included",
            className: "bg-slate-100 text-slate-700",
        };
    }

    return {
        label: "Skipped",
        className: "bg-slate-100 text-slate-400",
    };
}

function TemplateFlowConfigurator({
    selectedTemplateId,
    selectedFlow,
    onSelectTemplate,
    onToggleStep,
    onMoveStep,
}: TemplateFlowConfiguratorProps) {
    const includedCount = selectedFlow.filter((step) => step.required || step.enabled).length;

    return (
        <div className="space-y-5">
            <div className="space-y-1.5">
                <h3 className="text-base font-medium font-unbounded text-slate-900">Template</h3>
                <p className="max-w-3xl text-sm leading-6 text-slate-500 font-syne">
                    Every template slide starts included. Locked slides are enforced by the template. Any unlocked slide can be turned off or moved in the sequence.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                {defaultTemplates.map((template) => {
                    const isSelected = template.id === selectedTemplateId;

                    return (
                        <Card
                            key={template.id}
                            className={[
                                "cursor-pointer overflow-hidden border bg-white transition-all duration-150",
                                isSelected
                                    ? "border-slate-900 shadow-[0_0_0_1px_rgba(15,23,42,0.08)]"
                                    : "border-slate-200 hover:border-slate-300 hover:shadow-sm",
                            ].join(" ")}
                            onClick={() => onSelectTemplate(template)}
                        >
                            <div className="border-b border-slate-200 bg-slate-50/70 px-4 py-3.5">
                                <div className="flex items-start justify-between gap-4">
                                    <div className="min-w-0">
                                        <h4 className="text-sm font-semibold font-syne text-slate-900">{template.name}</h4>
                                        <p className="mt-1 text-xs leading-5 text-slate-500 font-syne">{template.description}</p>
                                    </div>
                                    <div className="shrink-0 text-right">
                                        <span className={[
                                            "inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium uppercase tracking-wide",
                                            isSelected
                                                ? "border border-slate-300 bg-white text-slate-700"
                                                : "bg-slate-100 text-slate-500",
                                        ].join(" ")}>
                                            {isSelected ? "Selected" : "Select"}
                                        </span>
                                        <p className="mt-2 text-[11px] uppercase tracking-wide text-slate-400">
                                            {Math.min(template.layouts.length, 4)} preview slides
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 p-3">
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
                            <p className="text-sm leading-6 text-slate-500 font-syne">
                                Included slides will be sent to the backend in this exact order. Turn off any removable slide you do not want in the final presentation.
                            </p>
                        </div>
                        <div className="text-xs font-medium uppercase tracking-wide font-syne text-slate-500">
                            {includedCount} of {selectedFlow.length} included
                        </div>
                    </div>

                    <div className="mt-4 space-y-3">
                        {selectedFlow.map((step, index) => {
                            const isActive = step.required || step.enabled;
                            const status = getSlideStatus(step);

                            return (
                                <div
                                    key={step.id}
                                    className={[
                                        "grid gap-3 rounded-xl border bg-white p-4 md:grid-cols-[auto_1fr_auto]",
                                        isActive ? "border-slate-200" : "border-slate-100 opacity-65",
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
                                            <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide ${status.className}`}>
                                                {step.required ? (
                                                    <span className="inline-flex items-center gap-1">
                                                        <Lock className="h-3 w-3" />
                                                        {status.label}
                                                    </span>
                                                ) : (
                                                    status.label
                                                )}
                                            </span>
                                        </div>
                                        <p className="mt-1 text-sm leading-6 text-slate-500 font-syne">{step.layoutDescription}</p>
                                    </div>

                                    <div className="flex items-center justify-between gap-2 md:justify-end">
                                        {!step.required ? (
                                            <div className="flex items-center gap-2 rounded-full border border-slate-200 px-3 py-2">
                                                <span className="text-xs font-medium text-slate-600">
                                                    {step.enabled ? "Use slide" : "Skip slide"}
                                                </span>
                                                <Switch
                                                    checked={step.enabled}
                                                    onCheckedChange={(checked) => onToggleStep(step.id, checked)}
                                                />
                                            </div>
                                        ) : (
                                            <div className="rounded-full border border-slate-200 px-3 py-2 text-xs font-medium text-slate-500">
                                                Required by template
                                            </div>
                                        )}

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
