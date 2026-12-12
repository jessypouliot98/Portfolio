import React from "react";
import type { CvDocument } from "../document";
import { tw } from "../utils/tailwind";
import { ContactInfo } from "../components/ContactInfo";
import { View } from "@react-pdf/renderer";

export type PartContactProps = {
  data: CvDocument["contact"];
}

export function PartContact({ data }: PartContactProps) {
  return (
    <View style={tw("flex flex-row flex-wrap gap-3")}>
      {data.map(contact => <ContactInfo key={contact.href} {...contact} />)}
    </View>
  )
}