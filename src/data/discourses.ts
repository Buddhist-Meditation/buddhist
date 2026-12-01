import type { Discourse } from "../types/sanctuary";
import { BETH_UPTON_DISCOURSES } from "./discoursesBethUpton";
import { NAUYANE_DISCOURSES } from "./discoursesNauyane";
import { PA_AUK_DISCOURSES } from "./discoursesPaAuk";

export { BETH_UPTON_DISCOURSES };

export const DISCOURSES: Discourse[] = [
  ...BETH_UPTON_DISCOURSES,
  ...NAUYANE_DISCOURSES,
  ...PA_AUK_DISCOURSES,
];
