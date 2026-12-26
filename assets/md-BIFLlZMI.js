import{t}from"./CodeLab-iSYo3GL-.js";import{L as e,T as n,X as r,_,_t as a,b,g,ht as c,x as l}from"./modules/shiki-C3jHMz8W.js";import{t as u}from"./split-right-DZLRwm70.js";import{ct as d,st as f}from"./index-DZcAdk4m.js";var p={__name:`slides.md__slidev_7`,setup(p){let{$slidev:m,$nav:h,$clicksContext:s,$clicks:i,$page:v,$renderContext:y,$frontmatter:o}=d();return s.setup(),(d,p)=>{let m=t;return e(),_(u,a(n(c(f)(c(o),6))),{code:r(t=>[l(m,{id:`ts-demo-01`,lang:`typescript`,title:`Tipos + Depurador en TypeScript`,code:`interface Alumno {
  nombre: string;
  nota: number;
}

function promedio(lista: Alumno[]): number {
  let suma = 0;
  for (const a of lista) {
    suma += a.nota;
  }
  return suma / lista.length;
}

const grupo: Alumno[] = [
  { nombre: 'Sofía', nota: 95 },
  { nombre: 'Mateo', nota: 89 },
];
console.log('Promedio:', promedio(grupo));`},null,8,[`code`])]),default:r(()=>[p[0]||=g(`h1`,null,`TypeScript en el Navegador`,-1),p[1]||=g(`p`,null,[b(`Gracias al patrón `),g(`code`,null,`LanguageAdapter`),b(`, `),g(`strong`,null,`TypeScript`),b(` transpila al instante en el navegador con `),g(`code`,null,`sucrase`),b(` y hereda:`)],-1),p[2]||=g(`ul`,null,[g(`li`,null,`Consola y Preview HTML/DOM.`),g(`li`,null,[g(`strong`,null,`Depurador paso a paso (Trace & Replay)`),b(` manteniendo los números de línea originales.`)])],-1)]),_:1},16)}}};export{p as default};