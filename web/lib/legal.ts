/**
 * @see https://nextjs.org/docs/app/guides/mdx
 */
import type { MDXContent } from "mdx/types";
import PrivacyBe from "@/content/legal/privacy.be.mdx";
import PrivacyEn from "@/content/legal/privacy.en.mdx";
import PrivacyRu from "@/content/legal/privacy.ru.mdx";
import TermsBe from "@/content/legal/terms.be.mdx";
import TermsEn from "@/content/legal/terms.en.mdx";
import TermsRu from "@/content/legal/terms.ru.mdx";
import type { Locale } from "@/lib/locales";

/** Legal document in one language. */
interface LegalText {
  title: string;
  description: string;
  Text: MDXContent;
}

/** Legal documents by the last part of their address. */
export const LEGAL = {
  privacy: {
    en: {
      title: "Privacy Policy",
      description: "What data Kolas receives and what happens to it.",
      Text: PrivacyEn,
    },
    be: {
      title: "Палітыка прыватнасці",
      description: "Якія даныя атрымлівае Kolas і што з імі адбываецца.",
      Text: PrivacyBe,
    },
    ru: {
      title: "Политика конфиденциальности",
      description: "Какие данные получает Kolas и что с ними происходит.",
      Text: PrivacyRu,
    },
  },
  terms: {
    en: {
      title: "Terms of Use",
      description: "The rules for using Kolas.",
      Text: TermsEn,
    },
    be: {
      title: "Умовы выкарыстання",
      description: "Правілы выкарыстання Kolas.",
      Text: TermsBe,
    },
    ru: {
      title: "Условия использования",
      description: "Правила использования Kolas.",
      Text: TermsRu,
    },
  },
} satisfies Record<string, Record<Locale, LegalText>>;

/** Name of a legal document. */
export type LegalName = keyof typeof LEGAL;

/** Names of the legal documents in the order of the links. */
export const LEGAL_NAMES = Object.keys(LEGAL) as LegalName[];

/** Tells whether there is a legal document with this name. */
export function isLegalName(name: string): name is LegalName {
  return Object.hasOwn(LEGAL, name);
}

/** Returns the path of a legal document without the language. */
export function legalPath(name: LegalName): string {
  return `/legal/${name}`;
}
