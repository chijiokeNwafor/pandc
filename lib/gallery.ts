import folderImages from './gallery-images.generated.json';

export type GalleryImage = {
  id: string;
  src: string;
  width: number;
  height: number;
  title: string;
  alt: string;
  description?: string;
};

export const galleryImages: GalleryImage[] = folderImages;
