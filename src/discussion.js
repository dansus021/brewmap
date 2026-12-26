import {en} from "./language.js";

const repo = "dansus021/brewmap";
const base = "https://github.com/"+repo+"/issues";
const api = "https://api.github.com/repos/"+repo+"/issues";
const drafts = new Map();
const topic = p => "[BrewMap] "+p.id;

export function discussion(p){
  const query=encodeURIComponent('is:issue in:title "'+topic(p)+'"');
  return `<section class="discussion">
    <h2>${en?"Comments":"Komentar"}</h2>
    <p>${en?"Public discussion on GitHub. Sign in there to review and publish your comment.":"Diskusi publik di GitHub. Masuk ke GitHub untuk meninjau dan menerbitkan komentar."}</p>
    <div class="thread" aria-live="polite"></div>
    <form action="${base}/new" method="get" target="_blank" rel="noopener noreferrer">
      <input type="hidden" name="title" value="${topic(p)}">
      <label for="comment">${en?"Share your experience":"Ceritakan pengalamanmu"}</label>
      <textarea id="comment" name="body" rows="3" maxlength="500" required placeholder="${en?"What did you order? How was the setting?":"Pesan apa waktu mampir? Suasananya gimana?"}"></textarea>
      <button class="btn">${en?"Continue on GitHub":"Lanjut ke GitHub"} ↗</button>
    </form>
    <a class="thread-link" href="${base}?q=${query}" target="_blank" rel="noopener noreferrer">${en?"View discussion":"Lihat diskusi"} ↗</a>
  </section>`;
}

async function read(url){
  const response=await fetch(url,{credentials:"omit",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(7000)});
  if(!response.ok)throw Error("GitHub "+response.status);
  return response.json();
}

function post(item){
  const article=document.createElement("article");
  const author=document.createElement("strong");
  const body=document.createElement("p");
  author.textContent="@"+(item.user?.login||"GitHub")+" · "+new Date(item.created_at).toLocaleDateString(en?"en-GB":"id-ID");
  body.textContent=(item.body||"").slice(0,1200);
  article.append(author,body);
  return article;
}

export async function bindDiscussion(p){
  const section=document.querySelector(".discussion");
  const thread=section.querySelector(".thread");
  const input=section.querySelector("textarea");
  input.value=drafts.get(p.id)||"";
  input.oninput=()=>{
    drafts.set(p.id,input.value);
    input.setCustomValidity(input.value.trim()?"":(en?"Enter a comment":"Isi komentar dulu"));
  };
  try{
    const issues=await read(api+"?state=open&per_page=100");
    const issue=issues.find(x=>!x.pull_request && x.title===topic(p));
    if(!section.isConnected)return;
    if(!issue){
      thread.textContent=en?"Start a discussion about this café.":"Mulai diskusi tentang kedai ini.";
      return;
    }
    section.querySelector(".thread-link").href=base+"/"+issue.number;
    section.querySelector(".thread-link").textContent=en?"Read and reply on GitHub ↗":"Baca dan balas di GitHub ↗";
    if(!input.value)section.querySelector("form").remove();
    thread.append(post(issue));
    if(issue.comments){
      const replies=await read(api+"/"+issue.number+"/comments?per_page=10");
      thread.append(...replies.map(post));
    }
  }catch{
    const note=document.createElement("p");
    note.textContent=en?"Comments unavailable here. Check the discussion on GitHub.":"Komentar belum bisa dimuat. Cek diskusi di GitHub.";
    thread.append(note);
  }
}
