"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import SiteNavigation from "../components/site-navigation";

type Item={id:string;title:string;price:number;currency:string;inventory:number;format:string;quantity:number;};
type Order={order_number:string;total:number;payment_method:string;};
export default function CartPage(){
  const[items,setItems]=useState<Item[]>([]);
  const[form,setForm]=useState({name:"",email:"",phone:"",address:"",city:"",note:""});
  const[paymentMethod,setPaymentMethod]=useState("cash_on_delivery");
  const[busy,setBusy]=useState(false);
  const[error,setError]=useState("");
  const[order,setOrder]=useState<Order|null>(null);
  function load(){try{setItems(JSON.parse(localStorage.getItem("ys_author_cart")||"[]"));}catch{setItems([]);}}
  useEffect(()=>{load();const f=()=>load();window.addEventListener("ys-cart-updated",f);window.addEventListener("storage",f);return()=>{window.removeEventListener("ys-cart-updated",f);window.removeEventListener("storage",f);};},[]);
  const total=items.reduce((sum,item)=>sum+Number(item.price)*item.quantity,0);
  const hasDigital=items.some(item=>item.format==="digital");
  const needsShipping=items.some(item=>item.format!=="digital");
  const effectivePayment=hasDigital?"bank_transfer":paymentMethod;
  function change(key:keyof typeof form,value:string){setForm(old=>({...old,[key]:value}));}
  function quantity(id:string,next:number){setItems(old=>{const updated=old.map(item=>item.id===id?{...item,quantity:Math.max(1,Math.min(item.format==="digital"?20:item.inventory,next))}:item);localStorage.setItem("ys_author_cart",JSON.stringify(updated));return updated;});}
  function remove(id:string){setItems(old=>{const updated=old.filter(item=>item.id!==id);localStorage.setItem("ys_author_cart",JSON.stringify(updated));return updated;});}
  async function submit(event:React.FormEvent){
    event.preventDefault();setBusy(true);setError("");
    try{
      const response=await fetch("/api/orders",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...form,payment_method:effectivePayment,items:items.map(item=>({book_id:item.id,quantity:item.quantity}))})});
      const data=await response.json();
      if(!response.ok)throw new Error(data.error||"Unable to place order");
      setOrder(data.order);setItems([]);localStorage.removeItem("ys_author_cart");
    }catch(error){setError(error instanceof Error?error.message:"Unable to place order.");}
    finally{setBusy(false);}
  }
  return <><div className="ed-topline"><span>THE PERSONAL WEBSITE OF</span><span>POETRY · IDEAS · THE WRITTEN WORD</span><span>PAKISTAN / WORLDWIDE</span></div><SiteNavigation/><main className="subpage">
    <section className="subhero"><div className="eyebrow">THE BOOKSTORE · YOUR CART</div><h1>Your selected<br/><em>editions.</em></h1><p>Review your selection and confirm your order securely.</p></section>
    {order?<section className="order-success"><span className="eyebrow">ORDER RECEIVED · PAYMENT NOT YET VERIFIED</span><h2>Thank you for your order.</h2><p>Reference: <strong>{order.order_number}</strong></p><p>Order total: <strong>PKR {Number(order.total).toLocaleString("en-PK")}</strong>.</p>{order.payment_method==="bank_transfer"&&<p>To arrange bank-transfer payment, send a message through the <Link href="/contact">Contact page</Link> and include your order reference. Digital access remains locked until payment is verified by the author.</p>}<Link className="ed-dark-button" href={"/orders/track?number="+encodeURIComponent(order.order_number)}>TRACK ORDER ↗</Link></section>:<section className="cart-layout">
      <div>{items.length?items.map(item=><article className="cart-row" key={item.id}><div><h2>{item.title}</h2><p>PKR {Number(item.price).toLocaleString("en-PK")} · {item.format==="digital"?"DIGITAL EDITION":"PRINT EDITION"}</p><div className="cart-quantity"><button type="button" onClick={()=>quantity(item.id,item.quantity-1)}>-</button><span>{item.quantity}</span><button type="button" onClick={()=>quantity(item.id,item.quantity+1)}>+</button><button type="button" className="cart-remove" onClick={()=>remove(item.id)}>Remove</button></div></div><strong>PKR {(item.price*item.quantity).toLocaleString("en-PK")}</strong></article>):<div className="cart-empty"><h2>Your cart is empty.</h2><p>Browse the bookstore and choose an edition.</p><Link className="ed-dark-button" href="/books">EXPLORE BOOKS ↗</Link></div>}</div>
      {items.length>0&&<form className="checkout-form" onSubmit={submit}><span className="eyebrow">CUSTOMER DETAILS</span><h2>{needsShipping?"Where should we send it?":"Who should receive the edition?"}</h2>
        {(["name","email","phone"] as const).map(key=><label key={key}>{({name:"Full name",email:"Email address",phone:"Mobile / WhatsApp"})[key]}<input required type={key==="email"?"email":"text"} value={form[key]} onChange={event=>change(key,event.target.value)}/></label>)}
        {needsShipping&&<><label>Delivery address<textarea required minLength={8} value={form.address} onChange={event=>change("address",event.target.value)}/></label><label>City<input required value={form.city} onChange={event=>change("city",event.target.value)}/></label></>}
        <label>Order note (optional)<textarea value={form.note} onChange={event=>change("note",event.target.value)}/></label>
        <label>Payment method<select value={effectivePayment} disabled={hasDigital} onChange={event=>setPaymentMethod(event.target.value)}><option value="cash_on_delivery" disabled={hasDigital}>Cash on delivery {hasDigital?"(unavailable for digital editions)":""}</option><option value="bank_transfer">Bank transfer / manual verification</option></select></label>
        <div className="checkout-total"><span>ORDER TOTAL</span><strong>PKR {total.toLocaleString("en-PK")}</strong></div>
        <p className="checkout-disclaimer">{effectivePayment==="bank_transfer"?"After placing the order, contact the author through the Contact page for payment instructions and include your order reference. Digital downloads are unlocked only after payment is manually verified.":"Cash on delivery for print editions. Delivery charges will be confirmed separately before dispatch."}</p>
        {error&&<p className="contact-error">{error}</p>}<button className="ed-dark-button" disabled={busy}>{busy?"PLACING ORDER…":effectivePayment==="bank_transfer"?"PLACE ORDER · PAYMENT PENDING ↗":"PLACE COD ORDER ↗"}</button>
      </form>}
    </section>}
    <footer className="subfooter">© {new Date().getFullYear()} MUHAMMAD YASEEN SHAHID <Link href="/">RETURN TO THE HOME PAGE ↗</Link></footer>
  </main></>;
}