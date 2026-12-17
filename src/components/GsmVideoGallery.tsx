import { GsmVideoCard } from "@/components/GsmVideoCard";
import { GALLERY_GSM_VIDEOS } from "@/lib/gsm-videos";

/** The ten gallery videos; the featured video is shown once, in the section above. */
export function GsmVideoGallery() {
  return (
    <section aria-labelledby="gsm-video-gallery-title" className="border-b border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:max-w-[1180px] lg:px-8">
        <div className="max-w-2xl">
          <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
            <span className="h-px w-8 bg-accent" /> GSM video library
          </p>
          <h2 id="gsm-video-gallery-title" className="mt-4 font-display text-3xl font-medium leading-tight text-primary sm:text-4xl">
            More GSM driving lessons
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            Choose a video to load TikTok&apos;s official player. Videos start muted; use the player controls for playback, sound and fullscreen.
          </p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Only one player opens at a time, so choosing another video stops the previous one. TikTok&apos;s own consent choices still apply.
          </p>
        </div>

        <ol className="mt-8 grid grid-cols-1 justify-center gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {GALLERY_GSM_VIDEOS.map((video, index) => (
            <li key={video.id} className={index === GALLERY_GSM_VIDEOS.length - 1 ? "xl:col-start-2" : undefined}>
              <GsmVideoCard video={video} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
