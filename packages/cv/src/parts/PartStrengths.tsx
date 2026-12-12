import React from "react";
import { SectionTitle } from "../components/SectionTitle";
import { Text, View } from "@react-pdf/renderer";
import { tw } from "../utils/tailwind";
import { StrengthCard } from "../components/StrengthCard";
import { Section } from "../components/Section";
import type { CvDocument } from "../document";

export function PartStrengths({ data }: { data: CvDocument["strengths"] }) {
  return (
    <Section>
      <SectionTitle>{data.title}</SectionTitle>
      <View style={tw("gap-2")}>
        {data.items.map(({ title, description }) => (
          <StrengthCard
            key={title}
            strength={title}
            Details={(
              <Text>{description}</Text>
            )}
          />
        ))}
      </View>
    </Section>
  )
}