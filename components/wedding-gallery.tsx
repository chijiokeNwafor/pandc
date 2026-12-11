'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';
import { ArrowLeft, ArrowRight, Images, Maximize2, X } from 'lucide-react';
import {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
} from '@/components/ui/empty';
import type { GalleryImage } from '@/lib/gallery';

// The first photo is shown large once there are enough photos around it.
const featureFrom = 5;
// How far a finger must travel sideways to count as a swipe, in pixels.
const swipeDistance = 48;

const twoDigits = (value: number) => String(value).padStart(2, '0');

export default function WeddingGallery({ images }: { images: GalleryImage[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // Which way the last move went, so the next photo slides in from that side.
  const [direction, setDirection] = useState<-1 | 0 | 1>(0);
  // Keep the last photo on screen while the viewer fades out.
  const [shown, setShown] = useState<GalleryImage | null>(null);
  // True while the viewer has its own history entry, so Back closes it.
  const historyEntry = useRef(false);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const tiles = useRef(new Map<string, HTMLButtonElement>());

  const index = images.findIndex((image) => image.id === selectedId);
  const selected = index >= 0 ? images[index] : null;
  if (selected && selected !== shown) setShown(selected);
  const shownIndex = shown ? images.indexOf(shown) : -1;
  const featured = images.length >= featureFrom;
  const neighbours =
    selected && images.length > 1
      ? [
          ...new Set([
            images[(index + 1) % images.length],
            images[(index - 1 + images.length) % images.length],
          ]),
        ]
      : [];

  useEffect(() => {
    const onPopState = () => {
      if (!historyEntry.current) return;
      historyEntry.current = false;
      setSelectedId(null);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  function open(id: string) {
    setDirection(0);
    setSelectedId(id);
    if (!historyEntry.current) {
      window.history.pushState(window.history.state, '');
      historyEntry.current = true;
    }
  }

  function close() {
    setSelectedId(null);
    if (historyEntry.current) {
      historyEntry.current = false;
      window.history.back();
    }
  }

  function move(step: -1 | 1) {
    if (index < 0 || images.length < 2) return;
    setDirection(step);
    setSelectedId(images[(index + step + images.length) % images.length].id);
  }

  return (
    <section className="gallery-collection" aria-label="Wedding photographs">
      <div className="gallery-collection-heading">
        <span className="wedding-kicker">OUR ALBUM</span>
        <span>
          {images.length} {images.length === 1 ? 'photograph' : 'photographs'}
        </span>
      </div>
      {images.length ? (
        <ul
          className={[
            'gallery-grid',
            featured && 'has-feature',
            images.length === 1 && 'gallery-grid-single',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {images.map((image, position) => (
            <li key={image.id} data-reveal>
              <button
                ref={(node) => {
                  if (node) tiles.current.set(image.id, node);
                  return () => {
                    tiles.current.delete(image.id);
                  };
                }}
                type="button"
                className="gallery-tile"
                onClick={() => open(image.id)}
                aria-label={`View photo: ${image.alt}`}
              >
                <Image
                  src={image.src}
                  width={image.width}
                  height={image.height}
                  alt=""
                  sizes={
                    featured && position === 0
                      ? '(max-width: 650px) 90vw, (max-width: 1000px) 58vw, 760px'
                      : '(max-width: 650px) 45vw, (max-width: 1000px) 29vw, 380px'
                  }
                  loading={position < 3 ? 'eager' : 'lazy'}
                />
                <span className="gallery-tile-icon" aria-hidden="true">
                  <Maximize2 size={16} />
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <Empty className="gallery-empty">
          <EmptyHeader>
            <Images size={30} />
            <EmptyTitle>The album is ready for its first photograph</EmptyTitle>
            <EmptyDescription>
              Images added to the gallery will appear here.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
      <DialogPrimitive.Root
        open={Boolean(selected)}
        onOpenChange={(isOpen) => {
          if (!isOpen) close();
        }}
        onOpenChangeComplete={(isOpen) => {
          // Once the page can scroll again, bring that tile into view if needed.
          if (!isOpen && shown) {
            tiles.current.get(shown.id)?.scrollIntoView({ block: 'nearest' });
          }
        }}
      >
        <DialogPrimitive.Portal>
          <DialogPrimitive.Backdrop className="gallery-backdrop" />
          <DialogPrimitive.Popup
            className="gallery-viewer"
            // Return to the tile of the last photo viewed.
            finalFocus={() => (shown && tiles.current.get(shown.id)) ?? true}
            onKeyDown={(event) => {
              if (event.key === 'ArrowRight') {
                event.preventDefault();
                move(1);
              } else if (event.key === 'ArrowLeft') {
                event.preventDefault();
                move(-1);
              }
            }}
          >
            {shown && (
              <>
                <div className="gallery-viewer-bar">
                  <p className="gallery-viewer-count" aria-live="polite">
                    <span aria-hidden="true">
                      {twoDigits(shownIndex + 1)} / {twoDigits(images.length)}
                    </span>
                    <span className="sr-only">
                      Photo {shownIndex + 1} of {images.length}
                    </span>
                  </p>
                  <DialogPrimitive.Close
                    className="gallery-viewer-button"
                    aria-label="Close photo"
                  >
                    <X size={20} />
                  </DialogPrimitive.Close>
                </div>
                {/* Pointer-only conveniences: keyboard users have Escape and the arrow keys. */}
                <div
                  className="gallery-viewer-stage"
                  role="presentation"
                  onClick={(event) => {
                    // A tap beside the photo closes the viewer.
                    if (event.target === event.currentTarget) close();
                  }}
                  onPointerDown={(event) => {
                    if (event.pointerType !== 'mouse') {
                      swipeStart.current = { x: event.clientX, y: event.clientY };
                    }
                  }}
                  onPointerUp={(event) => {
                    const start = swipeStart.current;
                    swipeStart.current = null;
                    if (!start) return;
                    const dx = event.clientX - start.x;
                    const dy = event.clientY - start.y;
                    if (Math.abs(dx) > swipeDistance && Math.abs(dx) > Math.abs(dy) * 1.2) {
                      move(dx < 0 ? 1 : -1);
                    }
                  }}
                  onPointerCancel={() => {
                    swipeStart.current = null;
                  }}
                >
                  <Image
                    key={shown.id}
                    className="gallery-viewer-image"
                    data-direction={direction}
                    src={shown.src}
                    width={shown.width}
                    height={shown.height}
                    alt={shown.alt}
                    sizes="(max-width: 700px) 100vw, 70vw"
                    loading="eager"
                    draggable={false}
                  />
                </div>
                <div className="gallery-viewer-footer">
                  {images.length > 1 && (
                    <button
                      type="button"
                      className="gallery-viewer-button gallery-viewer-prev"
                      onClick={() => move(-1)}
                      aria-label="Previous photo"
                    >
                      <ArrowLeft size={20} />
                    </button>
                  )}
                  {/* Names the viewer for screen readers; not shown on screen. */}
                  <DialogPrimitive.Title className="sr-only">
                    {shown.alt}
                  </DialogPrimitive.Title>
                  {images.length > 1 && (
                    <button
                      type="button"
                      className="gallery-viewer-button gallery-viewer-next"
                      onClick={() => move(1)}
                      aria-label="Next photo"
                    >
                      <ArrowRight size={20} />
                    </button>
                  )}
                </div>
                {/* Loads the photos either side so moving between them is instant. */}
                <div hidden>
                  {neighbours.map((image) => (
                    <Image
                      key={image.id}
                      src={image.src}
                      width={image.width}
                      height={image.height}
                      alt=""
                      sizes="(max-width: 700px) 100vw, 70vw"
                      loading="eager"
                    />
                  ))}
                </div>
              </>
            )}
          </DialogPrimitive.Popup>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </section>
  );
}
