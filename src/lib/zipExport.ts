import JSZip from "jszip";

export async function exportProjectAsZip(
  files: Record<string, string>,
  projectName: string = "summon-app"
) {
  const zip = new JSZip();
  const folder = zip.folder(projectName)!;

  for (const [path, content] of Object.entries(files)) {
    folder.file(path, content);
  }

  const blob = await zip.generateAsync({ type: "blob" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${projectName}.zip`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
