import { useTranslation } from "react-i18next";

import { useSnackbar } from "../../design-system/components/feedback";

/** Copy a text, saying so in the app's snackbar. */
export const useCopy = () => {
  const { t } = useTranslation();
  const { show } = useSnackbar();
  return async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      show({ message: t("site.copied"), severity: "success" });
    } catch {
      show({ message: t("site.copyFailed"), severity: "error" });
    }
  };
};
