import React from "react";
import type { CvDocument } from "../document";
import { SectionTitle } from "../components/SectionTitle";
import { Text, View } from "@react-pdf/renderer";
import { tw } from "../utils/tailwind";
import { Section } from "../components/Section";

export function PartTechnologies({ data }: { data: CvDocument["technologies"] }) {
  return (
    <Section>
      <SectionTitle>{data.title}</SectionTitle>
      <View style={tw("flex-row flex-wrap gap-2")}>
        {data.items.map((technology) => (
          <View
            key={technology}
            style={tw("px-1 py-0.5 bg-gray-100 rounded")}
          >
            <Text style={tw("text-xs font-medium leading-tight")}>{technology}</Text>
          </View>
        ))}
      </View>
    </Section>
  )
}