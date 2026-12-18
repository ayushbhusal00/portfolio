import { SITE } from "@/lib/site";
import ScrubVideo from "./scrub-video";

/** Homepage showreel: autoplays muted on a loop; drag across it to scrub. */
export default function Showreel() {
  return (
    <section
      id='showreel'
      aria-label='Showreel'
      className='mx-auto max-w-[1200px] scroll-mt-24 px-5 pb-24 md:px-8 md:pb-32'
    >
      <ScrubVideo
        url={SITE.showreel}
        title='Ayush Bhusal showreel'
        poster='/thumbnail.png'
        className='rounded-[28px] border border-border-base shadow-[0_30px_80px_-40px_rgba(30,20,70,0.45)]'
      />
    </section>
  );
}
