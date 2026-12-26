import{t}from"./CodeLab-iSYo3GL-.js";import{L as e,T as n,X as r,_,_t as a,b,g,ht as c,x as l}from"./modules/shiki-C3jHMz8W.js";import{t as u}from"./split-right-DZLRwm70.js";import{ct as d,st as f}from"./index-DZcAdk4m.js";var p={__name:`slides.md__slidev_6`,setup(p){let{$slidev:m,$nav:h,$clicksContext:s,$clicks:i,$page:v,$renderContext:y,$frontmatter:o}=d();return s.setup(),(d,p)=>{let m=t;return e(),_(u,a(n(c(f)(c(o),5))),{code:r(t=>[l(m,{id:`py-debug-01`,lang:`python`,title:`Call Stack + Referencias en Memoria`,code:`def duplicar_lista(valores):
    resultado = []
    for v in valores:
        resultado.append(v * 2)
    return resultado

numeros = [3, 5, 8]
dobles = duplicar_lista(numeros)
print('Resultado:', dobles)`},null,8,[`code`])]),default:r(()=>[p[0]||=g(`h1`,null,`Depurador Paso a Paso (Trace & Replay)`,-1),p[1]||=g(`p`,null,[b(`Pulsa `),g(`strong`,null,`Depurar`),b(` para avanzar y retroceder línea por línea observando:`)],-1),p[2]||=g(`ul`,null,[g(`li`,null,[g(`strong`,null,`Call Stack`),b(`: frames activos de `),g(`code`,null,`Global`),b(` y `),g(`code`,null,`duplicar_lista()`),b(`.`)]),g(`li`,null,[g(`strong`,null,`Variables locales`),b(` con tipos coloreados.`)]),g(`li`,null,[g(`strong`,null,`Heap (Memoria)`),b(`: cómo cambia la lista compartida al mutarla por referencia.`)])],-1)]),_:1},16)}}};export{p as default};