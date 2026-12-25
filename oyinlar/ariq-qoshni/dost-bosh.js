// Do'stlar qishlog'i, 1-qism: o'yin qurilishidan oldin qaysi hovli meniki ekanini aytadi.
'use strict';
let DOST=null;
try{const d=JSON.parse(sessionStorage.getItem('ariq-dost'));if(d&&/^[A-Z0-9]{5}$/.test(d.kod)&&[0,1,2,3,4].includes(d.orin)&&typeof d.sir==='string')DOST=d;
 // Boshqa qishloqqa taklif havolasi ochilgan bo'lsa, eski qishloqqa qaytmaydi
 const m=/^#xona=([A-Za-z0-9]{5})$/.exec(location.hash);if(DOST&&m&&m[1].toUpperCase()!==DOST.kod&&!sessionStorage.getItem('ariq-kod-'+m[1].toUpperCase())){DOST=null;sessionStorage.removeItem('ariq-dost')}}catch(e){}
