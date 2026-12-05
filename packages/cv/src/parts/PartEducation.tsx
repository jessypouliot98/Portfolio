import React from "react";
import { SectionTitle } from "../components/SectionTitle";
import { View } from "@react-pdf/renderer";
import { tw } from "../utils/tailwind";
import { EducationCard } from "../components/EducationCard";
import { Section } from "../components/Section";
import type { CvDocument } from "../document";

export function PartEducation({ data }: { data: CvDocument["education"] }) {
  return (
    <Section>
      <SectionTitle>{data.title}</SectionTitle>
      <View style={tw("gap-2")}>
        {data.items.map((education) => (
          <EducationCard
            key={education.certification}
            school={education.school}
            certification={education.certification}
            completedOn={education.completedOn}
            content={education.content}
          />
        ))}
      </View>
    </Section>
  )
}