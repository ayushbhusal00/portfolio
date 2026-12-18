/**
 * Loading state for article-style pages (playground posts, case studies):
 * the same frame as the real page, with soft pulsing blocks where text and
 * media will land, plus a plain-language label for screen readers.
 */
export default function ArticleSkeleton({ label }: { label: string }) {
  const block = "animate-pulse rounded-md bg-bg-subtle";
  return (
    <div role='status' aria-live='polite' className='mx-auto max-w-[1200px] px-5 pb-32 md:px-8'>
      <span className='sr-only'>{label}</span>
      <div className='pt-10'>
        <div className={`${block} h-3 w-24`} />
      </div>
      <div className='mx-auto max-w-[760px] pt-14 md:pt-20'>
        <div className={`${block} h-3 w-48`} />
        <div className={`${block} mt-7 h-12 w-[90%] md:h-14`} />
        <div className={`${block} mt-3 h-12 w-[60%] md:h-14`} />
        <div className={`${block} mt-8 h-5 w-full`} />
        <div className={`${block} mt-3 h-5 w-[80%]`} />
      </div>
      <div className={`${block} mx-auto mt-14 aspect-video max-w-[1080px] !rounded-3xl`} />
      <div className='mx-auto mt-14 max-w-[760px] space-y-3'>
        <div className={`${block} h-4 w-full`} />
        <div className={`${block} h-4 w-[92%]`} />
        <div className={`${block} h-4 w-[70%]`} />
      </div>
      <p className='mt-10 flex items-center justify-center gap-2.5 text-[14px] text-text-subtle'>
        <span className='h-4 w-4 animate-spin rounded-full border-2 border-border-base border-t-accent' />
        {label}
      </p>
    </div>
  );
}
