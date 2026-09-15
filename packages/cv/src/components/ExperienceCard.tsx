import { View, Text } from "@react-pdf/renderer";
import { tw } from "../utils/tailwind";

export type ExperienceCardProps = {
  job: string;
  stack?: string[];
  company: string;
  location?: string;
  Details?: React.ReactNode;
  from?: string;
  to?: string;
}

export function ExperienceCard({ job, stack, company, location, Details, from, to }: ExperienceCardProps) {
  const hasStack = Boolean(stack?.length);
  const hasDates = Boolean(from || to);

  return (
    <View style={tw("px-2 py-2 rounded bg-gray-100 gap-1")}>
      <View>
        {hasStack && (
          <Text style={tw("text-xs leading-snug text-gray-500")}>{stack?.join(', ')}</Text>
        )}
        <View style={tw("flex-row items-center gap-2 flex-wrap")}>
          <Text style={tw("text-base leading-snug text-black")}>{job}</Text>
          <Text style={tw("text-xs leading-snug text-black")}>-</Text>
          <Text style={tw("text-xs font-medium leading-snug text-blue-500")}>{company}</Text>
          {location && <Text style={tw("text-xs leading-snug text-black")}>- {location}</Text>}
        </View>
        {hasDates && (
          <Text style={tw("text-xs leading-snug text-gray-500")}>
            {[from, to].filter(Boolean).join(" - ")}
          </Text>
        )}
      </View>
      {Details && <View style={tw("text-xs pr-2 leading-snug")}>{Details}</View>}
    </View>
  )
}
