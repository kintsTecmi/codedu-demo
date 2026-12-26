import{t}from"./CodeLab-CCddb5Uj.js";import{B as e,C as n,L as r,T as i,X as a,_,_t as s,g,ht as l,x as u,y as d}from"./modules/shiki-C3jHMz8W.js";import{ct as f,st as p}from"./index-DIFyaZfm.js";import{t as m}from"./BrandOverlay-BSjEd9ns.js";var h={class:`slidev-layout codedu-layout-full-code relative h-full w-full p-4 flex flex-col`},c={class:`flex-1 min-h-0 flex flex-col`},o=n({__name:`full-code`,setup(t){let{$slidev:n,$nav:i,$clicksContext:a,$clicks:_,$page:s,$renderContext:l,$frontmatter:p}=f();return(t,n)=>(r(),d(`div`,h,[g(`div`,c,[e(t.$slots,`default`),e(t.$slots,`code`)]),u(m)]))}}),v={__name:`slides.md__slidev_5`,setup(e){let{$slidev:n,$nav:g,$clicksContext:d,$clicks:m,$page:h,$renderContext:c,$frontmatter:v}=f();return d.setup(),(e,n)=>{let g=t;return r(),_(o,s(i(l(p)(l(v),4))),{default:a(()=>[u(g,{id:`js-challenge-full`,lang:`javascript`,title:`Laboratorio a pantalla completa`,placeholder:`// Experimenta libremente en JavaScript...`,code:`function fibonacci(n) {
  const seq = [0, 1];
  for (let i = 2; i < n; i++) {
    seq.push(seq[i - 1] + seq[i - 2]);
  }
  return seq.slice(0, n);
}

console.log('Fibonacci(10):', fibonacci(10));`},null,8,[`code`])]),_:1},16)}}};export{v as default};