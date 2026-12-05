import React from "react";
import { View, Text } from "@react-pdf/renderer";
import { tw } from "../utils/tailwind";
import { SeparatedRow } from "./SeparatedRow";

export type ExperienceCardProps = {
  job: string;
  stackType: string;
  stack: string[];
  company: string;
  location: string;
  Details?: React.ReactNode;
  from: string;
  to: string;
}

export function ExperienceCard({ job, stackType, stack, company, location, Details, from, to }: ExperienceCardProps) {
  return (
    <View style={tw("px-2 py-2 rounded bg-gray-100 gap-1")}>
      <View>
        <SeparatedRow items={[
          stackType && <Text style={tw("text-xs leading-snug font-bold text-blue-500")}>{stackType}</Text>,
          stack.length > 0 && <Text style={tw("text-xs leading-snug text-gray-500")}>{stack.join(', ')}</Text>,
        ]} />
        <SeparatedRow items={[
          <Text key="job" style={tw("text-base leading-snug text-black")}>{job}</Text>,
          company && <Text style={tw("text-xs font-medium leading-snug text-blue-500")}>{company}</Text>,
          location && <Text style={tw("text-xs leading-snug text-black")}>{location}</Text>,
        ]} />
        <SeparatedRow muted items={[
          from && <Text style={tw("text-xs leading-snug text-gray-500")}>{from}</Text>,
          to && <Text style={tw("text-xs leading-snug text-gray-500")}>{to}</Text>,
        ]} />
      </View>
      <View style={tw("text-xs pr-2 leading-snug")}>
        {Details}
      </View>
    </View>
  )
}