export type Folder = { id: number; parentId: number | null; name: string; sortOrder: number };
export type Note = { id: number; folderId: number; title: string; sortOrder: number; updatedAt: number };
export const byOrder = (a: Folder | Note, b: Folder | Note) => a.sortOrder - b.sortOrder || a.id - b.id;

export function trail(folders: Folder[], id: number | null) {
  const path: Folder[] = [];
  while (id !== null) {
    const folder = folders.find(f => f.id === id);
    if (!folder || path.includes(folder)) break;
    path.unshift(folder);
    id = folder.parentId;
  }
  return path;
}

export function pathName(folders: Folder[], id: number | null) {
  return trail(folders, id).map(f => f.name).join(" / ");
}
