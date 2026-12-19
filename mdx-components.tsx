import type { MDXComponents } from "mdx/types";

// Cómo se ve cada pieza de un artículo del blog.
// Escribes Markdown normal (## Título, **negrita**, - listas…) y aquí le damos el estilo de Sciox.
const components: MDXComponents = {
  h2: (props) => (
    <h2 className="mt-14 mb-5 scroll-mt-28 text-balance font-display text-xl text-white md:text-2xl" {...props} />
  ),
  h3: (props) => <h3 className="mt-10 mb-3 text-lg text-sciox-green" {...props} />,
  p: (props) => <p className="my-5 leading-relaxed text-white/70" {...props} />,
  a: (props) => (
    <a
      className="text-sciox-green underline decoration-sciox-green/30 underline-offset-4 transition hover:decoration-sciox-green"
      target={props.href?.startsWith("http") ? "_blank" : undefined}
      rel={props.href?.startsWith("http") ? "noopener noreferrer" : undefined}
      {...props}
    />
  ),
  strong: (props) => <strong className="font-medium text-white" {...props} />,
  ul: (props) => <ul className="my-5 space-y-2 text-white/70" {...props} />,
  ol: (props) => <ol className="my-5 list-decimal space-y-2 pl-5 text-white/70 marker:text-sciox-green" {...props} />,
  li: (props) => (
    <li className="relative pl-5 leading-relaxed [ol_&]:pl-1 [ul_&]:before:absolute [ul_&]:before:left-0 [ul_&]:before:text-sciox-green [ul_&]:before:content-['›']" {...props} />
  ),
  blockquote: (props) => (
    <blockquote className="my-8 border-l-2 border-sciox-green pl-5 text-lg text-white/80 italic [&_p]:text-white/80" {...props} />
  ),
  code: (props) => (
    <code className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-[0.9em] text-sciox-green [pre_&]:bg-transparent [pre_&]:p-0" {...props} />
  ),
  pre: (props) => (
    <pre className="my-6 overflow-x-auto rounded-2xl border border-white/10 bg-sciox-graphite/60 p-5 text-sm leading-relaxed" {...props} />
  ),
  hr: () => <hr className="my-12 border-white/10" />,
  img: (props) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img className="my-8 w-full rounded-2xl border border-white/10" alt={props.alt ?? ""} {...props} />
  ),
};

export function useMDXComponents(): MDXComponents {
  return components;
}
