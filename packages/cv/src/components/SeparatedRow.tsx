import React from "react";
import { View, Text } from "@react-pdf/renderer";
import { tw } from "../utils/tailwind";

export type SeparatedRowProps = {
  items: React.ReactNode[];
  muted?: boolean;
};

/** Renders the non-empty items in a row, with a "-" only between items that exist. */
export function SeparatedRow({ items, muted }: SeparatedRowProps) {
  const present = items.filter(item => item !== false && item !== null && item !== undefined && item !== "");
  if (present.length === 0) return null;
  const separatorStyle = tw(`text-xs leading-snug ${muted ? "text-gray-500" : "text-black"}`);
  return (
    <View style={tw("flex-row items-center gap-2")}>
      {present.map((item, i) => (
        <React.Fragment key={i}>
          {i > 0 && <Text style={separatorStyle}>-</Text>}
          {item}
        </React.Fragment>
      ))}
    </View>
  );
}
