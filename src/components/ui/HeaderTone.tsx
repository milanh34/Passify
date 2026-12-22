// src/components/ui/HeaderTone.tsx
//
// Harbor's headers, welcome and unlock screens are navy in light mode too. Everything inside
// a HeaderTone is drawn in the colours that read on that navy; other themes are left alone.

import React from "react";
import { ThemeOverride } from "../../context/ThemeContext";
import { HARBOR_NAVY, harbor } from "../../themes/harbor";
import { buildAppTheme, useAppTheme, type AppThemeValues } from "../../themes/hooks/useAppTheme";

const ON_NAVY = buildAppTheme(
  { ...harbor, dark: { ...harbor.dark, background: HARBOR_NAVY } },
  "dark"
);

/** The theme as a header draws it, for styles written outside a HeaderTone. */
export function useHeaderTheme(): AppThemeValues {
  const theme = useAppTheme();
  return theme.look.surface === "editorial" ? ON_NAVY : theme;
}

export default function HeaderTone({ children }: { children: React.ReactNode }) {
  return <ThemeOverride theme={useHeaderTheme()}>{children}</ThemeOverride>;
}
