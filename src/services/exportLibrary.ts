import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";

// wrap each value in quotes so commas inside titles don't break the file
function csvCell(value: any) {
  const text = String(value ?? "").replace(/"/g, '""');
  return `"${text}"`;
}

export async function shareLibrary(books: any[]) {
  if (books.length === 0) return "empty";
  if (!(await Sharing.isAvailableAsync())) return "unavailable";

  const lines = ["Title,Author,Year,Status"];
  for (const b of books) {
    lines.push(
      [b.title, b.author, b.year, b.status ?? "To read"].map(csvCell).join(",")
    );
  }

  const file = new File(Paths.cache, "my-library.csv");
  if (file.exists) file.delete();
  file.create();
  file.write(lines.join("\n"));

  await Sharing.shareAsync(file.uri, {
    mimeType: "text/csv",
    dialogTitle: "Share my library",
  });
  return "ok";
}