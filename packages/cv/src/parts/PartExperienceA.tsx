import React from "react";
import type { CvDocument } from "../document";
import { SectionTitle } from "../components/SectionTitle";
import { View } from "@react-pdf/renderer";
import { tw } from "../utils/tailwind";
import { ExperienceCard } from "../components/ExperienceCard";
import { Section } from "../components/Section";
import { BulletList } from "../components/BulletList";

export type PartExperienceAProps = {
  data: CvDocument["experience"];
}

export function PartExperienceA({ data }: PartExperienceAProps) {
  return (
    <Section>
      <SectionTitle>{data.title}</SectionTitle>
      <View style={tw("gap-2")}>
        {data.items.map((job, i) => (
          <ExperienceCard
            key={i}
            stackType={job.stackType}
            stack={job.stack}
            job={job.title}
            company={job.company}
            location={job.location}
            from={job.from}
            to={job.to}
            Details={(
              <BulletList
                content={job.content}
              />
            )}
          />
        ))}
      </View>
    </Section>
  )
}