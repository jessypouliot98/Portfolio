import React from "react";
import type { CvDocument } from "../document";
import { SectionTitle } from "../components/SectionTitle";
import { View } from "@react-pdf/renderer";
import { LanguageCard } from "../components/LanguageCard";
import { Section } from "../components/Section";
import { tw } from "../utils/tailwind";

export function PartLanguages({ data }: { data: CvDocument["languages"] }) {
  return (
    <Section>
      <SectionTitle>{data.title}</SectionTitle>
      <View style={tw("gap-2")}>
        {data.items.map(({ language, capacity }) => (
          <LanguageCard
            key={language}
            language={language}
            capacity={capacity}
          />
        ))}
      </View>
    </Section>
  )
}