const fields = ["name","role","bio","about","skills","education","email","instagram","youtube","linkedin","project1","project1desc","project2","project2desc"];
const $ = id => document.getElementById(id);
let photoData = "";
const defaults = {
 name:"Your Name", role:"Your title goes here", bio:"A short introduction about you will appear here. Tell the world what you do and what makes you unique.",
 about:"Use this space to tell your story, share what motivates you, and explain what you are passionate about.",
 skills:"Creativity, Communication, Problem solving", education:"Add your education",
 email:"hello@example.com", instagram:"", youtube:"", linkedin:"",
 project1:"Your first project", project1desc:"Your project description will show here.",
 project2:"Your second project", project2desc:"Add a short description of your work."
};
function safe(value){return String(value||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function value(id){return $(id).value.trim();}
function render(){
 const name=value("name")||defaults.name;
 $("previewName").innerHTML=safe(name).replace(/\.$/,"")+"<span>.</span>";
 $("previewRole").textContent=value("role")||defaults.role;
 $("previewBio").textContent=value("bio")||defaults.bio;
 $("previewAbout").textContent=value("about")||defaults.about;
 $("previewEducation").textContent="EDUCATION · "+(value("education")||defaults.education);
 $("footerName").textContent=name;
 const skills=(value("skills")||defaults.skills).split(",").map(s=>s.trim()).filter(Boolean);
 $("previewSkills").innerHTML=skills.map(s=>`<span>${safe(s)}</span>`).join("");
 const projects=[1,2].map(n=>({title:value("project"+n),desc:value("project"+n+"desc")})).filter(p=>p.title||p.desc);
 $("previewProjects").innerHTML=projects.map((p,i)=>`<div class="project-card"><span>0${i+1}</span><h4>${safe(p.title||"Project")}</h4><p>${safe(p.desc)}</p></div>`).join("")||"<p>Add your projects in the editor.</p>";
 const email=value("email")||defaults.email;
 $("previewEmail").textContent=email+" ↗"; $("previewEmail").href="mailto:"+email;
 const links=[["Instagram","instagram"],["YouTube","youtube"],["LinkedIn","linkedin"]].filter(x=>value(x[1]));
 $("previewSocials").innerHTML=links.map(([label,id])=>`<a href="${safe(value(id))}" target="_blank" rel="noopener">${label} ↗</a>`).join("");
 if(photoData) $("previewPhoto").src=photoData;
 $("saveStatus").textContent="Saving…";
 try{localStorage.setItem("portfolia-data",JSON.stringify(Object.fromEntries(fields.map(id=>[id,value(id)]))));localStorage.setItem("portfolia-photo",photoData);}catch(e){$("saveStatus").textContent="Preview only (storage full)";return;}
 $("saveStatus").textContent="Saved on this device";
}
function load(){
 try{
  const data=JSON.parse(localStorage.getItem("portfolia-data")||"{}");
  fields.forEach(id=>$(id).value=data[id]??defaults[id]??"");
  photoData=localStorage.getItem("portfolia-photo")||"";
 }catch(e){fields.forEach(id=>$(id).value=defaults[id]||"");}
 render();
}
fields.forEach(id=>$(id).addEventListener("input",render));
$("photo").addEventListener("change",e=>{
 const file=e.target.files[0]; if(!file)return;
 if(file.size>3*1024*1024){alert("Please choose an image smaller than 3 MB.");e.target.value="";return;}
 const reader=new FileReader();reader.onload=()=>{photoData=reader.result;render();};reader.readAsDataURL(file);
});
$("resetBtn").addEventListener("click",()=>{
 if(!confirm("Clear your saved portfolio details on this device?"))return;
 localStorage.removeItem("portfolia-data");localStorage.removeItem("portfolia-photo");photoData="";
 fields.forEach(id=>$(id).value=defaults[id]||"");$("photo").value="";render();
});
$("downloadBtn").addEventListener("click",()=>{
 const clone=$("portfolio").cloneNode(true);
 clone.querySelectorAll("img").forEach(img=>{if(photoData)img.src=photoData;});
 const css=[...document.styleSheets].map(s=>{try{return [...s.cssRules].map(r=>r.cssText).join("\n")}catch(e){return ""}}).join("\n");
 const html=`<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${safe(value("name")||"My Portfolio")}</title><style>${css}</style></head><body style="background:#0b0d0f;padding:24px"><main class="portfolio">${clone.innerHTML}</main></body></html>`;
 const blob=new Blob([html],{type:"text/html"}),url=URL.createObjectURL(blob),a=document.createElement("a");
 a.href=url;a.download="my-portfolio.html";a.click();URL.revokeObjectURL(url);
});
$("year").textContent=new Date().getFullYear();
load();