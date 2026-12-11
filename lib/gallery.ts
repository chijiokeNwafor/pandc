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

// Alternate the outfits and settings across each row of the gallery.
const featuredOrder = [
  'gallery/07-together-in-white.jpg',
  'gallery/05-a-moment-together.jpg',
  'gallery/01-our-portrait.jpg',
  'gallery/03-introduction-native-outfit.jpeg',
  'gallery/04-princess-and-Chijioke.jpg',
  'gallery/08-a-special-moment.jpg',
  'gallery/06-our-celebration.jpg',
  'gallery/02-portrait-together.jpg',
  'gallery/09-traditional-portrait.jpg',
];

export const galleryImages: GalleryImage[] = [...folderImages].sort((a, b) => {
  const aIndex = featuredOrder.indexOf(a.id);
  const bIndex = featuredOrder.indexOf(b.id);
  return (aIndex < 0 ? featuredOrder.length : aIndex) -
    (bIndex < 0 ? featuredOrder.length : bIndex);
});
