/** Shared heading block for home sections: rule, title, optional intro. */
export default function SectionHeader({
  title,
  intro,
  aside,
}: {
  title: string;
  intro?: string;
  aside?: React.ReactNode;
}) {
  return (
    <div className='border-t border-border-base pt-12 md:pt-16'>
      <div className='flex flex-wrap items-end justify-between gap-6'>
        <div className='max-w-3xl'>
          <h2 className='text-[36px] font-medium leading-tight tracking-[-0.03em] text-text-base md:text-[48px]'>
            {title}
          </h2>
          {intro && (
            <p className='mt-4 text-pretty text-[19px] leading-relaxed text-text-subtle md:text-[22px]'>
              {intro}
            </p>
          )}
        </div>
        {aside}
      </div>
    </div>
  );
}
