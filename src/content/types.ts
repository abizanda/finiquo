/* Formato del texto explicativo de cada país (SEO y ayuda): secciones con párrafos o listas
   y preguntas frecuentes, que también se publican como FAQPage (JSON-LD). */
export interface Section { h: string; p?: string[]; ul?: string[]; }
export interface Faq { q: string; a: string; }
export interface CountryContent { intro: string; sections: Section[]; faq: Faq[]; faqTitle: string; }
