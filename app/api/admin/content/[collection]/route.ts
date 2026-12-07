import { NextResponse } from "next/server";
import { isAdminSessionValid } from "@/lib/admin-auth";
import { collections, contentRequest, isCollection } from "@/lib/content-store";
type Context = { params: Promise<{ collection: string }> };
const fields = ["id","title","slug","category","language","excerpt","body","content","published","sort_order","description","cover_url","image_url","manuscript_path","digital_file_path","format","price","currency","inventory","featured","created_at","updated_at"];
function safePayload(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const source = value as Record<string, unknown>;
  return Object.fromEntries(Object.entries(source).filter(([key]) => fields.includes(key)));
}
export async function GET(_request: Request, context: Context) {
  if (!(await isAdminSessionValid())) return NextResponse.json({error:"Unauthorised"},{status:401});
  const {collection} = await context.params;
  if (!isCollection(collection)) return NextResponse.json({error:"Unknown content area"},{status:404});
  try { const rows = await contentRequest<unknown[]>(`${collections[collection]}?select=*&order=updated_at.desc`); return NextResponse.json({rows}); }
  catch(e) { return NextResponse.json({error:e instanceof Error?e.message:"Unable to load content"},{status:503}); }
}
export async function POST(request: Request, context: Context) {
  if (!(await isAdminSessionValid())) return NextResponse.json({error:"Unauthorised"},{status:401});
  const {collection} = await context.params;
  if (!isCollection(collection)) return NextResponse.json({error:"Unknown content area"},{status:404});
  try { const payload=safePayload(await request.json()); if(!payload || !("title" in payload)) return NextResponse.json({error:"A title is required."},{status:400}); const rows=await contentRequest<unknown[]>(collections[collection],{method:"POST",body:JSON.stringify(payload)}); return NextResponse.json({row:rows?.[0]},{status:201}); }
  catch(e) { return NextResponse.json({error:e instanceof Error?e.message:"Unable to save content"},{status:400}); }
}
export async function PATCH(request: Request, context: Context) {
  if (!(await isAdminSessionValid())) return NextResponse.json({error:"Unauthorised"},{status:401});
  const {collection} = await context.params;
  if (!isCollection(collection)) return NextResponse.json({error:"Unknown content area"},{status:404});
  try { const body=await request.json() as {id?:string; values?:unknown}; if(!body.id) return NextResponse.json({error:"Content ID is required."},{status:400}); const payload=safePayload(body.values); if(!payload) return NextResponse.json({error:"Invalid content."},{status:400}); const rows=await contentRequest<unknown[]>(`${collections[collection]}?id=eq.${encodeURIComponent(body.id)}`,{method:"PATCH",body:JSON.stringify({...payload,updated_at:new Date().toISOString()})}); return NextResponse.json({row:rows?.[0]}); }
  catch(e) { return NextResponse.json({error:e instanceof Error?e.message:"Unable to update content"},{status:400}); }
}
export async function DELETE(request: Request, context: Context) {
  if (!(await isAdminSessionValid())) return NextResponse.json({error:"Unauthorised"},{status:401});
  const {collection} = await context.params;
  if (!isCollection(collection)) return NextResponse.json({error:"Unknown content area"},{status:404});
  try { const {id}=await request.json() as {id?:string}; if(!id) return NextResponse.json({error:"Content ID is required."},{status:400}); await contentRequest<unknown>(`${collections[collection]}?id=eq.${encodeURIComponent(id)}`,{method:"DELETE"}); return NextResponse.json({ok:true}); }
  catch(e) { return NextResponse.json({error:e instanceof Error?e.message:"Unable to delete content"},{status:400}); }
}
