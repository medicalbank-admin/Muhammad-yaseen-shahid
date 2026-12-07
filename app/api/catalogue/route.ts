import { NextResponse } from "next/server";
import { contentRequest } from "@/lib/content-store";
type Book = {id:string;title:string;slug:string;description:string|null;cover_url:string|null;format:string;price:number;currency:string;inventory:number;};
export async function GET() {
  try { const books=await contentRequest<Book[]>("books?select=id,title,slug,description,cover_url,format,price,currency,inventory&published=eq.true&order=featured.desc,title.asc"); return NextResponse.json({books},{headers:{"Cache-Control":"public, s-maxage=60, stale-while-revalidate=300"}}); }
  catch { return NextResponse.json({books:[],catalogueUnavailable:true},{status:503}); }
}
