import { masterAgreementText, MASTER_TITLES, MASTER_VERSION, type MasterAudience } from "./master";

/** Filename-safe slug for a downloaded agreement pack. */
export function legalPackFileName(audience: MasterAudience, version = MASTER_VERSION) {
  return `summon-${audience}-master-agreement-${version}.txt`;
}

/** Full plain-text pack: the agreement plus a short cover note for reviewers. */
export function legalPackText(audience: MasterAudience, version = MASTER_VERSION, orgName?: string | null) {
  const cover = [
    `${MASTER_TITLES[audience]} ${version}`,
    orgName ? `Prepared for: ${orgName}` : null,
    `Exported: ${new Date().toISOString()}`,
    "",
    "This is the complete, unaltered text of the agreement as it appears on the SUMMON platform.",
    "The version and clause numbers below are the ones recorded when it is signed.",
    "",
  ]
    .filter(Boolean)
    .join("\n");

  return `${cover}\n${masterAgreementText(audience, version)}\n`;
}

/** Triggers a browser download of the agreement pack. */
export function downloadLegalPack(audience: MasterAudience, version = MASTER_VERSION, orgName?: string | null) {
  const blob = new Blob([legalPackText(audience, version, orgName)], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = legalPackFileName(audience, version);
  a.click();
  URL.revokeObjectURL(url);
}
