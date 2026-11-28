const exact=new Intl.NumberFormat('es-ES',{maximumFractionDigits:0});
const compact=new Intl.NumberFormat('es-ES',{notation:'compact',maximumFractionDigits:1});
function count(value){return Number.isFinite(value)?Math.max(0,Math.trunc(value)):0;}
export function formatBalance(value){const n=count(value);return n<10000?exact.format(n):compact.format(n);}
export function exactBalance(value){return exact.format(count(value));}
