import { Zip, ZipPassThrough } from 'fflate';
import { invitationFilename } from './invitation';
import type { Guest } from './model';

/** Assign safe, distinct ZIP folders without changing the original group labels. */
export function groupFolders(groups: string[]): Map<string, string> {
  const folders = new Map<string, string>();
  const used = new Set<string>();
  for (const group of groups) {
    if (folders.has(group)) continue;
    const label = group || 'Ungrouped';
    let base = Array.from(label.normalize('NFKC'), (character) =>
      character.charCodeAt(0) < 32 ? '_' : character,
    ).join('')
      .replace(/[\\/<>:"|?*]/g, '_')
      .replace(/^\.+|[. ]+$/g, '')
      .trim()
      .slice(0, 80)
      .replace(/[. ]+$/g, '') || 'Group';
    if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i.test(base)) base = `_${base}`;
    let folder = base;
    let suffix = 2;
    while (used.has(folder.toLocaleLowerCase('en'))) folder = `${base} (${suffix++})`;
    used.add(folder.toLocaleLowerCase('en'));
    folders.set(group, folder);
  }
  return folders;
}

export function invitationZipPath(group: string, filename: string, folders: Map<string, string>) {
  const folder = folders.get(group);
  if (!folder) throw new Error('Unable to prepare the invitation group.');
  return `${folder}/${filename}`;
}

export async function createGroupedArchive(
  selection: Guest[],
  allGuests: Guest[],
  render: (guest: Guest) => Promise<Uint8Array>,
  onProgress: (percent: number) => void,
) {
  const folders = groupFolders(allGuests.map((guest) => guest.group || ''));
  const parts: BlobPart[] = [];
  let zipError: Error | null = null;
  const zip = new Zip((error, data) => {
    if (error) zipError = error;
    else parts.push(new Uint8Array(data).buffer);
  });
  for (const [index, guest] of selection.entries()) {
    const filename = invitationFilename(guest.name, allGuests.indexOf(guest));
    const bytes = await render(guest);
    const file = new ZipPassThrough(invitationZipPath(guest.group || '', filename, folders));
    zip.add(file);
    file.push(bytes, true);
    onProgress(Math.round(((index + 1) / selection.length) * 100));
    await new Promise((resolve) => setTimeout(resolve, 0));
    if (zipError) throw zipError;
  }
  zip.end();
  if (zipError) throw zipError;
  return new Blob(parts, { type: 'application/zip' });
}
