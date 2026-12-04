import React from "react";
import {SectionTitle} from "../../components/SectionTitle";
import { Document, Page, Text, View } from "@react-pdf/renderer";
import { tw } from "../../utils/tailwind";
import { PartContact } from "../../parts/PartContact";
import { PartExperienceA } from "../../parts/PartExperienceA";
import { PartTechnologies } from "../../parts/PartTechnologies";
import { PartEducation } from "../../parts/PartEducation";
import { PartStrengths } from "../../parts/PartStrengths";
import { CvDocument } from "../../document";
import { PartPortfolio } from "../../parts/PartPortfolio";
import { PartLanguages } from "../../parts/PartLanguages";

export type CvPageAProps = {
  t: CvDocument;
  studio?: {main:string[];aside:string[]};
}

export function CvPageA({ t, studio }: CvPageAProps) {
  const parts:Record<string,React.ReactNode> = studio ? {
    experience:<PartExperienceA data={t.experience}/>, projects:<PartPortfolio data={t.portfolio}/>,
    education:<PartEducation data={t.education}/>, skills:<PartTechnologies data={t.technologies}/>,
    languages:<PartLanguages data={t.languages}/>, strengths:<PartStrengths data={t.strengths}/>,
    summary:<View><SectionTitle>Summary</SectionTitle><Text style={tw("text-xs")}>{t.presentation}</Text></View>,
    interests:<View><SectionTitle>Interests</SectionTitle>{t.interests.map((line,i)=><Text key={i} style={tw("text-xs")}>{line}</Text>)}</View>
  } : {};
  const column=(kinds:string[])=>kinds.map(kind=><View key={kind}>{parts[kind]}</View>);
  return (
    <Document>
      <Page
        size="LETTER"
        style={tw("font-sans p-3 text-base leading-tight")}
      >
        <View style={tw("pb-3 gap-3")}>
          <View style={tw("px-2")}>
            <Text style={tw("text-xl font-bold leading-tight")}>
              {t.title}
            </Text>
            <Text style={tw("text-2xl font-medium leading-tight text-blue-500")}>
              {t.subtitle}
            </Text>
          </View>
          {!studio && <View style={tw("w-8/12 px-2")}>
            <Text style={tw("text-xs leading-normal text-justify")}>
              {t.presentation}
            </Text>
          </View>}
          <PartContact data={t.contact}/>
        </View>
        {studio ? <View style={tw("flex-row gap-3")}>
          <View style={tw("flex-1")}>{column(studio.main)}</View>
          {studio.aside.length>0 && <View style={tw("w-4/12")}>{column(studio.aside)}</View>}
        </View> : <View style={tw("flex flex-row flex-1 gap-3")}>
          {/*Left*/}
          <View style={tw("flex-1")}>
            <PartExperienceA data={t.experience} />
          </View>
          {/*Right*/}
          <View style={tw("w-4/12")}>
            <PartStrengths data={t.strengths} />
            <PartEducation data={t.education} />
            <PartTechnologies data={t.technologies} />
          </View>
        </View>}
      </Page>
      {!studio && <Page
        size="LETTER"
        style={tw("font-sans p-3 text-base leading-tight")}
      >
        <View style={tw("pb-3 gap-3")}>
          <View style={tw("flex-row items-center gap-4 px-2")}>
            <Text style={tw("text-xl font-bold leading-tight")}>{t.title}</Text>
            <Text style={tw("text-xl font-medium leading-tight text-blue-500")}>
              {t.subtitle}
            </Text>
          </View>
          <PartContact data={t.contact}/>
        </View>
        <View style={tw("flex flex-row flex-1 gap-3")}>
          {/*Left*/}
          <View style={tw("flex-1")}>
            <PartPortfolio data={t.portfolio} />
          </View>
          {/*Right*/}
          <View style={tw("w-4/12")}>
            <PartLanguages data={t.languages} />
            {t.interests.map(interest => <Text key={interest}>{interest}</Text>)}
          </View>
        </View>
      </Page>}
    </Document>
  );
}