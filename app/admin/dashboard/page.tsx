import { redirect } from "next/navigation";
import Link from "next/link";
import { isAdminSessionValid } from "@/lib/admin-auth";
import { contentRequest } from "@/lib/content-store";
import AdminLogout from "./logout";

type OrderSummary = { total: number; payment_status: string; status: string; email: string };
type CountRow = { id: string };

const areas = [
  { number: "01", title: "Literary works", detail: "Create and organise Urdu poetry, English poetry, prose and quotations.", status: "Drafts · publication · private manuscripts", href: "/admin/dashboard/content" },
  { number: "02", title: "Book catalogue", detail: "Prepare print and digital editions, covers, descriptions, pricing and inventory.", status: "Private eBook files · catalogue", href: "/admin/dashboard/content?type=books" },
  { number: "03", title: "Journal", detail: "Draft essays, reflections and long-form articles.", status: "Manage journal entries", href: "/admin/dashboard/content?type=journal" },
  { number: "04", title: "Media & private files", detail: "Upload public artwork and attach private manuscripts or paid eBook files to saved works.", status: "Private buckets · signed uploads", href: "/admin/dashboard/content" },
];

export default async function AdminDashboard() {
  if (!(await isAdminSessionValid())) redirect("/admin");

  let databaseReady = false;
  let orders: OrderSummary[] = [];
  let publishedWorks = 0;
  let publishedBooks = 0;
  let publishedJournal = 0;

  try {
    const [orderRows, works, books, journal] = await Promise.all([
      contentRequest<OrderSummary[]>("orders?select=total,payment_status,status,email"),
      contentRequest<CountRow[]>("literary_works?select=id&published=eq.true"),
      contentRequest<CountRow[]>("books?select=id&published=eq.true"),
      contentRequest<CountRow[]>("journal_entries?select=id&published=eq.true"),
    ]);
    orders = orderRows;
    publishedWorks = works.length;
    publishedBooks = books.length;
    publishedJournal = journal.length;
    databaseReady = true;
  } catch {
    // Keep the dashboard usable while the owner finishes Supabase setup.
  }

  const verifiedSales = orders.filter(order => order.payment_status === "verified").reduce((sum, order) => sum + Number(order.total || 0), 0);
  const pendingOrders = orders.filter(order => order.status === "pending" || order.payment_status === "unverified").length;
  const customers = new Set(orders.map(order => order.email.toLowerCase()).filter(Boolean)).size;
  const publishedTotal = publishedWorks + publishedBooks + publishedJournal;

  return <main className="admin-shell">
    <aside className="admin-sidebar">
      <Link href="/" className="admin-sidebrand"><img src="/author-logo.svg" alt="" /><span>AUTHOR STUDIO<small>MUHAMMAD YASEEN SHAHID</small></span></Link>
      <div className="admin-side-label">WORKSPACE</div>
      <a className="admin-side-active" href="#overview">Overview</a>
      <Link href="/admin/dashboard/content">Content studio</Link>
      <Link href="/admin/dashboard/content?type=books">Bookstore</Link>
      <Link href="/admin/dashboard/content?type=journal">Journal</Link>
      <a href="#workspaces">Media library</a>
      <Link href="/admin/dashboard/inbox">Inbox / Messages</Link>
      <Link href="/admin/dashboard/orders">Customer orders</Link>
      <div className="admin-sidebar-bottom"><span>PRIVATE AUTHOR AREA</span><AdminLogout/></div>
    </aside>
    <section className="admin-main">
      <header className="admin-topbar"><div><span className="admin-kicker">AUTHOR STUDIO / OVERVIEW</span><h1>Good to see you.</h1></div><Link href="/" className="admin-view-site">View public website ↗</Link></header>
      <div className="admin-welcome" id="overview"><div><span className="admin-kicker">YOUR CREATIVE WORKSPACE</span><h2>A home for the <em>words</em> you share.</h2><p>Manage your literary works, books, journal, correspondence and customer orders from one private publishing workspace.</p></div><div className="admin-seal"><img src="/author-logo.svg" alt="" /><span>AUTHOR</span></div></div>
      <div className="admin-live-status"><span className={databaseReady ? "admin-status-dot is-live" : "admin-status-dot"}></span>{databaseReady ? "SUPABASE CONNECTED · LIVE DATA" : "DATABASE NOT CONNECTED · CHECK SUPABASE SETUP"}</div>
      <div className="admin-metrics">
        <Link href="/admin/dashboard/orders"><span>VERIFIED SALES</span><strong>PKR {databaseReady ? verifiedSales.toLocaleString("en-PK") : "—"}</strong><small>Payments confirmed by the author</small></Link>
        <Link href="/admin/dashboard/orders"><span>ORDERS</span><strong>{databaseReady ? orders.length : "—"}</strong><small>{databaseReady ? pendingOrders + " awaiting attention" : "Order data unavailable"}</small></Link>
        <Link href="/admin/dashboard/orders"><span>CUSTOMERS</span><strong>{databaseReady ? customers : "—"}</strong><small>Unique checkout email addresses</small></Link>
        <Link href="/admin/dashboard/content"><span>PUBLISHED CONTENT</span><strong>{databaseReady ? publishedTotal : "—"}</strong><small>{publishedWorks} works · {publishedBooks} books · {publishedJournal} journal</small></Link>
      </div>
      <div className="admin-section-heading" id="workspaces"><div><span className="admin-kicker">MANAGEMENT AREAS</span><h2>Studio workspaces</h2></div><span>{databaseReady ? "LIVE CONTENT MANAGEMENT" : "DATABASE SETUP REQUIRED"}</span></div>
      <div className="admin-area-grid">{areas.map(area=><Link href={area.href} className="admin-area-card" key={area.number}><div className="admin-area-number">{area.number}</div><h3>{area.title}</h3><p>{area.detail}</p><div className="admin-area-status"><i/> {area.status}</div></Link>)}</div>
      <div className="admin-notice"><strong>Security and publishing status</strong><p>Private manuscripts and paid eBooks use separate private storage buckets. Files are uploaded through signed URLs; customer downloads are issued only after the matching order has been manually marked as paid. Never mark a payment verified until funds have arrived.</p></div>
      <footer className="admin-footer">MUHAMMAD YASEEN SHAHID <span>PRIVATE AUTHOR STUDIO</span></footer>
    </section>
  </main>;
}
