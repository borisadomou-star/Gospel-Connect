const $ = id => document.getElementById(id);
const canvas = $("poster"), ctx = canvas.getContext("2d");
let uploaded = [];

$("photos").addEventListener("change", e => {
  uploaded = [...e.target.files].slice(0,5);
  $("photoNames").textContent = uploaded.length ? uploaded.map(f=>f.name).join(" • ") : "Aucune photo sélectionnée.";
  render();
});
$("posterForm").addEventListener("input", render);
$("posterForm").addEventListener("change", render);
$("posterForm").addEventListener("submit", e => {e.preventDefault();render();});
$("regenerate").addEventListener("click", render);
$("download").addEventListener("click", () => {
  render();
  const a=document.createElement("a");
  a.download="affiche-eglise.png";
  a.href=canvas.toDataURL("image/png");
  a.click();
});

function text(id, fallback="") { return $(id).value.trim() || fallback; }
function selectedStyle(){return document.querySelector('input[name="style"]:checked').value;}
function wrapText(value,maxWidth,font){
  ctx.font=font; const words=value.split(/\s+/); let lines=[],line="";
  for(const word of words){const test=line?line+" "+word:word;if(ctx.measureText(test).width>maxWidth&&line){lines.push(line);line=word;}else line=test;}
  if(line)lines.push(line);return lines;
}
function drawLines(lines,x,y,lineHeight,font,color,align="center"){
  ctx.font=font;ctx.fillStyle=color;ctx.textAlign=align;
  lines.forEach((line,i)=>ctx.fillText(line,x,y+i*lineHeight));
}
function roundedRect(x,y,w,h,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
function formatDate(v){if(!v)return "DATE À CONFIRMER";const d=new Date(v+"T00:00:00");return d.toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long",year:"numeric"}).toUpperCase();}
function render(){
  const style=selectedStyle();
  const themes={
    royal:{bg:"#17152f",accent:"#d4b36b",light:"#fff8e8",panel:"#29234d",overlay:"rgba(12,9,28,.58)"},
    light:{bg:"#f5f0e6",accent:"#9b7841",light:"#29243a",panel:"#e9dfcd",overlay:"rgba(28,22,32,.28)"},
    night:{bg:"#071d35",accent:"#d38a5b",light:"#fff8ef",panel:"#123c5b",overlay:"rgba(3,17,32,.58)"}
  };
  const t=themes[style];ctx.clearRect(0,0,1080,1350);
  ctx.fillStyle=t.bg;ctx.fillRect(0,0,1080,1350);
  // Background image, if provided
  const finish=()=>{
    // decorative frame and accents
    ctx.strokeStyle=t.accent;ctx.lineWidth=5;ctx.strokeRect(38,38,1004,1274);
    ctx.strokeStyle=t.accent;ctx.lineWidth=2;ctx.strokeRect(53,53,974,1244);
    ctx.fillStyle=t.accent;ctx.fillRect(450,125,180,5);
    ctx.textAlign="center";ctx.fillStyle=t.accent;ctx.font="700 25px Arial";
    ctx.fillText(text("church","NOM DE VOTRE ÉGLISE").toUpperCase(),540,190,850);
    ctx.fillStyle=t.light;ctx.font="700 27px Arial";
    ctx.fillText(text("category","CULTE").toUpperCase(),540,250,900);
    ctx.fillStyle=t.accent;ctx.fillRect(430,275,220,3);
    const theme=text("theme","VOTRE THÈME ICI").toUpperCase();
    const lines=wrapText(theme,850,"bold 76px Georgia").slice(0,3);
    const startY=390;
    drawLines(lines,540,startY,92,"bold 76px Georgia",t.light);
    let y=startY+lines.length*92+24;
    if(text("preacher")){
      ctx.fillStyle=t.accent;ctx.font="italic 34px Georgia";ctx.textAlign="center";
      ctx.fillText("AVEC",540,y);y+=48;
      ctx.fillStyle=t.light;ctx.font="bold 42px Arial";ctx.fillText(text("preacher").toUpperCase(),540,y,850);y+=62;
    }
    // Event details block
    const boxY=Math.max(y+35,850);
    roundedRect(115,boxY,850,205,18,t.panel);
    ctx.fillStyle=t.accent;ctx.font="bold 29px Arial";ctx.textAlign="center";
    ctx.fillText(formatDate(text("date")),540,boxY+65,790);
    ctx.fillStyle=t.light;ctx.font="bold 34px Arial";
    ctx.fillText(text("time","HEURE À CONFIRMER"),540,boxY+117);
    ctx.font="26px Arial";ctx.fillText(text("place","LIEU À PRÉCISER"),540,boxY+166,790);
    if(text("extra")){
      ctx.fillStyle=t.light;ctx.font="24px Arial";ctx.fillText(text("extra"),540,boxY+255,850);
    }
    ctx.fillStyle=t.accent;ctx.font="bold 22px Arial";ctx.fillText("VOUS ÊTES LES BIENVENUS",540,1240);
    ctx.fillStyle=t.light;ctx.font="18px Arial";ctx.fillText("PARTAGEZ CETTE INVITATION",540,1275);
  };
  if(uploaded.length){
    const img=new Image();const url=URL.createObjectURL(uploaded[0]);
    img.onload=()=>{ctx.save();ctx.globalAlpha=.42;const scale=Math.max(1080/img.width,1350/img.height);const w=img.width*scale,h=img.height*scale;ctx.drawImage(img,(1080-w)/2,(1350-h)/2,w,h);ctx.restore();URL.revokeObjectURL(url);ctx.fillStyle=t.overlay;ctx.fillRect(0,0,1080,1350);finish();};
    img.onerror=()=>{URL.revokeObjectURL(url);finish();};img.src=url;
  }else finish();
}
render();