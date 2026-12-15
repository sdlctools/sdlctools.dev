import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { Link as RouterLink } from "react-router";
import { useTranslation } from "react-i18next";

import ScreenHeader from "../shared/ScreenHeader";

/** Any address no route answers, or a page whose record isn't there (`message`): inside the site's frame, so its bar is still there to leave by. */
export default function NotFoundMain({ message }: { message?: string }) {
  const { t } = useTranslation();
  return (
    <>
      <ScreenHeader title={t("pages.notFound")} />
      <Typography sx={{ color: "text.secondary", mb: 2 }}>{message ?? t("notFound.message")}</Typography>
      <Button variant="contained" disableElevation component={RouterLink} to="/">
        {t("notFound.home")}
      </Button>
    </>
  );
}
