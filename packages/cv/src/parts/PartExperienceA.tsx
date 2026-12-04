import { Experience, ExperienceListItem } from "../translations/types";
import { SectionTitle } from "../components/SectionTitle";
import { View } from "@react-pdf/renderer";
import { tw } from "../utils/tailwind";
import { ExperienceCard } from "../components/ExperienceCard";
import { Section } from "../components/Section";
import { BulletList } from "../components/BulletList";

export type PartExperienceAProps = {
  title: string;
  jobs: Experience[];
}

export function splitExperienceItems(items: ExperienceListItem[]): Experience[][] {
  const pages: Experience[][] = [[]];

  for (const item of items) {
    if ("contentBreak" in item) {
      if (pages.at(-1)?.length) {
        pages.push([]);
      }
      continue;
    }

    pages.at(-1)?.push(item);
  }

  return pages.filter((page) => page.length > 0);
}

export function PartExperienceA({ title, jobs }: PartExperienceAProps) {
  return (
    <Section>
      <SectionTitle>{title}</SectionTitle>
      <View style={tw("gap-2")}>
        {jobs.map((job, i) => (
          <ExperienceCard
            key={i}
            stack={job.stack}
            job={job.title}
            company={job.company}
            location={job.location}
            locationType={job.locationType}
            from={job.from}
            to={job.to}
            Details={job.content?.length ? <BulletList content={job.content} /> : undefined}
          />
        ))}
      </View>
    </Section>
  )
}
