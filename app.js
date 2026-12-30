/* SPDX-License-Identifier: MIT */
"use strict";
const Core=window.ResaleCore, $=id=>document.getElementById(id);
const key="resale-ledger-v1", form=$("form"), dialog=$("editor");
const money=n=>new Intl.NumberFormat("ja-JP",{style:"currency",currency:"JPY"}).format(n);
const number=n=>new Intl.NumberFormat("ja-JP").format(n);
const rate=n=>n===null?"—":n.toFixed(1)+"%";
let items=[], editing=null, storageOK=true;
const notify=message=>{$("message").textContent=message;};
function uid(){return globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+"-"+Math.random().toString(36).slice(2);}
function save(next){
  try{next=Core.validateList(next);Core.totals(next);if(!storageOK)throw Error("既存の保存データを確認できません。");localStorage.setItem(key,JSON.stringify(next));}
  catch(e){notify("保存できませんでした。 "+e.message);return false;}
  items=next;render();return true;
}
try{const raw=localStorage.getItem(key);if(raw){items=Core.validateList(JSON.parse(raw));Core.totals(items);}}
catch(e){items=[];storageOK=false;notify("保存データを読み込めませんでした。既存データ保護のため書き込みを停止しました。");}
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
function render(){
  const totals=Core.totals(items);
  for(const k of ["inventory","revenue","realized","potential"]) {$(k).textContent=money(totals[k]);$(k).classList.toggle("negative",totals[k]<0);}
  $("remaining").textContent=number(totals.remaining);
  const q=$("search").value.trim().toLowerCase(), f=$("filter").value;
  let filtered=items.filter(x=>(!q||[x.name,x.sku,x.category].some(v=>v.toLowerCase().includes(q)))&&(f==="all"||(f==="stock"?x.sold<x.quantity:x.sold===x.quantity)));
  switch($("sort").value){case "profit":filtered.sort((a,b)=>Core.calculate(b).profit-Core.calculate(a).profit);break;case "remaining":filtered.sort((a,b)=>(b.quantity-b.sold)-(a.quantity-a.sold));break;case "name":filtered.sort((a,b)=>a.name.localeCompare(b.name,"ja"));break;}
  $("count").textContent=number(filtered.length)+" / "+number(items.length)+" 件";
  $("rows").replaceChildren();
  for(const item of filtered){
    const c=Core.calculate(item), tr=el("tr"), first=el("td");
    first.append(el("strong",item.name),el("small",item.sku||"管理番号なし"));tr.append(first);
    const cat=el("td");cat.append(el("span",item.category||"未分類","tag"));tr.append(cat);
    const stock=el("td",number(c.remaining)+" / "+number(item.quantity));if(c.remaining===0)stock.append(el("small","完売"));tr.append(stock);
    tr.append(el("td",money(c.unitCost)),el("td",money(item.price)),el("td",money(c.profit),c.profit<0?"negative":"positive"),el("td",rate(c.margin),c.profit<0?"negative":""));
    const td=el("td"), actions=el("div",undefined,"row-actions");
    const sold=el("button","＋販売");sold.disabled=c.remaining===0||!storageOK;sold.setAttribute("aria-label",item.name+"を1点販売");sold.onclick=()=>{if(save(items.map(x=>x.id===item.id?{...x,sold:x.sold+1}:x)))notify(item.name+" を1点販売済みにしました。");};
    const edit=el("button","編集");edit.disabled=!storageOK;edit.onclick=()=>openEditor(item);edit.setAttribute("aria-label",item.name+"を編集");
    const del=el("button","削除");del.disabled=!storageOK;del.onclick=()=>{if(confirm(item.name+" を削除しますか？"))if(save(items.filter(x=>x.id!==item.id)))notify("商品を削除しました。");};del.setAttribute("aria-label",item.name+"を削除");
    actions.append(sold,edit,del);td.append(actions);tr.append(td);$("rows").append(tr);
  }
  $("empty").hidden=filtered.length>0;
  $("empty").querySelector("h3").textContent=items.length?"条件に一致する商品がありません":"商品がまだありません";
  $("empty").querySelector("p").textContent=items.length?"検索やフィルターを変更してください。":"最初の商品を追加して、数字を管理しましょう。";
  $("empty-add").hidden=items.length>0;
  for(const id of ["add","empty-add","sample","import"])$(id).disabled=!storageOK;
}
function getForm(){
  const data={id:editing||uid()};
  for(const k of ["name","sku","category","notes"])data[k]=form.elements.namedItem(k).value;
  for(const k of ["quantity","sold","cost","acquisition","price","feeRate","shipping","other"]){const v=form.elements.namedItem(k).value;data[k]=v===""?NaN:Number(v);}
  return Core.validate(data);
}
function preview(){
  try{const c=Core.calculate(getForm());$("preview-profit").textContent=money(c.profit);$("preview-margin").textContent=rate(c.margin);$("preview-stock").textContent=money(c.inventory);$("preview-profit").classList.toggle("negative",c.profit<0);}
  catch{for(const k of ["preview-profit","preview-margin","preview-stock"])$(k).textContent="—";}
}
function openEditor(item){
  editing=item?.id||null;
  const defaults={name:"",sku:"",category:"",notes:"",quantity:1,sold:0,cost:0,acquisition:0,price:0,feeRate:0,shipping:0,other:0};
  for(const [k,v] of Object.entries(item||defaults)){const input=form.elements.namedItem(k);if(input)input.value=v;}
  $("form-title").textContent=editing?"商品を編集":"商品を追加";$("form-error").textContent="";preview();dialog.showModal();form.elements.namedItem("name").focus();
}
$("add").onclick=$("empty-add").onclick=()=>openEditor(null);
$("close").onclick=$("cancel").onclick=()=>dialog.close();
form.addEventListener("input",preview);
form.addEventListener("submit",e=>{e.preventDefault();try{const x=getForm();const next=editing?items.map(i=>i.id===editing?x:i):[x,...items];if(save(next)){dialog.close();notify("商品を保存しました。");}else $("form-error").textContent="保存に失敗しました。画面下のメッセージを確認してください。";}catch(e){$("form-error").textContent="入力内容を確認してください。販売済み数量は仕入れ数量以下にしてください。 ("+e.message+")";}});
$("search").addEventListener("input",render);$("filter").onchange=$("sort").onchange=render;
$("export").onclick=()=>{
  if(items.some(x=>["name","sku","category","notes","id"].some(k=>/^[=+\-@\t\r\n]/.test(x[k])))&&!confirm("表計算ソフトが一部の文字列を数式として扱う可能性があります。不明なデータは表計算ソフトで開かず、テキストとして扱ってください。出力しますか？"))return;
  const blob=new Blob(["\uFEFF",Core.exportCSV(items)],{type:"text/csv;charset=utf-8"});
  const url=URL.createObjectURL(blob),a=el("a");a.href=url;a.download="resale-ledger-"+new Date().toISOString().slice(0,10)+".csv";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);notify("CSVを出力しました。");
};
$("import").onclick=()=>$("file").click();
$("file").onchange=async()=>{const file=$("file").files[0];$("file").value="";if(!file)return;try{if(file.size>20*1024*1024)throw Error("ファイルは20MB以下にしてください。");const next=Core.parseCSV(await file.text());Core.totals(next);if(!confirm("現在の "+items.length+" 件を、CSVの "+next.length+" 件で置き換えますか？ 必要なら先にCSVを出力してください。"))return;if(save(next))notify("CSVから "+next.length+" 件を読み込みました。");}catch(e){notify("CSVを読み込めませんでした。 "+e.message);}};
$("sample").onclick=()=>{if(!confirm("架空の商品3件を追加しますか？ サンプルの名前には［例］が付きます。"))return;const shared={quantity:1,sold:0,category:"アクセサリー",acquisition:500,feeRate:10,shipping:450,other:0,notes:"テスト用の架空商品です。"};const examples=[{...shared,id:uid(),name:"［例］シルバーブレスレット",sku:"DEMO-01",cost:18000,price:35000},{...shared,id:uid(),name:"［例］ヴィンテージリング",sku:"DEMO-02",cost:12000,price:24000,quantity:3,sold:1},{...shared,id:uid(),name:"［例］ゴールドカラー ネックレス",sku:"DEMO-03",cost:23000,price:42000,sold:1}];if(save([...examples,...items]))notify("サンプル3件を追加しました。不要な場合は削除してください。");};
render();
