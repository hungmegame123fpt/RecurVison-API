"use client";

import type React from "react";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ChevronDown,
  ChevronRight,
  User,
  GraduationCap,
  Briefcase,
  Code,
  FolderOpen,
  Award,
  Mail,
  Phone,
} from "lucide-react";
import { EducationEntry, ExperienceEntry } from "@/lib/formatCV";
import { formatDescription, splitDescriptionBySemicolon } from "@/lib/utils";

interface CollapsibleSectionProps {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

function CollapsibleSection({
  title,
  icon,
  children,
  defaultOpen = false,
}: CollapsibleSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-gray-100 last:border-b-0">
      <Button
        variant="ghost"
        className="w-full justify-start p-3 h-auto hover:bg-gray-50"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-2 w-full">
          {isOpen ? (
            <ChevronDown className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          )}
          {icon}
          <span className="font-medium">{title}</span>
        </div>
      </Button>
      {isOpen && (
        <div className="px-3 pb-3 animate-in slide-in-from-top-2 duration-200">
          {children}
        </div>
      )}
    </div>
  );
}

interface CVDetailsProps {
  formatted: any;
}

export default function CVDetails({ formatted }: CVDetailsProps) {
  return (
    <Card className="h-fit">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl lg:text-2xl font-bold">
          <User className="h-6 w-6" />
          CV Details
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {/* Personal Information */}
        <CollapsibleSection
          title="Personal Information"
          icon={<User className="h-4 w-4" />}
          defaultOpen={true}
        >
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-2 p-2 bg-gray-50 rounded">
              <User className="h-4 w-4 text-gray-500" />
              <span className="font-medium">{formatted.fullName}</span>
            </div>
            <div className="flex items-center gap-2 p-2 bg-gray-50 rounded">
              <Mail className="h-4 w-4 text-gray-500" />
              <span className="text-blue-600">{formatted.email}</span>
            </div>
            <div className="flex items-center gap-2 p-2 bg-gray-50 rounded">
              <Phone className="h-4 w-4 text-gray-500" />
              <span>{formatted.phone}</span>
            </div>
          </div>
        </CollapsibleSection>

        {/* Resume Summary */}
        <CollapsibleSection
          title="Resume Summary"
          icon={<User className="h-4 w-4" />}
          defaultOpen={true}
        >
          <div className="p-3 bg-blue-50 rounded-lg">
            <p className="text-sm text-gray-700 leading-relaxed">
              {formatted.summary}
            </p>
          </div>
        </CollapsibleSection>

        {/* Education */}
        <CollapsibleSection
          title="Education"
          icon={<GraduationCap className="h-4 w-4" />}
          defaultOpen={true}
        >
          {formatted.education.map((edu: EducationEntry, index: number) => (
            <div key={index} className="p-3 bg-green-50 rounded-lg space-y-2">
              <div className="font-semibold text-sm text-green-800">
                {edu.institution}
              </div>
              <div className="text-sm text-gray-700">{edu.degree}</div>
              <div className="text-xs text-gray-500">
                {edu.start_year && edu.end_year
                  ? `${edu.start_year} - ${edu.end_year}`
                  : "Ongoing"}
              </div>
              {edu.description !== null &&
                formatDescription(edu.description).map((line, index) => (
                  <p key={index} className="text-xs text-gray-600">
                    {line.label && <strong>{line.label}:</strong>}{" "}
                    {line.content}
                  </p>
                ))}
            </div>
          ))}
        </CollapsibleSection>

        {/* Work Experience */}
        <CollapsibleSection
          title="Work Experience"
          icon={<Briefcase className="h-4 w-4" />}
          defaultOpen={true}
        >
          <div className="space-y-4">
            {formatted.experience.map((exp: ExperienceEntry, index: number) => {
              const bullets = splitDescriptionBySemicolon(
                exp?.description ?? ""
              );

              return (
                <div
                  key={index}
                  className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm"
                >
                  {/* Company Header */}
                  <div className="font-semibold text-gray-800 text-base mb-3">
                    {exp.company}
                  </div>

                  <div className="px-4">
                    {/* Job Title */}
                    <div className="mb-2">
                      <div className="font-medium text-gray-700 text-sm">
                        {exp.title}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {exp.start_date} - {exp.end_date || "Present"}
                      </div>
                    </div>

                    {/* Bullet Points */}
                    <div className="ml-4 space-y-2">
                      {bullets.map((bullet, bulletIndex) => (
                        <div
                          key={bulletIndex}
                          className="flex items-start space-x-2"
                        >
                          <div className="w-1 h-1 bg-gray-400 rounded-full mt-2 flex-shrink-0"></div>
                          <div className="text-xs text-gray-600 leading-relaxed flex-1">
                            {bullet.trim()}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CollapsibleSection>

        {/* Skills */}
        <CollapsibleSection
          title="Skills"
          icon={<Code className="h-4 w-4" />}
          defaultOpen={true}
        >
          <div className="flex flex-wrap gap-3 p-3 bg-gray-50 rounded-lg">
            {formatted.skills.map((skill: any, index: number) => (
              <Badge
                key={index}
                variant="outline"
                className="text-xs bg-gray-100 text-gray-700"
              >
                {skill.skillName}
              </Badge>
            ))}
          </div>
        </CollapsibleSection>

        {/* Projects */}
        <CollapsibleSection
          title="Projects"
          icon={<FolderOpen className="h-4 w-4" />}
          defaultOpen={true}
        >
          <div className="space-y-4">
            {formatted.projects.map((project: any, index: number) => (
              <div
                key={index}
                className="border border-gray-200 rounded-lg p-3 bg-white"
              >
                <div className="font-semibold text-sm text-gray-800 mb-2">
                  {project.title}
                </div>
                <div className="flex flex-wrap gap-1 mb-2">
                  {project.techStacks.map(
                    (tech: { id: string; techName: string }) => (
                      <Badge
                        key={tech.id}
                        variant="outline"
                        className="text-xs"
                      >
                        {tech.techName}
                      </Badge>
                    )
                  )}
                </div>
                {project.description !== null &&
                  formatDescription(project.description).map((line, index) => (
                    <p key={index} className="text-xs text-gray-600">
                      {line.label && <strong>{line.label}:</strong>}{" "}
                      {line.content}
                    </p>
                  ))}
              </div>
            ))}
          </div>
        </CollapsibleSection>

        {/* Certifications */}
        <CollapsibleSection
          title="Certifications"
          icon={<Award className="h-4 w-4" />}
          defaultOpen={true}
        >
          <div className="space-y-2">
            {formatted.certifications.map((cert: any, index: number) => (
              <div
                key={index}
                className="flex items-start gap-2 p-2 bg-yellow-50 rounded text-sm"
              >
                <Award className="h-4 w-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                <span className="text-gray-700">{cert.name}</span>
                <span className="text-xs text-gray-500">
                  ({cert.issuer}, {cert.time_perriod})
                </span>
                <p className="text-xs text-gray-600">{cert.description}</p>
              </div>
            ))}
          </div>
        </CollapsibleSection>
      </CardContent>
    </Card>
  );
}
