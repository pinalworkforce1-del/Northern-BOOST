import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import {createClient} from "https://esm.sh/@supabase/supabase-js@2.45.4";
const db=createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,{auth:{persistSession:false,autoRefreshToken:false}});
const PORTAL="https://northern.boostpathways.org/";
const FROM="BOOST - Northern Arizona <northern@boostpathways.org>";
const origins=new Set(["https://northern.boostpathways.org","https://pinalworkforce1-del.github.io"]);
type EmailTemplate={group:string,label:string,subject:string,heading:string,body:string,cta:string,url?:string,secondary?:boolean,steps?:string[][]};
const templates:Record<string,EmailTemplate>={
  "invite_coconino": {
    "group": "Recruitment & outreach",
    "label": "Orientation — Coconino County",
    "subject": "Your BOOST journey starts here — Coconino County",
    "heading": "Discover what’s possible.",
    "body": "Ready to take the first steps toward your employment and career goals? Here is your getting-started checklist.",
    "steps": [
      [
        "1. Orientation & interest form",
        "Watch the orientation video and complete your local interest form."
      ],
      [
        "2. Arizona Job Connection (AJC)",
        "Create your AJC account if you do not already have one."
      ],
      [
        "3. Module 1 — Discover",
        "Open BOOST, sign in with your email, and explore your interests and work strengths."
      ],
      [
        "4. Coach Appointment Prep",
        "After Discover, review and save your preparation for your Career Coach appointment."
      ],
      [
        "5. Meet Rosie",
        "Watch Rosie’s introduction on the BOOST home page and discover how your AI career guide can help."
      ]
    ],
    "cta": "WATCH ORIENTATION & GET STARTED",
    "url": "https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=B5g44f9pukus8ui6NzWh9oMizKqrSvNIoO8HO9ayO39UNFFNVjFYS0dRNEU5UFRBR1JERVEyQkJNTi4u",
    "secondary": true
  },
  "invite_agn": {
    "group": "Recruitment & outreach",
    "label": "Orientation — Apache, Gila & Navajo Counties",
    "subject": "Your BOOST journey starts here — Apache, Gila & Navajo Counties",
    "heading": "Discover what’s possible.",
    "body": "Ready to take the first steps toward your employment and career goals? Here is your getting-started checklist.",
    "steps": [
      [
        "1. Orientation & interest form",
        "Watch the orientation video and complete your local interest form."
      ],
      [
        "2. Arizona Job Connection (AJC)",
        "Create your AJC account if you do not already have one."
      ],
      [
        "3. Module 1 — Discover",
        "Open BOOST, sign in with your email, and explore your interests and work strengths."
      ],
      [
        "4. Coach Appointment Prep",
        "After Discover, review and save your preparation for your Career Coach appointment."
      ],
      [
        "5. Meet Rosie",
        "Watch Rosie’s introduction on the BOOST home page and discover how your AI career guide can help."
      ]
    ],
    "cta": "WATCH ORIENTATION & GET STARTED",
    "url": "https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=B5g44f9pukus8ui6NzWh9oMizKqrSvNIoO8HO9ayO39UNE1NN1o0RUNFMUI1OENHSUlTTVJKUURMTi4u",
    "secondary": true
  },
  "welcome": {
    "group": "Onboarding & development",
    "label": "Welcome to BOOST",
    "subject": "Welcome to BOOST — continue your journey",
    "heading": "Your next chapter starts here.",
    "body": "You and your Career Coach can build a plan that fits your goals. Choose or continue the pathway that best supports your next step.",
    "steps": [
      [
        "Rapid Employment",
        "Finding Yourself in Work, 48-Hour Job Search Strategy, Build Strong Financial Habits, and AI & You."
      ],
      [
        "Career Development",
        "Reality Check, Career Mobility, Decide, Applied Career Experience when required, Build Strong Financial Habits, and AI & You."
      ],
      [
        "Meet and use Rosie",
        "Ask questions about activities, career choices and next steps. Rosie is your AI career guide; your Career Coach is your partner in making decisions."
      ],
      [
        "Keep your progress",
        "Save each activity, return to your map, and follow the available next steps."
      ]
    ],
    "cta": "CONTINUE YOUR BOOST JOURNEY"
  },
  "ready2work": {
    "group": "Onboarding & development",
    "label": "Let’s Get Ready 2 Work!",
    "subject": "Let’s Get Ready 2 Work!",
    "heading": "Your next opportunity awaits.",
    "body": "You're ready to begin your job search journey, and we're here to help! Ready 2 Work is now available to you in BOOST. Explore three interactive experiences designed to strengthen your workplace skills, build a professional resume, and prepare you to interview with confidence.",
    "steps": [
      [
        "Soft Skills Basecamp",
        "Practice communication, teamwork, problem-solving and professional workplace behaviors."
      ],
      [
        "Resume Retreat",
        "Highlight your strengths and experience and build a professional resume."
      ],
      [
        "Interview Landing",
        "Build confidence and practice interviewing with Jacqueline, your AI interview coach."
      ],
      [
        "Earn your Ready 2 Work Certificate",
        "Complete all three experiences and celebrate your employment readiness achievement."
      ]
    ],
    "cta": "BEGIN READY 2 WORK"
  },
  "appointment": {
    "group": "Engagement & follow-up",
    "label": "Coach Appointment Reminder",
    "subject": "Your Career Coach appointment",
    "heading": "Let’s talk about your future.",
    "body": "Please check your appointment details in the personal message below. Complete Discover and review Coach Appointment Prep before your meeting. Bring your questions and career ideas. Reply if you need to reschedule.",
    "cta": "PREPARE FOR YOUR APPOINTMENT"
  },
  "followup": {
    "group": "Engagement & follow-up",
    "label": "Keep Moving Forward",
    "subject": "Let’s keep moving forward with BOOST",
    "heading": "One step at a time.",
    "body": "Return to your BOOST map to see your next available activity. Save your work as you go, and reach out to your Career Coach if you need help.",
    "cta": "CONTINUE BOOST"
  },
  "reengage": {
    "group": "Engagement & follow-up",
    "label": "Let’s Reconnect",
    "subject": "Ready to reconnect with BOOST?",
    "heading": "We’re here to help.",
    "body": "We would like to reconnect and help you explore your employment and career goals. Wherever you are in your journey, your Career Coach can help you identify a next step. Reply if you would like to talk.",
    "cta": "RETURN TO BOOST"
  },
  "congratulations": {
    "group": "Achievement & recognition",
    "label": "Congratulations — BOOST Complete",
    "subject": "Congratulations on completing BOOST!",
    "heading": "Celebrate your achievement!",
    "body": "You have completed BOOST and taken meaningful steps toward your career goals. Return to your map to review your progress and certificate. Connect with your Career Coach to plan what comes next.",
    "cta": "VIEW YOUR BOOST JOURNEY"
  },
  "r2w_complete": {
    "group": "Achievement & recognition",
    "label": "Congratulations — Ready 2 Work Complete",
    "subject": "Congratulations on completing Ready 2 Work!",
    "heading": "You did it!",
    "body": "You have completed Soft Skills Basecamp, Resume Retreat, and Interview Landing. Celebrate your Ready 2 Work achievement, put your resume and interview skills into practice, and connect with your Career Coach about job search next steps.",
    "cta": "VIEW YOUR BOOST JOURNEY"
  },
  "personal": {
    "group": "General communications",
    "label": "A Message From Your Coach",
    "subject": "A message from your BOOST Career Coach",
    "heading": "A message from your Career Coach",
    "body": "",
    "cta": "OPEN BOOST"
  }
};
type TemplateKey=keyof typeof templates;
const esc=(v:string)=>v.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!));
const clean=(v:unknown,max:number)=>typeof v==="string"?v.trim().slice(0,max):"";
const emailOk=(v:string)=>v.length<=254&&/^[^\s@<>,";]+@[^\s@<>,";]+\.[^\s@<>,";]+$/.test(v)&&!/[\r\n]/.test(v);
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const digest=async(v:string)=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(v))),x=>x.toString(16).padStart(2,"0")).join("");
async function enabled(coach:string){
 if(!/^[^@\s]+@eckerd\.org$/i.test(coach))return false;
 if(Deno.env.get("NORTHERN_COMMS_PARTICIPANT_SEND_ENABLED")==="false")return false;
 const {data,error}=await db.from("boost_northern_comms_settings").select("participant_send_enabled").eq("singleton",true).maybeSingle();
 return !error&&data?.participant_send_enabled===true;
}
function render(t:EmailTemplate,name:string,note:string,coach:string,reply:string){
 const greeting=name?"Hi "+name+",":"Hello,";
 const footer="Completing BOOST does not guarantee program eligibility, enrollment, services, or funding.";
 const url=t.url||PORTAL;
 const steps=t.steps||[];
 const text=[greeting,t.heading,t.body,...steps.map(x=>x[0]+": "+x[1]),note,"Thank you,\n"+coach+"\nCareer Coach\n"+reply,t.cta+": "+url,t.secondary?"OPEN BOOST: "+PORTAL:"",footer,"If you no longer wish to receive follow-up communications, please reply to your Career Coach."].filter(Boolean).join("\n\n");
 const button=(label:string,link:string)=>'<table role="presentation" align="center" cellspacing="0" cellpadding="0"><tr><td bgcolor="#087f82" style="border-radius:6px"><a href="'+esc(link)+'" style="display:inline-block;padding:16px 24px;color:#fff;text-decoration:none;font-weight:bold">'+esc(label)+'</a></td></tr></table>';
 const stepHtml=steps.map(x=>'<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:12px"><tr><td style="padding:14px;background:#edf6f6;border-radius:8px;border-left:4px solid #087f82"><strong style="color:#123c52">'+esc(x[0])+'</strong><p style="margin:6px 0 0;line-height:1.5">'+esc(x[1])+'</p></td></tr></table>').join("");
 const html='<!doctype html><html lang="en"><body style="margin:0;background:#eef2f6;font-family:Arial,sans-serif;color:#182d45"><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center" style="padding:24px 12px"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#fff"><tr><td align="center" style="background:#101d40;color:#fff;padding:28px 22px"><p style="font-weight:bold;color:#60d9d0;letter-spacing:2px">BOOST • '+esc(t.group.toUpperCase())+'</p><h1 style="font-size:28px;color:#fff">'+esc(t.heading)+'</h1></td></tr><tr><td style="padding:24px;line-height:1.65;font-size:15px"><p>'+esc(greeting)+'</p>'+(t.body?'<p>'+esc(t.body)+'</p>':'')+stepHtml+(note?'<p style="padding:14px;background:#f1f5f9;border-radius:8px">'+esc(note).replace(/\n/g,"<br>")+'</p>':'')+button(t.cta,url)+'<p style="font-size:12px;color:#526174;overflow-wrap:anywhere">Or open: <a href="'+esc(url)+'" style="color:#087f82">'+esc(url)+'</a></p>'+(t.secondary?button("OPEN BOOST",PORTAL)+'<p style="font-size:12px;color:#526174"><a href="'+PORTAL+'" style="color:#087f82">'+PORTAL+'</a></p>':'')+'<p>Thank you,<br><strong>'+esc(coach)+'</strong><br>Career Coach<br>'+esc(reply)+'</p></td></tr><tr><td style="padding:20px;background:#e7edf3;font-size:12px;line-height:1.6;color:#526174">BOOST | Participant Communications<br>'+esc(footer)+'<br>If you no longer wish to receive follow-up communications, please reply to your Career Coach.</td></tr></table></td></tr></table></body></html>';
 return {html,text};
}
Deno.serve(async(req)=>{
 const origin=req.headers.get("origin")||"";
 const headers={"Content-Type":"application/json","Cache-Control":"no-store","Vary":"Origin","Access-Control-Allow-Origin":origins.has(origin)?origin:"https://northern.boostpathways.org","Access-Control-Allow-Headers":"content-type, authorization, apikey, x-boost-staff-token","Access-Control-Allow-Methods":"POST, OPTIONS"};
 const reply=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers});
 if(origin&&!origins.has(origin))return reply({error:"Origin not allowed"},403);
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="POST")return reply({error:"Method not allowed"},405);
 try{
  const token=req.headers.get("x-boost-staff-token")||"";
  if(!token||token.length>512)return reply({error:"Staff session required"},401);
  const {data:session,error:se}=await db.from("boost_staff_sessions").select("email_normalized,expires_at,revoked_at").eq("token_hash",await digest(token)).maybeSingle();
  if(se||!session||session.revoked_at||!Number.isFinite(Date.parse(session.expires_at))||Date.parse(session.expires_at)<=Date.now())return reply({error:"Staff session expired"},401);
  const {data:staff,error:ae}=await db.from("boost_staff_access").select("email,display_name,active,can_northern").eq("email",session.email_normalized).maybeSingle();
  if(ae||!staff?.active||!staff.can_northern||!emailOk(staff.email))return reply({error:"Northern Coach View access required"},403);
  const coach=staff.email.toLowerCase(),coachName=clean(staff.display_name,120)||"Your Career Coach";
  const {data:testRoute,error:routeError}=await db.from("boost_northern_comms_test_routes").select("test_email").eq("coach_email",coach).maybeSingle();
  if(routeError){console.error("comms test route lookup",routeError.code);return reply({error:"Test routing unavailable",code:"TEST_ROUTE_LOOKUP"},503);}
  const testDest=testRoute?.test_email&&emailOk(testRoute.test_email)?testRoute.test_email.toLowerCase():coach;
  const raw=await req.text();if(raw.length>16000)return reply({error:"Request too large"},413);
  const b=JSON.parse(raw);
  if(b.action==="config")return reply({templates:Object.entries(templates).map(([key,t])=>({key,label:t.label,subject:t.subject,group:t.group})),participant_send_enabled:await enabled(coach),coach_email:coach,test_email:testDest,from:FROM});
  if(b.action==="history"){
   const {data,error}=await db.from("boost_northern_comms_log").select("id,recipient_email,intended_recipient_email,subject,template_key,mode,status,created_at,provider_id").eq("coach_email",coach).order("created_at",{ascending:false}).limit(50);
   if(error)return reply({error:"History unavailable"},503);
   return reply({history:data});
  }
  if(b.action!=="preview"&&b.action!=="send")return reply({error:"Unsupported action"},400);
  const key=clean(b.template,50) as TemplateKey;
  if(!Object.prototype.hasOwnProperty.call(templates,key))return reply({error:"Select an approved template"},400);
  const t=templates[key],journey=clean(b.journey_id,36);
  let name=clean(b.name,120),to=clean(b.email,254).toLowerCase();
  if(journey){
   if(!uuid.test(journey))return reply({error:"Invalid participant"},400);
   const {data:j,error}=await db.from("boost_journeys").select("participant_name,participant_email").eq("id",journey).eq("region","Northern Arizona").maybeSingle();
   if(error||!j)return reply({error:"Northern participant not found"},404);
   name=clean(j.participant_name,120);to=clean(j.participant_email,254).toLowerCase();
  }
  if(!emailOk(to))return reply({error:"Enter a valid participant email"},400);
  const subject=clean(b.subject,150)||t.subject,note=clean(b.note,2000);
  if(/[\r\n]/.test(subject))return reply({error:"Invalid subject"},400);
  if(key==="personal"&&!note)return reply({error:"Enter your personal message."},400);
  const mode=b.mode==="participant"?"participant":"test";
  if(mode==="participant"&&!(await enabled(coach)))return reply({error:"Participant sending is not enabled for this pilot"},403);
  if(key==="ready2work"&&mode==="participant"){
   if(!journey)return reply({error:"Select an existing Northern participant before sending a Ready 2 Work invitation."},400);
   const {data:access,error:accessError}=await db.from("boost_northern_ready2work_access").select("enabled").eq("journey_id",journey).maybeSingle();
   if(accessError)return reply({error:"Ready 2 Work access could not be verified."},503);
   if(access?.enabled!==true)return reply({error:"Enable Ready 2 Work for this participant before sending the invitation."},403);
  }
  const dest=mode==="test"?testDest:to;
  if(mode==="test"&&testDest!==coach&&(journey||to!==testDest))return reply({error:"External test destination is restricted to a manual test using your authorized test email."},403);
  const finalSubject=mode==="test"?"[TEST] "+subject:subject;
  const {html,text}=render(t,name,note,coachName,coach);
  const previewId=await digest(JSON.stringify([coach,journey,to,dest,key,finalSubject,html,mode]));
  if(b.action==="preview")return reply({html,subject:finalSubject,to:dest,intended_recipient:to,reply_to:coach,preview_id:previewId,mode});
  if(b.confirmed!==true||b.preview_id!==previewId||!uuid.test(clean(b.request_id,36)))return reply({error:"Preview and confirm the current email before sending"},400);
  const apiKey=Deno.env.get("RESEND_NORTHERN_COMMS_API_KEY");
  if(!apiKey){console.error("comms configuration: missing Resend key");return reply({error:"Email sending is not configured (MAIL_KEY_MISSING)."},503);}
  const id=b.request_id;
  const {data:reservation,error:reserveError}=await db.rpc("reserve_northern_comms",{p_id:id,p_coach:coach,p_to:dest,p_intended:to,p_journey:journey||null,p_template:key,p_subject:finalSubject,p_mode:mode});
  if(reserveError){const code=String(reserveError.code||"UNKNOWN").replace(/[^A-Za-z0-9_-]/g,"").slice(0,32);console.error("comms reservation failed",code);return reply({error:"Send reservation unavailable ("+code+"). No email submitted.",code},503);}
  if(reservation!=="reserved")return reply({error:reservation==="duplicate"?"This request was already submitted. Check history.":"Pilot sending limit reached. Try another day."},409);
  let status="unknown",providerId:null|string=null;
  try{
   const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+apiKey,"Content-Type":"application/json","Idempotency-Key":"northern-comms/"+id},body:JSON.stringify({from:FROM,to:[dest],reply_to:coach,subject:finalSubject,html,text,tags:[{name:"type",value:"northern_coach_comms"},{name:"mode",value:mode}]}),signal:AbortSignal.timeout(12000)});
   const result=await response.json().catch(()=>({}));
   if(response.ok&&typeof result.id==="string"){status="accepted";providerId=result.id;}
   else if(response.status>=400&&response.status<500&&response.status!==429){status="failed";console.error("comms provider rejected",response.status,String(result.name||"").replace(/[^A-Za-z0-9_-]/g,"").slice(0,64));}
  }catch(_){/* An ambiguous provider outcome is never automatically retried. */}
  const {error:updateError}=await db.from("boost_northern_comms_log").update({status,provider_id:providerId,updated_at:new Date().toISOString()}).eq("id",id).eq("coach_email",coach);
  if(updateError)return reply({status:"unknown",error:"Send outcome could not be recorded. Do not retry until checked."},502);
  return reply({status,id,provider_id:providerId,...(status==="failed"?{error:"Email provider rejected the request. Check provider configuration."}:status==="unknown"?{error:"Email submission outcome unknown. Check history before retrying."}:{})},status==="accepted"?200:502);
 }catch(_){return reply({error:"Communication request could not be processed"},400);}
});
