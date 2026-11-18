// The design tokens' JavaScript values (the reference's packages/tokens) for code that needs a token in
// JavaScript — motion curves, the skeleton sweep, the brand mark, theme names, and the type roles and
// radii `cn` needs to resolve conflicts. The colours, radii and type sizes themselves live in
// src/styles/tokens.css (the generated mobile stylesheet). Vendored verbatim.

export { BRAND_MARK_FACETS, BRAND_MARK_VIEW_BOX, type BrandMarkFacet, type BrandMarkFacetName } from "./brand";
export { MOTION } from "./motion";
export { SKELETON_MOTION, type SkeletonSheen } from "./skeleton";
export type { MobileOnlyThemeName, MobileThemeName, ThemeName } from "./schema";
export { isDarkTheme, MOBILE_ONLY_THEME_NAMES } from "./theme-names";
export type { MobileRadii, MobileRadiusName, MobileTextRole, MobileTextStyle, MobileTypeScale } from "./schema";
export { MOBILE_RADII, MOBILE_TYPE_SCALE } from "./mobile-typography";
export type { DiagramColorVariable } from "./diagram";
export { DIAGRAM_COLOR_TOKENS } from "./diagram";
