import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

Deno.serve(async (req) => {
  try {
    const auth = req.headers.get("Authorization");
    if (!auth) return new Response(JSON.stringify({error:"Authentication required"}), {status:401,headers:{"Content-Type":"application/json"}});
    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {global:{headers:{Authorization:auth}}});
    const {data:{user},error:ue} = await supabase.auth.getUser();
    if (ue || !user) return new Response(JSON.stringify({error:"Authentication required"}), {status:401,headers:{"Content-Type":"application/json"}});
    const {resource_id} = await req.json();
    if (!resource_id) return new Response(JSON.stringify({error:"resource_id is required"}), {status:400,headers:{"Content-Type":"application/json"}});
    const {data:r,error:re}=await supabase.from("resources").select("id,storage_path,status").eq("id",resource_id).single();
    if(re || !r || r.status!=="approved") return new Response(JSON.stringify({error:"Resource is unavailable"}), {status:404,headers:{"Content-Type":"application/json"}});
    const {data:url,error:se}=await supabase.storage.from("resources").createSignedUrl(r.storage_path,60);
    if(se || !url?.signedUrl) return new Response(JSON.stringify({error:"Could not create download URL"}), {status:500,headers:{"Content-Type":"application/json"}});
    const {error:de}=await supabase.from("downloads").insert({resource_id:r.id,user_id:user.id});
    if(de) return new Response(JSON.stringify({error:de.message}), {status:500,headers:{"Content-Type":"application/json"}});
    return new Response(JSON.stringify({url:url.signedUrl}),{headers:{"Content-Type":"application/json"}});
  } catch(e) { return new Response(JSON.stringify({error:String(e)}),{status:500,headers:{"Content-Type":"application/json"}}); }
});
