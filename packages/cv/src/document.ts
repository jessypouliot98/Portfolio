import type { ContactInfoProps } from "./components/ContactInfo";
import type { EducationCardProps } from "./components/EducationCard";
import type { LanguageCardProps } from "./components/LanguageCard";
import type { BulletList } from "./components/BulletList";

type Section<T> = { title: string; items: T[] };
type Project = { title: string; stackType: string; stack: string[]; content: BulletList.Content };
type Role = Project & { company: string; location: string; from: string; to: string };

export interface CvDocument {
  title: string;
  subtitle: string;
  presentation: string;
  contact: ContactInfoProps[];
  experience: Section<Role>;
  portfolio: Section<Project>;
  technologies: Section<string>;
  strengths: Section<{ title: string; description: string }>;
  education: Section<EducationCardProps>;
  languages: Section<LanguageCardProps>;
  interests: string[];
}
