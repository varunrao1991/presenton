"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { ExternalLink } from "lucide-react";
import { templates } from "@/app/presentation-templates";
import type { TemplateLayoutsWithSettings, TemplateWithData } from "@/app/presentation-templates/utils";
import Header from "../(dashboard)/dashboard/components/Header";

const LayoutPreview = () => {
  const router = useRouter();

  useEffect(() => {
    const existingScript = document.querySelector('script[src*="tailwindcss.com"]');
    if (!existingScript) {
      const script = document.createElement("script");
      script.src = "https://cdn.tailwindcss.com";
      script.async = true;
      document.head.appendChild(script);
    }
  }, []);

  const totalStaticLayouts = templates.reduce((acc: number, group: TemplateLayoutsWithSettings) => acc + group.layouts.length, 0);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Built-in Templates</h1>
          <p className="text-gray-600 mt-2">
            {totalStaticLayouts} layouts across {templates.length} built-in templates
          </p>
          <p className="text-sm text-gray-500 mt-3">
            GUI template creation has been removed. Add templates directly in code if you want to extend the library.
          </p>
        </div>

        <section className="mb-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {templates.map((template: TemplateLayoutsWithSettings) => {
              const previewLayouts = template.layouts.slice(0, 4);

              return (
                <Card
                  key={template.id}
                  className="cursor-pointer hover:shadow-lg transition-all duration-200 group overflow-hidden"
                  onClick={() => router.push(`/template-preview/${template.id}`)}
                >
                  <div className="p-5">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-xl font-bold text-gray-900 capitalize">
                        {template.name}
                      </h3>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                          {template.layouts.length}
                        </span>
                        <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-blue-600 transition-colors" />
                      </div>
                    </div>

                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                      {template.description}
                    </p>

                    <div className="grid grid-cols-2 gap-2">
                      {previewLayouts.map((layout: TemplateWithData, index: number) => {
                        const LayoutComponent = layout.component;
                        return (
                          <div
                            key={`${template.id}-preview-${index}`}
                            className="relative bg-gray-100 border border-gray-200 overflow-hidden aspect-video rounded"
                          >
                            <div className="absolute inset-0 bg-transparent z-10" />
                            <div
                              className="transform scale-[0.12] origin-top-left"
                              style={{ width: "833.33%", height: "833.33%" }}
                            >
                              <LayoutComponent data={layout.sampleData} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};

export default LayoutPreview;
