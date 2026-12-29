(()=>{const m=new Map(),s={getItem:k=>m.has(String(k))?m.get(String(k)):null,setItem:(k,v)=>{m.set(String(k),String(v))},removeItem:k=>{m.delete(String(k))},clear:()=>m.clear(),key:i=>[...m.keys()][i]??null,get length(){return m.size}};
Object.defineProperty(window,"localStorage",{value:s,configurable:true});
/* The guide moves focus itself, so opening a dialog doesn't pop up a phone keyboard. */
HTMLElement.prototype.focus=function(){};})();
