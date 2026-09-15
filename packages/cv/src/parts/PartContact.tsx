import { Translation } from "../translations/types";
import { tw } from "../utils/tailwind";
import { ContactInfo } from "../components/ContactInfo";
import { View } from "@react-pdf/renderer";

export type PartContactProps = {
  t: Translation;
}

export function PartContact({ t }: PartContactProps) {
  return (
    <View style={tw("flex flex-row flex-wrap gap-3")}>
      {t.contact.items.map((contact) => (
        <ContactInfo
          key={contact.type}
          method={t.contact.type[contact.type]}
          label={contact.label}
          href={contact.url}
        />
      ))}
    </View>
  )
}
