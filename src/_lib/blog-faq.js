// Renders a blog post's FAQ with the same accordion the home page uses.
//
// Posts keep one source format: the grey-card markup between the SEOAI:FAQ markers
// (see "FAQ design" in CLAUDE.md). This transform reads the questions and answers out
// of that block at build time and re-renders them as the click-to-open accordion, so
// no post is edited by hand and the visible list stays the one the FAQPage JSON-LD
// (kept untouched inside the block) describes. A block it cannot parse is left as is.

const BLOCK = /<!-- SEOAI:FAQ:START -->([\s\S]*?)<!-- SEOAI:FAQ:END -->/;
const HEADING = /<h[23][^>]*>([\s\S]*?)<\/h[23]>/;
const ITEM = /<div>\s*<p class="[^"]*font-medium[^"]*">([\s\S]*?)<\/p>\s*([\s\S]*?)\s*<\/div>(?=\s*(?:<div>|<\/div>\s*<\/div>|$))/g;
const SCRIPT = /<script type="application\/ld\+json">[\s\S]*?<\/script>/g;

const P_ONLY = /^<p class="[^"]*">([\s\S]*)<\/p>$/;
function renderAnswer(html) {
  const single = html.match(P_ONLY);
  if (single && !/<p[\s>]/.test(single[1])) {
    return `<p class="!m-0 pt-3 pr-10 text-[14px] leading-relaxed text-[#6B7280] sm:text-[15px]">${single[1]}</p>`;
  }
  return `<div class="pt-3 pr-10 text-[14px] leading-relaxed text-[#6B7280] sm:text-[15px] [&_p]:!m-0 [&_p]:!text-[inherit] [&_ul]:mt-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1 [&_li]:text-[#6B7280]">${html.replace(/ class="[^"]*"/g, (m) => (/list-disc|space-y/.test(m) ? '' : m))}</div>`;
}

function renderItem({ question, answer }, n) {
  return `<div class="py-5"><h3 class="!m-0 !text-[16px] !font-medium"><button @click="activeIndex = (activeIndex === ${n}) ? null : ${n}" class="flex w-full items-center justify-between gap-4 text-left group" :aria-expanded="activeIndex === ${n} ? 'true' : 'false'" aria-controls="faq-answer-${n}"><span class="text-[16px] font-medium leading-snug text-[#111827] transition-colors group-hover:text-navy-600 sm:text-[17px]">${question}</span><span class="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border border-navy-200 text-navy-500 transition-transform duration-200" :class="activeIndex === ${n} ? 'rotate-45' : ''"><svg class="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg></span></button></h3><div id="faq-answer-${n}" x-show="activeIndex === ${n}" x-cloak x-transition:enter="transition ease-out duration-200" x-transition:enter-start="opacity-0 -translate-y-2" x-transition:enter-end="opacity-100 translate-y-0" x-transition:leave="transition ease-in duration-150" x-transition:leave-start="opacity-100 translate-y-0" x-transition:leave-end="opacity-0 -translate-y-2" class="overflow-hidden">${renderAnswer(answer)}</div></div>`;
}

export function renderBlogFaq(html) {
  const match = html.match(BLOCK);
  if (!match) return html;
  const inner = match[1];
  const heading = (inner.match(HEADING) || [])[1];
  const items = [...inner.matchAll(ITEM)].map((m) => ({ question: m[1], answer: m[2] }));
  if (!heading || !items.length) return html;
  const schema = (inner.match(SCRIPT) || []).join('');
  const section = `<!-- SEOAI:FAQ:START --><section class="not-prose mt-16 border-t border-navy-100 pt-14" aria-labelledby="faq-heading"><div class="mx-auto mb-10 max-w-2xl text-center"><span class="mb-4 block font-mono text-[11px] uppercase tracking-wider text-[#9CA3AF]">Support</span><h2 id="faq-heading" class="text-[28px] font-medium leading-[1.2] tracking-tight text-[#111827] sm:text-[32px] lg:text-[36px]">${heading}</h2></div><div x-data="{ activeIndex: null }"><div class="divide-y divide-navy-100">${items.map((item, i) => renderItem(item, i + 1)).join('')}</div></div></section>${schema}<!-- SEOAI:FAQ:END -->`;
  return html.replace(BLOCK, () => section);
}
