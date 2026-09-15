import { SectionTitle } from "../components/SectionTitle";
import { View } from "@react-pdf/renderer";
import { tw } from "../utils/tailwind";
import { EducationCard } from "../components/EducationCard";
import { Section } from "../components/Section";
import { Translation } from "../translations/types";

export function PartEducation({ t }: { t: Translation }) {
  return (
    <Section>
      <SectionTitle>{t.education.title}</SectionTitle>
      <View style={tw("gap-2")}>
        {t.education.items.map((education) => (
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
