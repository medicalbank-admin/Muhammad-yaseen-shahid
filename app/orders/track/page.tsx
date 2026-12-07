"use client";
import {useState} from "react";
import Link from "next/link";
import SiteNavigation from "../../components/site-navigation";

type OrderItem={book_id:string|null;book_title:string};
type Order={order_number:string;status:string;payment_status:string;total:number;created_at:string;customer_name:string;order_items:OrderItem[]};
export default function TrackPage(){
  const[number,setNumber]=useState("");
  const[email,setEmail]=useState("");
  const[orders,setOrders]=useState<Order[]>([]);
  const[error,setError]=useState("");
  const[busy,setBusy]=useState(false);
  async function submit(event:React.FormEvent){
    event.preventDefault();setBusy(true);setError("");setOrders([]);
    try{
      const response=await fetch("/api/orders/track?number="+encodeURIComponent(number)+"&email="+encodeURIComponent(email));
      const data=await response.json();
      if(!response.ok)throw new Error(data.error||"Unable to retrieve purchases");
      setOrders(data.orders||[]);
    }catch(error){setError(error instanceof Error?error.message:"Unable to retrieve purchases");}
    finally{setBusy(false);}
  }
  return <><div className="ed-topline"><span>THE PERSONAL WEBSITE OF</span><span>POETRY · IDEAS · THE WRITTEN WORD</span><span>PAKISTAN / WORLDWIDE</span></div><SiteNavigation/><main className="subpage">
    <section className="subhero"><div className="eyebrow">CUSTOMER CARE · YOUR PURCHASES</div><h1>Your orders<br/><em>& digital library.</em></h1><p>Enter any one order reference and the checkout email to securely view your purchase history and access eligible digital editions.</p></section>
    <form className="track-form" onSubmit={submit}><label>One order reference<input required value={number} onChange={event=>setNumber(event.target.value.toUpperCase())}/></label><label>Checkout email address<input required type="email" value={email} onChange={event=>setEmail(event.target.value)}/></label><button className="ed-dark-button" disabled={busy}>{busy?"RETRIEVING…":"VIEW MY PURCHASES ↗"}</button>{error&&<p className="contact-error">{error}</p>}</form>
    {orders.length>0&&<section className="purchase-history"><div className="eyebrow">PURCHASE HISTORY · {orders.length} ORDER{orders.length===1?"":"S"}</div>{orders.map(order=><article className="tracked-order" key={order.order_number}><div className="purchase-order-head"><span className="eyebrow">{order.order_number}</span><span>{new Date(order.created_at).toLocaleDateString()}</span></div><h2>{order.status.toUpperCase()}</h2><p>Payment: {order.payment_status.toUpperCase()}</p><strong>PKR {Number(order.total).toLocaleString("en-PK")}</strong><div className="tracked-order-items"><h3>Items in this order</h3>{(order.order_items||[]).map((item,index)=><div key={index}><span>{item.book_title}</span>{item.book_id&&order.payment_status==="verified"&&order.status!=="cancelled"?<a href={"/api/ebooks/download?number="+encodeURIComponent(order.order_number)+"&email="+encodeURIComponent(email)+"&book="+encodeURIComponent(item.book_id)}>DOWNLOAD SECURELY ↗</a>:<small>{order.payment_status==="verified"?"No digital file is attached to this item.":"Digital access unlocks after payment verification."}</small>}</div>)}</div></article>)}</section>}
    <footer className="subfooter">© {new Date().getFullYear()} MUHAMMAD YASEEN SHAHID <Link href="/">RETURN TO THE HOME PAGE ↗</Link></footer>
  </main></>;
}
