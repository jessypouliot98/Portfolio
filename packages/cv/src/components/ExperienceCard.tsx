import { View, Text } from "@react-pdf/renderer";
import { tw } from "../utils/tailwind";
import { LocationType } from "../translations/types";

export type ExperienceCardProps = {
  job: string;
  stack?: string[];
  company: string;
  location?: string;
  locationType?: LocationType;
  Details?: React.ReactNode;
  from?: string;
  to?: string;
}

export function ExperienceCard({ job, stack, company, location, locationType, Details, from, to }: ExperienceCardProps) {
  const hasStack = Boolean(stack?.length);
  const locationLabel = [location, locationType && `(${locationType})`].filter(Boolean).join(" ");
  const dateLabel = from && !to ? `${from} - Present` : [from, to].filter(Boolean).join(" - ");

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
          {locationLabel && <Text style={tw("text-xs leading-snug text-black")}>- {locationLabel}</Text>}
        </View>
        {dateLabel && (
          <Text style={tw("text-xs leading-snug text-gray-500")}>
            {dateLabel}
          </Text>
        )}
      </View>
      {Details && <View style={tw("text-xs pr-2 leading-snug")}>{Details}</View>}
    </View>
  )
}
