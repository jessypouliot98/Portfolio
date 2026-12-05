import React from "react";

import { Text, View } from "@react-pdf/renderer";
import { tw } from "../utils/tailwind";

export function SectionTitle({ children }: React.PropsWithChildren) {
  return (
    <View minPresenceAhead={60} style={tw("border-b border-black px-2 mb-2")}>
      <Text style={tw("text-base font-medium leading-snug uppercase text-black")}>{children}</Text>
    </View>
  )
}