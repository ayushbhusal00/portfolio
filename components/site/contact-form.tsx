"use client";

import { useRef, useTransition } from "react";
import toast from "react-hot-toast";
import { ArrowRight } from "lucide-react";
import { sendEmail } from "@/actions/sendEmail";

export default function ContactForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (formData: FormData) => {
    startTransition(async () => {
      const { error } = await sendEmail(formData);
      if (error) {
        toast.error(error);
        return;
      }
      toast.success("Thanks! I'll get back to you soon.");
      formRef.current?.reset();
    });
  };

  return (
    <form ref={formRef} action={handleSubmit} className='flex flex-col gap-8'>
      <label className='flex flex-col gap-2'>
        <span className='eyebrow'>Email address</span>
        <input
          type='email'
          name='senderEmail'
          placeholder='you@company.com'
          autoComplete='email'
          required
          maxLength={500}
          disabled={isPending}
          className='w-full border-b border-border-base bg-transparent py-3 text-lg text-text-base outline-none transition-colors placeholder:text-text-subtle/60 focus:border-text-base'
        />
      </label>
      <label className='flex flex-col gap-2'>
        <span className='eyebrow'>Message</span>
        <textarea
          name='message'
          placeholder='Tell me about your product or role'
          required
          maxLength={5000}
          disabled={isPending}
          className='h-32 w-full resize-none border-b border-border-base bg-transparent py-3 text-lg text-text-base outline-none transition-colors placeholder:text-text-subtle/60 focus:border-text-base'
        />
      </label>
      <button
        type='submit'
        disabled={isPending}
        className='group inline-flex w-fit items-center gap-3 rounded-full bg-text-base px-6 py-3 text-[15px] font-medium text-bg-base transition-opacity disabled:opacity-60'
      >
        {isPending ? "Sending…" : "Send message"}
        <ArrowRight
          size={16}
          className='transition-transform group-hover:translate-x-1'
        />
      </button>
    </form>
  );
}
