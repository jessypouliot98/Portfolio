import { Translation } from "../translations/types";
import { SectionTitle } from "../components/SectionTitle";
import { Text, View } from "@react-pdf/renderer";
import { tw } from "../utils/tailwind";
import { Section } from "../components/Section";

export function PartTechnologies({ t }: { t: Translation }) {
  return (
    <Section>
      <SectionTitle>{t.technologies.title}</SectionTitle>
      <View style={tw("flex-row flex-wrap gap-2")}>
        {t.technologies.items.map((technology) => (
          <View
            key={technology.label}
            style={tw("px-1 py-0.5 bg-gray-100 rounded")}
          >
            <Text style={tw("text-xs font-medium leading-tight")}>{technology.label}</Text>
          </View>
        ))}
      </View>
    </Section>
  )
}
