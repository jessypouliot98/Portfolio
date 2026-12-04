import React from "react";
import type { CvDocument } from "../document";
import { SectionTitle } from "../components/SectionTitle";
import { View } from "@react-pdf/renderer";
import { tw } from "../utils/tailwind";
import { Section } from "../components/Section";
import { BulletList } from "../components/BulletList";
import { PortfolioCard } from "../components/PortfolioCard";

export type PartPortfolioProps = {
  data: CvDocument["portfolio"];
}

export function PartPortfolio({ data }: PartPortfolioProps) {
  return (
    <Section>
      <SectionTitle>{data.title}</SectionTitle>
      <View style={tw("gap-2")}>
        {data.items.map((project, i) => (
          <PortfolioCard
            key={i}
            title={project.title}
            stackType={project.stackType}
            stack={project.stack}
            Details={(
              <BulletList
                content={project.content}
              />
            )}
          />
        ))}
      </View>
    </Section>
  )
}