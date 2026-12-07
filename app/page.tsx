import { ArrowUpRight, ArrowRight, Mail, ShoppingBag } from "lucide-react";
import Link from "next/link";
import SiteNavigation from "./components/site-navigation";
import AddToCartButton from "./components/add-to-cart-button";
import { contentRequest } from "@/lib/content-store";

type Book = { id:string; title:string; slug:string; description:string|null; cover_url:string|null; format:string; price:number; currency:string; inventory:number; digital_file_path:string|null };

export default async function Home() {
  let books:Book[]=[];
  try { books=await contentRequest<Book[]>("books?select=id,title,slug,description,cover_url,format,price,currency,inventory,digital_file_path&published=eq.true&order=featured.desc,created_at.desc&limit=3"); } catch {}
  return <main className="editorial-home">
    <div className="ed-topline"><span>THE PERSONAL WEBSITE OF</span><span>POETRY · IDEAS · THE WRITTEN WORD</span><span>PAKISTAN&nbsp; / &nbsp;WORLDWIDE</span></div>
    <SiteNavigation />
    <section className="ed-hero" id="explore">
      <div className="ed-hero-copy">
        <div className="ed-overline"><span>01</span><i/> THE AUTHOR'S BOOKSTORE & LITERARY HOME</div>
        <h1>Muhammad<br/>Yaseen <em>Shahid.</em></h1>
        <div className="ed-hero-bottom">
          <p>Discover books, collect editions, and explore poetry and prose by Muhammad Yaseen Shahid.</p>
          <Link href="/books" className="ed-round-link">ENTER THE<br/>BOOKSTORE <ArrowUpRight size={19}/></Link>
        </div>
        <div className="ed-hero-index"><span>BOOKS</span><span>POETRY</span><span>PROSE</span></div>
      </div>
      <div className="ed-hero-image"><div className="ed-image-overlay"/><div className="ed-image-caption"><span>AN INDEPENDENT AUTHOR & PUBLISHING SPACE</span><span>01 / 04</span></div><div className="ed-image-note">WORDS<br/>THAT<br/><i>REMAIN.</i></div></div>
      <div className="ed-hero-side">OFFICIAL BOOKSTORE&nbsp; — &nbsp;WORDS THAT REMAIN</div>
    </section>

    <section className="home-storefront" id="bookstore">
      <div className="home-store-head"><div><div className="ed-section-tag"><span>02</span> THE OFFICIAL BOOKSTORE</div><h2>Books worth<br/><em>keeping close.</em></h2><p>Browse available print and digital editions. Every listing is published from the author’s catalogue.</p></div><div className="home-store-actions"><Link href="/cart"><ShoppingBag size={16}/> VIEW CART</Link><Link href="/books">ALL BOOKS <ArrowUpRight size={15}/></Link></div></div>
      {books.length ? <div className="home-store-grid">{books.map(book=><article className="home-store-card" key={book.id}><Link href={"/books"} className="home-store-cover">{book.cover_url?<img src={book.cover_url} alt={book.title+" cover"}/>:<div className="home-cover-placeholder"><img src="/author-logo.svg" alt="Muhammad Yaseen Shahid logo" /><strong>{book.title}</strong></div>}<span className="home-cover-format">{book.format.toUpperCase()} EDITION</span></Link><div className="home-store-info"><h3>{book.title}</h3><p>{book.description||"An edition from the author’s catalogue."}</p><div className="home-store-price"><strong>{book.currency} {Number(book.price).toLocaleString("en-PK")}</strong><span>{book.format==="digital"?(book.digital_file_path?"READY TO DELIVER":"IN PREPARATION"):book.inventory>0?"IN STOCK":"SOLD OUT"}</span></div><AddToCartButton book={{id:book.id,title:book.title,slug:book.slug,price:book.price,currency:book.currency,inventory:book.inventory,format:book.format,digitalReady:Boolean(book.digital_file_path)}}/></div></article>)}</div>:<div className="home-store-empty"><div className="home-store-empty-mark"><img src="/author-logo.svg" alt="Muhammad Yaseen Shahid logo" /></div><div><span>THE FIRST EDITIONS</span><h3>The catalogue is being prepared.</h3><p>Books will appear here as soon as their titles, cover artwork, edition details and prices are confirmed. No sample or invented products are offered for sale.</p><Link href="/books">VISIT THE BOOKSTORE FOR UPDATES <ArrowRight size={14}/></Link></div></div>}
    </section>

    <section className="ed-manifesto" id="story"><div className="ed-section-tag"><span>03</span> A NOTE ON THE AUTHOR</div><div className="ed-manifesto-content"><h2>Some things are too important to be <em>left unsaid.</em></h2><div><p>I am Muhammad Yaseen Shahid. This is a space for my poetry, prose, reflections and ongoing inquiries — a place where language meets lived experience, and where a thought is given the time it deserves.</p><Link href="/about" className="ed-text-link">A LITTLE MORE ABOUT THE AUTHOR <ArrowUpRight size={14}/></Link></div></div></section>

    <section className="ed-writing"><div className="ed-section-heading"><div><div className="ed-section-tag"><span>04</span> THE LITERARY WORLD</div><h2>Different forms.<br/><em>One inner voice.</em></h2></div><Link href="/library" className="ed-text-link">ENTER THE LIBRARY <ArrowUpRight size={14}/></Link></div><div className="ed-writing-grid">
      <Link href="/library#urdu" className="ed-writing-card ed-urdu"><span className="ed-card-no">01 / اردو</span><div className="ed-urdu-word" lang="ur" dir="rtl">شاعری</div><div className="ed-card-foot"><span>URDU POETRY</span><ArrowUpRight/></div></Link>
      <Link href="/library" className="ed-writing-card ed-english"><span className="ed-card-no">02 / VERSE</span><h3>Poetry<br/><em>in English.</em></h3><div className="ed-card-foot"><span>ENGLISH POETRY</span><ArrowUpRight/></div></Link>
      <Link href="/library" className="ed-writing-card ed-prose"><span className="ed-card-no">03 / THOUGHT</span><h3>Essays &<br/><em>reflections.</em></h3><div className="ed-card-foot"><span>PROSE · IDEAS · NOTES</span><ArrowUpRight/></div></Link>
    </div></section>

    <section className="ed-quote"><div className="ed-quote-mark">“</div><div className="ed-quote-body"><div className="ed-section-tag"><span>05</span> A LINE TO REMEMBER</div><blockquote>When the fish speaks of the crocodile, you must listen and believe.</blockquote><div className="ed-quote-author"><span/> MUHAMMAD YASEEN SHAHID</div></div><div className="ed-quote-number">05</div></section>

    <section className="ed-journal"><div><div className="ed-section-tag"><span>06</span> THE JOURNAL</div><h2>An open notebook<br/>for <em>unfinished thoughts.</em></h2></div><div className="ed-journal-right"><p>Observations, questions, essays and notes from the margins of everyday life. A journal for ideas that deserve more than a passing thought.</p><Link href="/journal" className="ed-text-link">READ THE JOURNAL <ArrowUpRight size={14}/></Link></div></section>

    <footer className="ed-footer" id="contact"><div className="ed-footer-top"><div><div className="ed-section-tag"><span>07</span> CORRESPONDENCE</div><h2>Let's begin<br/><em>a conversation.</em></h2></div><div className="ed-footer-contact"><p>For book orders, publishing, literary collaborations and thoughtful correspondence.</p><Link href="/contact" className="ed-light-button">WRITE TO ME <Mail size={15}/></Link></div></div><div className="ed-footer-bottom"><Link href="/" className="ed-footer-brand"><img src="/author-logo.svg" alt="Muhammad Yaseen Shahid logo" /></Link><span>© {new Date().getFullYear()} MUHAMMAD YASEEN SHAHID</span><span>WORDS THAT REMAIN.</span><a href="#">BACK TO TOP ↑</a></div></footer>
  </main>;
}