import{t}from"./CodeLab-CCddb5Uj.js";import{L as e,T as n,X as r,_,_t as a,b,g,ht as c,x as l}from"./modules/shiki-C3jHMz8W.js";import{t as u}from"./split-right-glOLuZCB.js";import{ct as d,st as f}from"./index-DIFyaZfm.js";var p={__name:`slides.md__slidev_4`,setup(p){let{$slidev:m,$nav:h,$clicksContext:s,$clicks:i,$page:v,$renderContext:y,$frontmatter:o}=d();return s.setup(),(d,p)=>{let m=t;return e(),_(u,a(n(c(f)(c(o),3))),{code:r(t=>[l(m,{id:`js-dom-01`,lang:`javascript`,title:`DOM y Tablas en Sandbox`,code:`const estudiantes = [
  { nombre: 'Ana', lenguaje: 'Python', puntos: 98 },
  { nombre: 'Luis', lenguaje: 'JavaScript', puntos: 95 },
];

console.log('Total de estudiantes:', estudiantes.length);
console.table(estudiantes);

renderHTML(\`<div style='padding:12px;border-radius:8px;background:#1e293b;color:#f8fafc'>\` +
  \`<h3 style='margin:0 0 6px;color:#38bdf8'>Hola desde el DOM aislado</h3>\` +
  \`<p style='margin:0;font-size:13px'>Registrados: <strong>\${estudiantes.length}</strong> estudiantes.</p>\` +
  \`</div>\`);`},null,8,[`code`])]),default:r(()=>[p[0]||=g(`h1`,null,`JavaScript: Consola + Preview HTML/DOM`,-1),p[1]||=g(`p`,null,[b(`En `),g(`code`,null,`top-bottom`),b(`, la teoría queda arriba y el laboratorio ocupa todo el ancho inferior. Usa `),g(`code`,null,`console.log`),b(`, `),g(`code`,null,`console.table`),b(` o `),g(`code`,null,`renderHTML(...)`),b(` en el sandbox aislado.`)],-1)]),_:1},16)}}};export{p as default};