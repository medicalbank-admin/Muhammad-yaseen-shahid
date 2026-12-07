"use client";
import { useState } from "react";

type Book = { id:string; title:string; slug:string; price:number; currency:string; inventory:number; format:string; digitalReady?:boolean; };
export default function AddToCartButton({book}:{book:Book}) {
  const [added,setAdded]=useState(false);
  const digital=book.format==="digital";
  const disabled=digital?!book.digitalReady:book.inventory<1;
  function add() {
    if(disabled)return;
    const raw=localStorage.getItem("ys_author_cart");
    const items=raw?JSON.parse(raw) as (Book&{quantity:number})[]:[];
    const found=items.find(x=>x.id===book.id);
    const limit=digital?20:book.inventory;
    if(found)found.quantity=Math.min(found.quantity+1,limit);
    else items.push({...book,quantity:1});
    localStorage.setItem("ys_author_cart",JSON.stringify(items));
    window.dispatchEvent(new Event("ys-cart-updated"));
    setAdded(true);
    setTimeout(()=>setAdded(false),1600);
  }
  return <button className="book-add-button" disabled={disabled} onClick={add}>
    {disabled?(digital?"DIGITAL FILE NOT READY":"OUT OF STOCK"):added?"ADDED TO CART ✓":digital?"ADD DIGITAL EDITION +":"ADD TO CART +"}
  </button>;
}