import { TemplateLayoutsWithSettings, TemplateWithData } from "./utils";

export type TemplateFlowRole =
    | "intro"
    | "agenda"
    | "overview"
    | "analysis"
    | "process"
    | "story"
    | "team"
    | "closing";

export interface TemplateFlowStep {
    id: string;
    layoutId: string;
    layoutName: string;
    layoutDescription: string;
    role: TemplateFlowRole;
    required: boolean;
    enabled: boolean;
    defaultEnabled: boolean;
    locked: boolean;
    order: number;
    promptHint: string;
}

interface FlowClassification {
    role: TemplateFlowRole;
    order: number;
    required: boolean;
    defaultEnabled: boolean;
}

function classifyLayout(layout: TemplateWithData): FlowClassification {
    const haystack = `${layout.layoutName} ${layout.layoutDescription}`.toLowerCase();

    if (/(intro|title|cover|opening|hero)/.test(haystack)) {
        return {
            role: "intro",
            order: 10,
            required: true,
            defaultEnabled: true,
        };
    }

    if (/(table of contents|tableofcontents|agenda|contents)/.test(haystack)) {
        return {
            role: "agenda",
            order: 20,
            required: false,
            defaultEnabled: false,
        };
    }

    if (/(contact|thank you|thankyou|closing|footer)/.test(haystack)) {
        return {
            role: "closing",
            order: 100,
            required: false,
            defaultEnabled: true,
        };
    }

    if (/(team|member|contact cards|contact list)/.test(haystack)) {
        return {
            role: "team",
            order: 90,
            required: false,
            defaultEnabled: false,
        };
    }

    if (/(quote)/.test(haystack)) {
        return {
            role: "story",
            order: 80,
            required: false,
            defaultEnabled: false,
        };
    }

    if (/(timeline|steps|process)/.test(haystack)) {
        return {
            role: "process",
            order: 60,
            required: false,
            defaultEnabled: true,
        };
    }

    if (/(chart|table|metric|metrics|kpi|comparison|data|funnel|donut|radial|snapshot|grid)/.test(haystack)) {
        return {
            role: "analysis",
            order: 50,
            required: false,
            defaultEnabled: true,
        };
    }

    if (/(bullet|description|headline|image|icon|list|text|challenge|outcome)/.test(haystack)) {
        return {
            role: "overview",
            order: 40,
            required: false,
            defaultEnabled: true,
        };
    }

    return {
        role: "overview",
        order: 70,
        required: false,
        defaultEnabled: true,
    };
}

export function getTemplateFlow(template: TemplateLayoutsWithSettings): TemplateFlowStep[] {
    const sortedLayouts = [...template.layouts]
        .map((layout, index) => ({
            layout,
            index,
            classification: classifyLayout(layout),
        }))
        .sort((left, right) => {
            if (left.classification.order !== right.classification.order) {
                return left.classification.order - right.classification.order;
            }
            return left.index - right.index;
        });

    const steps = sortedLayouts.map(({ layout, classification }, index) => ({
        id: `${template.id}-flow-${index}`,
        layoutId: layout.layoutId,
        layoutName: layout.layoutName,
        layoutDescription: layout.layoutDescription,
        role: classification.role,
        required: classification.required,
        enabled: classification.required || classification.defaultEnabled,
        defaultEnabled: classification.defaultEnabled,
        locked: classification.required,
        order: index,
        promptHint: `${layout.layoutName}: ${layout.layoutDescription}`,
    }));

    if (!steps.some((step) => step.required) && steps.length > 0) {
        steps[0] = {
            ...steps[0],
            required: true,
            enabled: true,
            locked: true,
        };
    }

    if (!steps.some((step) => step.enabled && step.role !== "intro") && steps.length > 1) {
        steps[1] = {
            ...steps[1],
            enabled: true,
        };
    }

    return steps;
}

export function getEnabledTemplateFlow(steps: TemplateFlowStep[]): TemplateFlowStep[] {
    return steps.filter((step) => step.required || step.enabled);
}

export function buildOrderedLayoutFromFlow(
    template: TemplateLayoutsWithSettings,
    steps: TemplateFlowStep[],
) {
    const layoutMap = new Map(template.layouts.map((layout) => [layout.layoutId, layout]));
    const enabledSteps = getEnabledTemplateFlow(steps);
    const slides: Array<{
        id: string;
        name?: string;
        description?: string;
        json_schema: Record<string, unknown>;
    }> = [];

    enabledSteps.forEach((step) => {
        const layout = layoutMap.get(step.layoutId);
        if (!layout) {
            return;
        }

        slides.push({
            id: layout.layoutId,
            name: layout.layoutName,
            description: `${step.layoutDescription}\nRole: ${step.role}.`,
            json_schema: layout.schemaJSON as Record<string, unknown>,
        });
    });

    return {
        name: template.id,
        ordered: true,
        slides,
    };
}
