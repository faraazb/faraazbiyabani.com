import { iconNames } from "@icons/types";
import { typedObjectKeys } from "./utils";
import { z } from "astro/zod";

export const accents = {
  pink: "pink",
  yellow: "yellow",
  green: "green",
} as const;

export type Accent = keyof typeof accents;

const [firstAccent, ...otherAccents] = typedObjectKeys(accents);

export const ZodIcons = z.enum(iconNames);
export const ZodAccents = z.enum([firstAccent, ...otherAccents]);
