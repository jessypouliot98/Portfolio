import { Document, Page, Text, View } from "@react-pdf/renderer";
import { tw } from "../../utils/tailwind";
import { PartContact } from "../../parts/PartContact";
import { PartExperienceA, splitExperienceItems } from "../../parts/PartExperienceA";
import { PartTechnologies } from "../../parts/PartTechnologies";
import { PartEducation } from "../../parts/PartEducation";
import { PartStrengths } from "../../parts/PartStrengths";
import { Translation } from "../../translations/types";
import { translateVersion } from "../../translations/utils";

export type CvPageAProps = {
  t: Translation;
  version?: string
}

export function CvPageA({ t, version }: CvPageAProps) {
  const experiencePages = splitExperienceItems(t.experience.items);

  return (
    <Document>
      {experiencePages.map((jobs, pageIndex) => (
        <Page
          key={pageIndex}
          size="LETTER"
          style={tw("font-sans p-3 text-base leading-tight")}
        >
          {pageIndex === 0 ? (
            <View style={tw("pb-3 gap-3")}>
              <View style={tw("px-2")}>
                <Text style={tw("text-xl font-bold leading-tight")}>
                  {t.title}
                </Text>
                <Text style={tw("text-2xl font-medium leading-tight text-blue-500")}>
                  {translateVersion(t, "subtitle", version)}
                </Text>
              </View>
              <View style={tw("w-8/12 px-2")}>
                <Text style={tw("text-xs leading-normal text-justify")}>
                  {translateVersion(t, "presentation", version)}
                </Text>
              </View>
              <PartContact t={t}/>
            </View>
          ) : (
            <View style={tw("pb-3 px-2 flex-row items-center gap-3")}>
              <Text style={tw("text-xl font-bold leading-tight")}>{t.title}</Text>
              <Text style={tw("text-xl font-medium leading-tight text-blue-500")}>
                {translateVersion(t, "subtitle", version)}
              </Text>
            </View>
          )}
          {pageIndex === 0 ? (
            <View style={tw("flex flex-row flex-1 gap-3")}>
              <View style={tw("flex-1")}>
                <PartExperienceA title={t.experience.title} jobs={jobs} />
              </View>
              <View style={tw("w-4/12")}>
                <PartStrengths t={t} />
                <PartEducation t={t} />
                <PartTechnologies t={t} />
              </View>
            </View>
          ) : (
            <PartExperienceA title={t.experience.title} jobs={jobs} />
          )}
        </Page>
      ))}
    </Document>
  );
}
