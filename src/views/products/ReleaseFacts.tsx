import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import { useTranslation } from "react-i18next";

import { monospaceOf } from "../../design-system/theme";
import type { GithubRelease, Release } from "../../data/products";
import { En } from "../site/parts";

/*
  **What a product's release says** on its page (`ProductMain.tsx`, "Release
  and links"), as `yarn sync` read it: its package's release
  (`ReleaseFacts`: the plugins at the pinned tag, npm, PyPI) and its
  repository's latest GitHub release (`GithubReleaseFacts`), each a list of
  facts, one or both.
*/

/** A fact of the release: its name and its value, a row of the list. */
const Fact = ({ label, children }: { label: string; children: ReactNode }) => (
  <Box sx={{ display: "grid", gridTemplateColumns: { xs: "minmax(0, 1fr)", sm: "minmax(0, 11rem) minmax(0, 1fr)" }, gap: { xs: 0.25, sm: 2 }, py: 1.5, borderBlockEnd: "1px solid", borderColor: "divider" }}>
    <Box component="dt" sx={{ color: "text.secondary", fontSize: "0.875rem" }}>
      {label}
    </Box>
    <Box component="dd" sx={{ m: 0, minWidth: 0, fontSize: "0.9375rem" }}>
      {children}
    </Box>
  </Box>
);

/** Machine text (a version, a name, a tag): monospace, left to right. */
const Mono = ({ children }: { children: ReactNode }) => (
  <Box component="code" dir="ltr" sx={(theme) => ({ fontFamily: monospaceOf(theme), fontSize: "0.875rem" })}>
    {children}
  </Box>
);

/** **What its release says**, read when the site was built: versions, where, license, and its skills or packages. */
export const ReleaseFacts = ({ release }: { release: Release }) => {
  const { t } = useTranslation();
  if (release.source === "plugins") {
    return (
      <Box component="dl" sx={{ m: 0 }} data-testid="product-release">
        <Fact label={t("product.release.version")}>
          <Mono>{release.version ?? "—"}</Mono>
          {release.listedVersion !== undefined && release.listedVersion !== release.version && (
            <Typography component="span" variant="body2" sx={{ color: "text.secondary", marginInlineStart: 1 }}>
              {t("product.release.listed", { version: release.listedVersion })}
            </Typography>
          )}
        </Fact>
        <Fact label={t("product.release.in")}>
          <Link href={release.releaseUrl} target="_blank" rel="noopener" underline="hover">
            <Mono>
              {release.repo} {release.ref}
            </Mono>
          </Link>
        </Fact>
        {release.license !== undefined && (
          <Fact label={t("product.release.license")}>
            <Mono>{release.license}</Mono>
          </Fact>
        )}
        <Fact label={t("product.release.skills", { count: release.skills.length })}>
          <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "grid", gap: 0.5 }} data-testid="product-skills">
            {release.skills.map((skill) => (
              <li key={skill.name}>
                <Mono>{skill.invocation}</Mono>
              </li>
            ))}
          </Box>
        </Fact>
      </Box>
    );
  }
  if (release.source === "npm") {
    return (
      <Box component="dl" sx={{ m: 0 }} data-testid="product-release">
        <Fact label={t("product.release.in")}>npm</Fact>
        <Fact label={t("product.release.packages", { count: release.packages.length })}>
          <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "grid", gap: 1 }} data-testid="product-packages">
            {release.packages.map((item) => (
              <li key={item.name}>
                <Link href={item.url} target="_blank" rel="noopener" underline="hover">
                  <Mono>{item.name}</Mono>
                </Link>{" "}
                <Mono>{item.version}</Mono>
                {item.description !== undefined && (
                  <Typography variant="body2" sx={{ color: "text.secondary" }}>
                    <En>{item.description}</En>
                  </Typography>
                )}
              </li>
            ))}
          </Box>
        </Fact>
        {release.packages[0]?.license !== undefined && (
          <Fact label={t("product.release.license")}>
            <Mono>{release.packages[0].license}</Mono>
          </Fact>
        )}
      </Box>
    );
  }
  return (
    <Box component="dl" sx={{ m: 0 }} data-testid="product-release">
      <Fact label={t("product.release.version")}>
        <Mono>{release.version}</Mono>
      </Fact>
      <Fact label={t("product.release.in")}>
        <Link href={release.url} target="_blank" rel="noopener" underline="hover">
          PyPI <Mono>{release.package}</Mono>
        </Link>
      </Fact>
      {release.requiresPython !== undefined && (
        <Fact label={t("product.release.python")}>
          <Mono>{release.requiresPython}</Mono>
        </Fact>
      )}
      {release.license !== undefined && (
        <Fact label={t("product.release.license")}>
          <Mono>{release.license}</Mono>
        </Fact>
      )}
    </Box>
  );
};

/**
 * **A repository's latest GitHub release**: the release (its repository and
 * tag, a link to its page) and the day it was published; its version when no
 * package gives one, and the repository's license when no package does.
 * Every product whose content file names `release.github` shows it.
 */
export const GithubReleaseFacts = ({ release, withVersion, withLicense }: { release: GithubRelease; withVersion: boolean; withLicense: boolean }) => {
  const { t } = useTranslation();
  return (
    <Box component="dl" sx={{ m: 0 }} data-testid="product-github-release">
      {withVersion && (
        <Fact label={t("product.release.version")}>
          <Mono>{release.version}</Mono>
        </Fact>
      )}
      <Fact label={t("product.release.github")}>
        <Link href={release.url} target="_blank" rel="noopener" underline="hover">
          <Mono>
            {release.repo} {release.tag}
          </Mono>
        </Link>
      </Fact>
      <Fact label={t("product.release.published")}>
        <Mono>
          <time dateTime={release.published}>{release.published}</time>
        </Mono>
      </Fact>
      {withLicense && release.license !== undefined && (
        <Fact label={t("product.release.license")}>
          <Mono>{release.license}</Mono>
        </Fact>
      )}
    </Box>
  );
};
