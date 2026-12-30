/* SPDX-License-Identifier: MIT */
(function (root) {
  "use strict";
  const headers = ["id","name","sku","category","quantity","sold","cost","acquisition","price","feeRate","shipping","other","notes"];
  const numeric = ["quantity","sold","cost","acquisition","price","feeRate","shipping","other"];
  const textFields = {id:100,name:120,sku:80,category:80,notes:1000};
  function validate(item) {
    if (!item || typeof item !== "object" || Array.isArray(item)) throw Error("Invalid item");
    const out = {};
    for (const [key,max] of Object.entries(textFields)) {
      if(typeof item[key] !== "string" || item[key].length>max) throw Error("Invalid "+key);
      out[key]=item[key].trim();
    }
    if (!out.id || !out.name) throw Error("ID and name are required");
    for (const key of numeric) {
      const v=item[key];
      if(typeof v!=="number" || !Number.isFinite(v) || v<0 || v>(key==="feeRate"?100:key==="quantity"||key==="sold"?100000:1000000000) || (key==="feeRate"?Math.abs(v*100-Math.round(v*100))>1e-8:!Number.isInteger(v))) throw Error("Invalid "+key);
      out[key]=v;
    }
    if(out.quantity<1 || out.sold>out.quantity) throw Error("Sold must be between zero and quantity");
    return out;
  }
  function validateList(list) {
    if(!Array.isArray(list) || list.length>5000) throw Error("Invalid item list (maximum 5,000)");
    const ids=new Set();
    return list.map(item=>{const v=validate(item);if(ids.has(v.id))throw Error("Duplicate ID");ids.add(v.id);return v;});
  }
  function calculate(item) {
    const x=validate(item), unitCost=x.cost+x.acquisition;
    // Integer basis points prevent floating-point rounding errors.
    const fee=Math.round(x.price*Math.round(x.feeRate*100)/10000);
    const profit=x.price-unitCost-fee-x.shipping-x.other;
    return {unitCost,fee,profit,margin:x.price?profit/x.price*100:null,remaining:x.quantity-x.sold,inventory:(x.quantity-x.sold)*unitCost,revenue:x.sold*x.price,realized:x.sold*profit,potential:(x.quantity-x.sold)*profit};
  }
  function totals(list) {
    const result={items:list.length,remaining:0,inventory:0,revenue:0,realized:0,potential:0};
    for(const item of list) {const c=calculate(item);for(const key of Object.keys(result).slice(1)){result[key]+=c[key];if(!Number.isSafeInteger(result[key]))throw Error("Total exceeds safe numeric range");}}
    return result;
  }
  function csvCell(value){return '"'+String(value).replace(/"/g,'""')+'"';}
  function exportCSV(list) {
    return headers.join(",")+"\r\n"+validateList(list).map(x=>headers.map(k=>csvCell(x[k])).join(",")).join("\r\n");
  }
  function parseCSV(input) {
    if(typeof input!=="string" || input.length>20*1024*1024)throw Error("CSV is too large");
    const s=input.replace(/^\uFEFF/,"");
    let rows=[],row=[],cell="",quoted=false,closed=false;
    function endCell(){row.push(cell);cell="";closed=false;}
    function endRow(){endCell();rows.push(row);row=[];}
    for(let i=0;i<s.length;i++){
      const c=s[i];
      if(quoted){if(c==='"'){if(s[i+1]==='"'){cell+='"';i++;}else{quoted=false;closed=true;}}else cell+=c;continue;}
      if(c===','){endCell();continue;}
      if(c==='\r'||c==='\n'){if(c==='\r'&&s[i+1]==='\n')i++;endRow();continue;}
      if(closed)throw Error("Unexpected character after closing quote");
      if(c==='"'){if(cell!=="")throw Error("Unexpected quote");quoted=true;}else cell+=c;
    }
    if(quoted)throw Error("Unclosed quote");
    if(cell!==""||row.length||closed)endRow();
    if(!rows.length||rows[0].join(",")!==headers.join(","))throw Error("CSV header must match the exported format");
    if(rows[0].length!==headers.length)throw Error("Invalid header");
    return validateList(rows.slice(1).map((r,i)=>{
      if(r.length!==headers.length)throw Error("Invalid row "+(i+2));
      const x={};
      headers.forEach((k,j)=>{if(numeric.includes(k)){if(!/^\d+(\.\d{1,2})?$/.test(r[j]))throw Error("Invalid number in row "+(i+2));x[k]=Number(r[j]);}else x[k]=r[j];});
      return x;
    }));
  }
  const api={headers,validate,validateList,calculate,totals,exportCSV,parseCSV};
  if(typeof module==="object"&&module.exports)module.exports=api;else root.ResaleCore=api;
})(globalThis);
