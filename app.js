/* ================== INIT ================== */
let projects = JSON.parse(localStorage.getItem("projects") || "[]");
let role = "admin";

const ADMIN_PASS = "CHAUDHARYDECOR#9833";
const MANAGER_PASS = "CHAUDHARYDECOR#7977";

const today = new Date();
let currentProject = null;
let selectMode = false;

/* ================== SAVE ================== */
function save(){
  localStorage.setItem("projects", JSON.stringify(projects));
}

/* ================== LOGIN ================== */
function enter(){
  const pass = password.value;
  const roleSel = roleSelect.value;

  if(roleSel==="admin" && pass!==ADMIN_PASS) return alert("Wrong Admin password");
  if(roleSel==="manager" && pass!==MANAGER_PASS) return alert("Wrong Manager password");

  role = roleSel;
  roleLabel.innerText = "Role: " + role;

  login.classList.add("hidden");
  app.classList.remove("hidden");

  newBtn.style.display = role==="manager"?"none":"inline-block";

  showProjects();
}

/* ================== LOGOUT ================== */
function logout(){
  role="";
  password.value="";
  login.classList.remove("hidden");
  app.classList.add("hidden");
}

/* ================== PROJECT LIST ================== */
function showProjects(){
  projectView.classList.add("hidden");

  projectsDiv.innerHTML = projects.map((p,i)=> `
    <div class="box">
      <b>${p.name}</b><br>

      <button onclick="openProject(${i})">Open</button>

      ${role==="admin" ? `
        <button onclick="deleteProject(${i})">Delete</button>
        <button onclick="openSummaryReport(${i})">Summary Report</button>
      ` : ""}
    </div>
  `).join("");
}

/* ================== NEW PROJECT ================== */
function newProject(){
  projects.push({
    name:"Project",
    materials:[],
    materialHistory:[],
    siteExpense:[],
    bills:[],
    attendance:{}
  });
  save();
  showProjects();
}

function deleteProject(i){
  if(confirm("Delete project?")){
    projects.splice(i,1);
    save();
    showProjects();
  }
}

/* ================== OPEN PROJECT ================== */
function openProject(i){
  currentProject=i;
  const p=projects[i];

  projectsDiv.innerHTML="";
  projectView.classList.remove("hidden");

  projectView.innerHTML = `
  <div class="box">

    <input value="${p.name}" onchange="projects[${i}].name=this.value;save()">

    <h3>Materials</h3>

    <input id="matName" placeholder="Material Name">
    <input id="matQty" placeholder="Qty">
    <input id="matCost" placeholder="Cost">
    <input id="matDate" type="date">

    <button onclick="addMaterial(${i})">Add Material</button>
    <button onclick="exportMaterials()">Export Excel</button>
    <button onclick="printMaterials()">Print</button>

    <div id="materials"></div>

    <h3>Attendance</h3>

    <select id="year" onchange="buildMonth(${i})"></select>
    <select id="month" onchange="buildMonth(${i})"></select>

    <input type="date" id="lockDate">

    <button onclick="lockSelectedDate(${i})">Lock Day</button>

    ${role==="admin" ? `
      <button onclick="unlockMonth(${i})">Unlock Month</button>
    ` : ""}

    <button onclick="unlockSelectedDate(${i})">Unlock Day</button>
    <button onclick="lockMonth(${i})">Lock Month</button><button onclick="showSummary()">Summary</button>
    <button onclick="exportAttendance()">Export Excel</button>
    <button onclick="printAttendance()">Print</button>


    <div id="att"></div>
    <div id="summary"></div>

    <br><button onclick="showProjects()">Back</button>

  </div>
  `;

  loadYears();
  loadMonths();
  buildMonth(i);
  renderMaterials(i);
}

/* ================== MATERIAL ================== */
function addMaterial(pi){

  if(!matName.value || !matQty.value || !matCost.value || !matDate.value){
    alert("Fill all fields");
    return;
  }

  const item = {
    name: matName.value,
    qty: matQty.value,
    cost: Number(matCost.value),
    date: matDate.value,
    selected:false
  };

  projects[pi].materials.push(item);

  projects[pi].materialHistory = projects[pi].materialHistory || [];
  projects[pi].materialHistory.push({...item});

  save();
  renderMaterials(pi);

  matName.value="";
  matQty.value="";
  matCost.value="";
  matDate.value="";
}

function renderMaterials(pi){
  const m = projects[pi].materials;

  materials.innerHTML = `
    ${role==="admin" ? `
      <button onclick="enableSelect()">
        ${selectMode ? "Cancel Select" : "Select"}
      </button>
      <button onclick="deleteSelected()">Delete</button>
    ` : ""}

    <table>
      <tr>
        ${selectMode && role==="admin" ? "<th>Select</th>" : ""}
        <th>Name</th>
        <th>Qty</th>
        <th>Cost</th>
        <th>Date</th>
      </tr>

      ${m.map((x,i)=> `
        <tr class="${x.selected ? 'selectedRow' : ''}">
          ${selectMode && role==="admin" ? `
            <td><input type="checkbox"
              ${x.selected ? "checked":""}
              onclick="toggleSelectMaterial(${i})"></td>
          ` : ""}
          <td>${x.name}</td>
          <td>${x.qty}</td>
          <td>${x.cost}</td>
          <td>${x.date}</td>
        </tr>
      `).join("")}
    </table>
  `;
}

function enableSelect(){
  selectMode = !selectMode;
  renderMaterials(currentProject);
}

function toggleSelectMaterial(index){
  if(!selectMode) return;
  const m = projects[currentProject].materials[index];
  m.selected = !m.selected;
  save();
  renderMaterials(currentProject);
}

function deleteSelected(){
  if(!confirm("Delete selected materials?")) return;
  const p = projects[currentProject];
  p.materials = p.materials.filter(m => !m.selected);
  save();
  selectMode = false;
  renderMaterials(currentProject);
}

/* ================== MATERIAL EXPORT ================== */
function exportMaterials(){
  const p=projects[currentProject];
  let csv="Name,Qty,Cost,Date\n";

  p.materials.forEach(m=>{
    csv += `${m.name},${m.qty},${m.cost},${m.date}\n`;
  });

  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([csv]));
  a.download="Materials.csv";
  a.click();
}

function printMaterials(){
  const win=window.open();
  win.document.write(materials.innerHTML);
  win.print();
}

/* ================== ATTENDANCE ================== */
function loadYears(){
  year.innerHTML="";
  for(let i=today.getFullYear()-2;i<=today.getFullYear()+1;i++){
    year.innerHTML += `<option value="${i}">${i}</option>`;
  }
  year.value = today.getFullYear();
}

function loadMonths(){
  const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  month.innerHTML="";
  months.forEach((m,i)=>{
    month.innerHTML += `<option value="${i+1}">${m}</option>`;
  });
  month.value = today.getMonth()+1;
}

function buildMonth(pi){
  const y=year.value;
  const m=String(month.value).padStart(2,"0");
  const key=y+"-"+m;

  const days=new Date(y,month.value,0).getDate();

  const p=projects[pi];
  p.attendance[key]=p.attendance[key]||{ workers:[], locked:false, lockedDays:{} };

  const data=p.attendance[key];

  let html="<table><tr><th>Worker</th>";

  for(let d=1;d<=days;d++){
    html+=`<th>${d}</th>`;
  }

  html+="</tr>";

  data.workers.forEach((w,wi)=>{
    html+=`<tr><td>${w.name}</td>`;

    for(let d=1;d<=days;d++){
      const v=w.days[d]||"";
      html+=`<td onclick="toggle(${pi},'${key}',${wi},${d})">${v}</td>`;
    }

    html+="</tr>";
  });

  html+=`</table>
    <input id="wname" placeholder="Worker">
    <button onclick="addWorker(${pi},'${key}')">Add Worker</button>
  `;

  att.innerHTML=html;
}

function toggle(pi,key,wi,d){
  const data=projects[pi].attendance[key];
  const w=data.workers[wi];

  const c=w.days[d]||"";
  w.days[d]=c===""?"P":c==="P"?"A":c==="A"?"H":"";

  save();
  buildMonth(pi);
}

function addWorker(pi,key){
  projects[pi].attendance[key].workers.push({
    name:wname.value,
    days:{}
  });
  save();
  buildMonth(pi);
}

/* ================== SUMMARY ================== */
function openSummaryReport(i){
  currentProject = i;
  const p = projects[i];

  p.materialHistory = p.materialHistory || [];
  p.siteExpense = p.siteExpense || [];
  p.bills = p.bills || [];

  projectsDiv.innerHTML="";
  projectView.classList.remove("hidden");

  projectView.innerHTML = `
  <div class="box">

    <h2>Material Summary</h2>
    <div id="matSummary"></div>

    <h2>Site Expense</h2>
    <input id="expAmount" placeholder="Amount">
    <input id="expDate" type="date">
    <button onclick="addExpense()">Add</button>
    <div id="expList"></div>

    <h2>Bills</h2>
    <input id="billNo" placeholder="RA Number">
    <input id="billDate" type="date">
    <input id="billAmount" placeholder="Amount">
    <button onclick="addBill()">Add</button>
    <div id="billList"></div>

    <h2>Final Balance</h2>
    <div id="finalTotal"></div>

    <br><button onclick="showProjects()">Back</button>

  </div>
  `;

  renderFullSummary();
}

/* ================== SUMMARY CALC ================== */
function renderFullSummary(){
  const p = projects[currentProject];

  let matTotal=0, expTotal=0, billTotal=0;

  p.materialHistory.forEach(m=> matTotal += Number(m.cost||0));
  p.siteExpense.forEach(e=> expTotal += Number(e.amount||0));
  p.bills.forEach(b=> billTotal += Number(b.amount||0));

  const final = billTotal - (matTotal + expTotal);

  let status = final>0?"PROFIT":final<0?"LOSS":"NO PROFIT NO LOSS";

  document.getElementById("finalTotal").innerHTML = `
    Total Expense = ${matTotal + expTotal}<br>
    Total Bill = ${billTotal}<br><br>
    <b>${status} = ${Math.abs(final)}</b>
  `;
}

/* ================== ADD BILL ================== */
function addBill(){
  const p = projects[currentProject];

  if(!billNo.value || !billDate.value || !billAmount.value){
    alert("Fill all fields");
    return;
  }

  p.bills.push({
    no: billNo.value,
    date: billDate.value,
    amount: Number(billAmount.value)
  });

  save();
  renderFullSummary();

  billNo.value="";
  billDate.value="";
  billAmount.value="";
}

/* ================== ADD EXPENSE ================== */
function addExpense(){
  const p = projects[currentProject];

  if(!expAmount.value || !expDate.value){
    alert("Fill all fields");
    return;
  }

  p.siteExpense.push({
    amount: Number(expAmount.value),
    date: expDate.value
  });

  save();
  renderFullSummary();

  expAmount.value="";
  expDate.value="";
}/* ================= ATTENDANCE ================= */

function loadYears(){
  year.innerHTML="";
  for(let i=today.getFullYear()-2;i<=today.getFullYear()+1;i++){
    year.innerHTML += `<option value="${i}">${i}</option>`;
  }
  year.value = today.getFullYear();
}

function loadMonths(){
  const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  month.innerHTML="";
  months.forEach((m,i)=>{
    month.innerHTML += `<option value="${i+1}">${m}</option>`;
  });
  month.value = today.getMonth()+1;
}

function buildMonth(pi){
  const y = year.value;
  const m = String(month.value).padStart(2,"0");
  const key = y + "-" + m;

  const days = new Date(y, month.value, 0).getDate();

  const p = projects[pi];
  p.attendance[key] = p.attendance[key] || {
    workers:[],
    locked:false,
    lockedDays:{}
  };

  const data = p.attendance[key];

  let html = `<table>
  <tr><th>Worker</th>`;

  for(let d=1; d<=days; d++){
    html += `<th>${d}</th>`;
  }

  html += `</tr>`;

  data.workers.forEach((w,wi)=>{
    html += `<tr><td>${w.name}</td>`;

    for(let d=1; d<=days; d++){
      const v = w.days[d] || "";

      let cls = "";
      if(v==="P") cls="present";
      else if(v==="A") cls="absent";
      else if(v==="H") cls="holiday";

      const lock = (data.locked || data.lockedDays[d]) ? "locked" : "";

      html += `<td class="${cls} ${lock}"
        onclick="toggle(${pi},'${key}',${wi},${d})">${v}</td>`;
    }

    html += `</tr>`;
  });

  html += `</table>

  <input id="wname" placeholder="Worker Name">
  <button onclick="addWorker(${pi},'${key}')">Add Worker</button>
  `;

  att.innerHTML = html;
}

/* TOGGLE P A H */
function toggle(pi,key,wi,d){
  const data = projects[pi].attendance[key];

  if(data.locked || data.lockedDays[d]) return;

  const w = data.workers[wi];
  const c = w.days[d] || "";

  w.days[d] = c==="" ? "P" : c==="P" ? "A" : c==="A" ? "H" : "";

  save();
  buildMonth(pi);
}

/* ADD WORKER */
function addWorker(pi,key){
  if(!wname.value) return alert("Enter worker name");

  projects[pi].attendance[key].workers.push({
    name: wname.value,
    days:{}
  });

  save();
  buildMonth(pi);
}

/* LOCK SYSTEM */
function lockMonth(pi){
  const key = year.value + "-" + String(month.value).padStart(2,"0");
  projects[pi].attendance[key].locked = true;
  save();
  buildMonth(pi);alert("SAVE MONTH");
}

function unlockMonth(pi){

  const key = year.value + "-" + String(month.value).padStart(2,"0");

  const monthData = projects[pi].attendance[key];

  if (!monthData) return;

  // 🔥 1. unlock full month
  monthData.locked = false;

  // 🔥 2. unlock ALL locked days
  if (monthData.lockedDays) {
      for (let day in monthData.lockedDays) {
          delete monthData.lockedDays[day];
      }
  }

  save();
  buildMonth(pi);
}
function lockSelectedDate(pi){
  if(!lockDate.value) return alert("Select date");

  const [y,m,d] = lockDate.value.split("-");
  const key = y+"-"+m;

  projects[pi].attendance[key].lockedDays[parseInt(d)] = true;

  save();
  buildMonth(pi);
}

function unlockSelectedDate(pi){
  if(!lockDate.value) return alert("Select date");

  const [y,m,d] = lockDate.value.split("-");
  const key = y+"-"+m;

  delete projects[pi].attendance[key].lockedDays[parseInt(d)];

  save();
  buildMonth(pi);
}

/* SUMMARY TABLE */
function showSummary(){
  const key = year.value + "-" + String(month.value).padStart(2,"0");
  const data = projects[currentProject].attendance[key];

  if(!data) return;

  let html = `<table>
  <tr><th>Worker</th><th>P</th><th>A</th><th>H</th></tr>`;

  data.workers.forEach(w=>{
    let p=0,a=0,h=0;

    Object.values(w.days).forEach(v=>{
      if(v==="P") p++;
      else if(v==="A") a++;
      else if(v==="H") h++;
    });

    html += `<tr>
      <td>${w.name}</td>
      <td>${p}</td>
      <td>${a}</td>
      <td>${h}</td>
    </tr>`;
  });

  html += `</table>`;

  summary.innerHTML = html;
}

/* EXPORT */
function exportAttendance(){
  const key = year.value + "-" + String(month.value).padStart(2,"0");
  const data = projects[currentProject].attendance[key];

  if(!data || !data.workers.length) return alert("No data");

  let csv="Worker";
  const days=new Date(year.value,month.value,0).getDate();

  for(let d=1;d<=days;d++) csv+=","+d;
  csv+="\n";

  data.workers.forEach(w=>{
    csv+=w.name;
    for(let d=1;d<=days;d++){
      csv+=","+(w.days[d]||"");
    }
    csv+="\n";
  });

  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([csv]));
  a.download="Attendance.csv";
  a.click();
}

/* PRINT */
function printAttendance(){
  const win = window.open('', '', 'width=900,height=700');

  win.document.write(`
  <html>
  <head>
  <style>
  table{border-collapse:collapse;width:100%}
  td,th{border:1px solid #000;padding:5px;text-align:center}
  .present{background:#bbf7d0}
  .absent{background:#fecaca}
  .holiday{background:#fde68a}
  </style>
  </head>
  <body>
  <h2>Attendance</h2>
  ${att.innerHTML}
  </body>
  </html>
  `);

  win.document.close();
  win.print();
}function renderFullSummary(){
  const p = projects[currentProject];

  let matTotal=0, expTotal=0, billTotal=0;

  let matHTML = "<table><tr><th>Name</th><th>Qty</th><th>Cost</th></tr>";
  p.materialHistory.forEach(m=>{
    matTotal += Number(m.cost||0);
    matHTML += `<tr><td>${m.name}</td><td>${m.qty}</td><td>${m.cost}</td></tr>`;
  });
  matHTML += `</table><b>Total: ${matTotal}</b>`;
  document.getElementById("matSummary").innerHTML = matHTML;

  let expHTML = "<table><tr><th>Amount</th><th>Date</th></tr>";
  p.siteExpense.forEach(e=>{
    expTotal += Number(e.amount||0);
    expHTML += `<tr><td>${e.amount}</td><td>${e.date}</td></tr>`;
  });
  expHTML += `</table><b>Total: ${expTotal}</b>`;
  document.getElementById("expList").innerHTML = expHTML;

  let billHTML = "<table><tr><th>RA</th><th>Date</th><th>Amount</th></tr>";
  p.bills.forEach(b=>{
    billTotal += Number(b.amount||0);
    billHTML += `<tr><td>${b.no}</td><td>${b.date}</td><td>${b.amount}</td></tr>`;
  });
  billHTML += `</table><b>Total: ${billTotal}</b>`;
  document.getElementById("billList").innerHTML = billHTML;

  const final = billTotal - (matTotal + expTotal);

  let status = final>0 ? "PROFIT" : final<0 ? "LOSS" : "NO PROFIT NO LOSS";

  document.getElementById("finalTotal").innerHTML = `
    Total Expense = ${matTotal + expTotal}<br>
    Total Bill = ${billTotal}<br><br>
    <b>${status} = ${Math.abs(final)}</b>
  `;
}  /* ===== SAFE MATERIAL SEARCH PATCH ===== */

(function(){

  const oldRender = window.renderFullSummary;

  window.renderFullSummary = function(){

    if(!oldRender) return;

    // पहले original summary चलाओ
    oldRender();

    try{
      const box = document.getElementById("matSummary");
      if(!box) return;

      // 🔍 Search input add (अगर पहले से नहीं है)
      if(!document.getElementById("matSearch")){
        const input = document.createElement("input");
        input.id = "matSearch";
        input.placeholder = "Search Material...";
        input.style.margin = "10px 0";
        input.onkeyup = function(){
          filterMaterialTable();
        };

        box.parentNode.insertBefore(input, box);
      }

    }catch(e){
      console.log("Search input error:", e);
    }
  };

  // 🔍 FILTER FUNCTION
  window.filterMaterialTable = function(){

    const input = document.getElementById("matSearch");
    if(!input) return;

    const filter = input.value.toLowerCase();

    const table = document.querySelector("#matSummary table");
    if(!table) return;

    const rows = table.querySelectorAll("tr");

    rows.forEach((row,i)=>{
      if(i===0) return; // header skip

      const name = row.children[0]?.innerText.toLowerCase() || "";

      if(name.includes(filter)){
        row.style.display = "";
      }else{
        row.style.display = "none";
      }
    });

  };

})();(function(){

  const oldRender = window.renderFullSummary;

  window.renderFullSummary = function(){

    if(!oldRender) return;

    // पहले original function चलाओ
    oldRender();

    try{
      const table = document.querySelector("#matSummary table");
      if(!table) return;

      const headerRow = table.querySelector("tr");

      // अगर पहले से Date column है तो कुछ मत करो
      if(headerRow.innerHTML.includes("Date")) return;

      // HEADER में Date add
      headerRow.innerHTML += "<th>Date</th>";

      // सभी rows में date add
      const rows = table.querySelectorAll("tr");

      rows.forEach((row,i)=>{
        if(i===0) return; // skip header

        const nameCell = row.children[0];
        if(!nameCell) return;

        const name = nameCell.innerText;

        // materialHistory से match करके date निकालो
        const p = projects[currentProject];

        const item = p.materialHistory.find(m => m.name === name);

        const date = item ? item.date : "";

        const td = document.createElement("td");
        td.innerText = date || "";

        row.appendChild(td);
      });

    }catch(e){
      console.log("Date patch error:", e);
    }
  };

})();let lastData = JSON.stringify(projects);

setInterval(() => {
  const currentData = JSON.stringify(projects);

  if(currentData !== lastData){
    localStorage.setItem("projects", currentData);
    lastData = currentData;

    console.log("Auto Saved...");
  }
}, 2000);/* ================= SHOW MORE SUMMARY PATCH ================= */

(function(){

  let matExpanded = false;
  let expExpanded = false;
  let billExpanded = false;

  const oldRender = window.renderFullSummary;

  window.renderFullSummary = function(){

    if(!oldRender) return;

    oldRender();

    try{

      /* ===================================================
         MATERIAL SUMMARY
      =================================================== */

      const matTable = document.querySelector("#matSummary table");

      if(matTable){

        let rows = Array.from(matTable.querySelectorAll("tr"));

        if(rows.length > 1){

          const header = rows[0];
          let dataRows = rows.slice(1);

          // latest ऊपर
          dataRows.reverse();

          matTable.innerHTML = "";

          matTable.appendChild(header);

          dataRows.forEach(r=>{
            matTable.appendChild(r);
          });

          // default hide after 5
          dataRows.forEach(r=>r.style.display="");

          if(!matExpanded){
            dataRows.slice(5).forEach(r=>{
              r.style.display="none";
            });
          }

          // old button remove
          const oldBtn = document.getElementById("matSeeMoreBtn");
          if(oldBtn) oldBtn.remove();

          // add button
          if(dataRows.length > 5){

            const btn = document.createElement("button");

            btn.id = "matSeeMoreBtn";

            btn.style.marginTop = "10px";

            btn.innerText = matExpanded
              ? "Show Less Material"
              : "Show More Material";

            btn.onclick = function(){

              matExpanded = !matExpanded;

              window.renderFullSummary();
            };

            document.getElementById("matSummary").appendChild(btn);
          }

        }

      }


      /* ===================================================
         EXPENSE SUMMARY
      =================================================== */

      const expTable = document.querySelector("#expList table");

      if(expTable){

        let rows = Array.from(expTable.querySelectorAll("tr"));

        if(rows.length > 1){

          const header = rows[0];
          let dataRows = rows.slice(1);

          // latest ऊपर
          dataRows.reverse();

          expTable.innerHTML = "";

          expTable.appendChild(header);

          dataRows.forEach(r=>{
            expTable.appendChild(r);
          });

          // default hide after 5
          dataRows.forEach(r=>r.style.display="");

          if(!expExpanded){
            dataRows.slice(5).forEach(r=>{
              r.style.display="none";
            });
          }

          // old button remove
          const oldBtn = document.getElementById("expSeeMoreBtn");
          if(oldBtn) oldBtn.remove();

          // add button
          if(dataRows.length > 5){

            const btn = document.createElement("button");

            btn.id = "expSeeMoreBtn";

            btn.style.marginTop = "10px";

            btn.innerText = expExpanded
              ? "Show Less Expense"
              : "Show More Expense";

            btn.onclick = function(){

              expExpanded = !expExpanded;

              window.renderFullSummary();
            };

            document.getElementById("expList").appendChild(btn);
          }

        }

      }


      /* ===================================================
         BILL SUMMARY
      =================================================== */

      const billTable = document.querySelector("#billList table");

      if(billTable){

        let rows = Array.from(billTable.querySelectorAll("tr"));

        if(rows.length > 1){

          const header = rows[0];
          let dataRows = rows.slice(1);

          // latest ऊपर
          dataRows.reverse();

          billTable.innerHTML = "";

          billTable.appendChild(header);

          dataRows.forEach(r=>{
            billTable.appendChild(r);
          });

          // default hide after 5
          dataRows.forEach(r=>r.style.display="");

          if(!billExpanded){
            dataRows.slice(5).forEach(r=>{
              r.style.display="none";
            });
          }

          // old button remove
          const oldBtn = document.getElementById("billSeeMoreBtn");
          if(oldBtn) oldBtn.remove();

          // add button
          if(dataRows.length > 5){

            const btn = document.createElement("button");

            btn.id = "billSeeMoreBtn";

            btn.style.marginTop = "10px";

            btn.innerText = billExpanded
              ? "Show Less Bills"
              : "Show More Bills";

            btn.onclick = function(){

              billExpanded = !billExpanded;

              window.renderFullSummary();
            };

            document.getElementById("billList").appendChild(btn);
          }

        }

      }

    }catch(e){

      console.log("Summary show more error:", e);

    }

  };

})();/* ================= MATERIAL PAGE SHOW MORE ================= */

(function(){

  let materialExpanded = false;

  const oldRenderMaterials = window.renderMaterials;

  window.renderMaterials = function(pi){

    if(!oldRenderMaterials) return;

    // पहले original function चलाओ
    oldRenderMaterials(pi);

    try{

      const table = document.querySelector("#materials table");

      if(!table) return;

      let rows = Array.from(table.querySelectorAll("tr"));

      if(rows.length <= 1) return;

      const header = rows[0];
      let dataRows = rows.slice(1);

      /* =========================
         LATEST MATERIAL TOP
      ========================= */

      dataRows.reverse();

      table.innerHTML = "";

      table.appendChild(header);

      dataRows.forEach(r=>{
        table.appendChild(r);
      });

      /* =========================
         DEFAULT 5 ROW SHOW
      ========================= */

      dataRows.forEach(r=>{
        r.style.display = "";
      });

      if(!materialExpanded){

        dataRows.slice(5).forEach(r=>{
          r.style.display = "none";
        });

      }

      /* =========================
         REMOVE OLD BUTTON
      ========================= */

      const oldBtn = document.getElementById("materialShowMoreBtn");

      if(oldBtn) oldBtn.remove();

      /* =========================
         ADD BUTTON
      ========================= */

      if(dataRows.length > 5){

        const btn = document.createElement("button");

        btn.id = "materialShowMoreBtn";

        btn.style.marginTop = "10px";

        btn.innerText = materialExpanded
          ? "Show Less Material"
          : "Show More Material";

        btn.onclick = function(){

          materialExpanded = !materialExpanded;

          window.renderMaterials(pi);

        };

        document.getElementById("materials").appendChild(btn);

      }

    }catch(e){

      console.log("Material show more error:", e);

    }

  };

})();/* ================= MULTIPLE PROJECT TOTAL (ADMIN ONLY) ================= */

window.openMultiProjectTotal = function(){

    // सिर्फ admin access
    if(role !== "admin"){
        alert("Only Admin Allowed");
        return;
    }

    projectView.classList.remove("hidden");
    projectsDiv.innerHTML = "";

    let totalExpense = 0;
    let totalBill = 0;

    let html = `
    <div class="box">

        <h2>All Projects Summary</h2>

        <table>

            <tr>
                <th>Project</th>
                <th>Total Expense</th>
                <th>Total Bill</th>
                <th>Profit / Loss</th>
            </tr>
    `;

    projects.forEach((p)=>{

        let matTotal = 0;
        let expTotal = 0;
        let billTotal = 0;

        /* ================= MATERIAL ================= */

        (p.materialHistory || []).forEach((m)=>{
            matTotal += Number(m.cost || 0);
        });

        /* ================= EXPENSE ================= */

        (p.siteExpense || []).forEach((e)=>{
            expTotal += Number(e.amount || 0);
        });

        /* ================= BILL ================= */

        (p.bills || []).forEach((b)=>{
            billTotal += Number(b.amount || 0);
        });

        const expense = matTotal + expTotal;

        const profit = billTotal - expense;

        totalExpense += expense;

        totalBill += billTotal;

        html += `
        <tr>

            <td>${p.name}</td>

            <td>${expense}</td>

            <td>${billTotal}</td>

            <td style="
                color:${profit >= 0 ? 'green' : 'red'};
                font-weight:bold;
            ">

                ${profit >= 0 ? "Profit" : "Loss"}
                (${Math.abs(profit)})

            </td>

        </tr>
        `;
    });

    /* ================= FINAL TOTAL ================= */

    const final = totalBill - totalExpense;

    html += `

        </table>

        <br>

        <h3>Total Expense : ${totalExpense}</h3>

        <h3>Total Bill : ${totalBill}</h3>

        <h2 style="
            color:${final >= 0 ? 'green' : 'red'};
        ">

            Overall
            ${final >= 0 ? "Profit" : "Loss"}
            = ${Math.abs(final)}

        </h2>

        <br>

        <button onclick="showProjects()">
            Back
        </button>

    </div>
    `;

    projectView.innerHTML = html;

};


(function(){

  const oldShowProjects = window.showProjects;

  window.showProjects = function(){

    if(!oldShowProjects) return;

    oldShowProjects();

    try{

      // 🔥 PURANA BUTTON HAMESHA REMOVE KARO
      let oldBtn = document.getElementById("multiTotalBtn");

      if(oldBtn){
        oldBtn.remove();
      }

      // 🔥 SIRF ADMIN KO BUTTON DIKHE
      if(role !== "admin") return;

      const logoutBtn = document.querySelector("button[onclick='logout()']");

      if(!logoutBtn) return;

      // 🔥 NAYA BUTTON
      const btn = document.createElement("button");

      btn.id = "multiTotalBtn";

      btn.innerText = "Multiple Project Total";

      btn.style.margin = "0 5px";

      btn.onclick = function(){

        if(typeof openMultiProjectTotal === "function"){

          openMultiProjectTotal();

        }else{

          alert("Function Not Found");

        }

      };

      // 🔥 LOGOUT KE PEHLE BUTTON ADD
      logoutBtn.parentNode.insertBefore(btn, logoutBtn);

    }catch(e){

      console.log("Multi button error:", e);

    }

  };

})();console.log("firebase file loaded");

let firebaseReady = false;

try{

    const firebaseConfig = {

        apiKey: "AIzaSyAeG-63llwft-lTXWAzxvcqLLdnxw3vjaM",

        authDomain: "ali-f84d7.firebaseapp.com",

        projectId: "ali-f84d7",

        storageBucket: "ali-f84d7.appspot.com",

        messagingSenderId: "523094133676",

        appId: "1:523094133676:web:ef13cd2c0e299d333ec809",

        measurementId: "G-G6K53MGS3G"

    };

    if(firebase.apps.length === 0){

        firebase.initializeApp(firebaseConfig);

    }

    firebaseReady = true;

    console.log("Firebase Connected ✅");

}catch(e){

    console.log("Firebase Error ❌");

    console.log(e);

}

function checkFirebaseConnection(){

    if(firebaseReady){

        alert("Firebase Connected ✅");

    }else{

        alert("Firebase Not Connected ❌");

    }

}if(localStorage.getItem("role")){
  role = localStorage.getItem("role");
  login.classList.add("hidden");
  app.classList.remove("hidden");
}localStorage.setItem("role", role);localStorage.removeItem("role");history.pushState(null, null, location.href);
window.onpopstate = function () {
  history.go(1);
};/* 🔥 REFRESH BLOCK */
window.addEventListener("beforeunload", function (e) {
  e.preventDefault();
  e.returnValue = "";
});

/* 🔥 BACK BUTTON BLOCK */
history.pushState(null, null, location.href);
window.onpopstate = function () {
  history.go(1);
};/* 🔥 AUTO LOGIN */
window.onload = function(){
  const savedRole = localStorage.getItem("role");
  if(savedRole){
    role = savedRole;
    login.classList.add("hidden");
    app.classList.remove("hidden");
    roleLabel.innerText = "Role: " + role;
    newBtn.style.display = role==="manager"?"none":"inline-block";
    showProjects();
  }
};localStorage.setItem("role", role);localStorage.removeItem("role");/* =========================================================
   =============== WORKER REPORT SYSTEM ====================
   ========================================================= */


/* ================= SHOW PROJECTS ================= */

function showProjects(){

    projectView.classList.add("hidden");

    projectsDiv.innerHTML = projects.map((p,i)=>`

    <div class="box">

        <b>${p.name}</b>

        <br><br>

        <button onclick="openProject(${i})">
            Open
        </button>

        <button onclick="openWorkerReport(${i})">
            Worker Report
        </button>

        ${role==="admin" ? `

        <button onclick="deleteProject(${i})">
            Delete
        </button>

        <button onclick="openSummaryReport(${i})">
            Summary Report
        </button>

        ` : ""}

    </div>

    `).join("");

}


/* ================= OPEN WORKER REPORT ================= */

function openWorkerReport(i){

    currentProject = i;

    const p = projects[i];

    p.workerReports = p.workerReports || [];

    projectsDiv.innerHTML = "";

    projectView.classList.remove("hidden");

    projectView.innerHTML = `

    <div class="box">

        <h2>Worker Report</h2>

        <input
        id="workerName"
        placeholder="Worker Name">

        <input
        id="workerWeek"
        type="number"
        placeholder="Week">

        <input
        id="workerExpense"
        type="number"
        placeholder="Kharcha">

        <input
        id="workerRate"
        type="number"
        placeholder="Rate">

        <input
        id="workerDate"
        type="date">

        <button onclick="addWorkerReport()">
            Add Worker
        </button>

        <br><br>

        <div id="workerReportList"></div>

        <br>

        <button onclick="showProjects()">
            Back
        </button>

    </div>

    `;

    renderWorkerReport();

}


/* ================= ADD WORKER ================= */

function addWorkerReport(){

    const p = projects[currentProject];

    const name =
    document.getElementById("workerName").value;

    const week =
    Number(document.getElementById("workerWeek").value);

    const expense =
    Number(document.getElementById("workerExpense").value);

    const rate =
    Number(document.getElementById("workerRate").value);

    const date =
    document.getElementById("workerDate").value;

    if(
        !name ||
        !week ||
        !expense ||
        !date
    ){
        alert("Fill All Fields");
        return;
    }

    const total =
    (week * rate) - expense;

    const d = new Date(date);

    const month =
    d.toLocaleString("default",{
        month:"long"
    });

    const year =
    d.getFullYear();

    p.workerReports.push({

        name:name,
        week:week,
        expense:expense,
        rate:rate,
        total:total,
        date:date,
        month:month,
        year:year

    });

    save();

    renderWorkerReport();

    document.getElementById("workerName").value = "";
    document.getElementById("workerWeek").value = "";
    document.getElementById("workerExpense").value = "";
    document.getElementById("workerRate").value = "";
    document.getElementById("workerDate").value = "";

}


/* ================= RENDER REPORT ================= */

function renderWorkerReport(){

    const p = projects[currentProject];

    let workerMap = {};

    p.workerReports.forEach(w=>{

        if(!workerMap[w.name]){

            workerMap[w.name] = {

                week:0,
                expense:0,
                total:0,
                rate:w.rate

            };

        }

        workerMap[w.name].week +=
        Number(w.week || 0);

        workerMap[w.name].expense +=
        Number(w.expense || 0);

        workerMap[w.name].total +=
        Number(w.total || 0);

    });

    let html = `

    <table>

        <tr>

            <th>Name</th>
            <th>Total Week</th>
            <th>Total Kharcha</th>
            <th>Rate</th>
            <th>Total Amount</th>
            <th>Action</th>

        </tr>

    `;

    Object.keys(workerMap).forEach((name,index)=>{

        const w = workerMap[name];

        html += `

        <tr>

            <td>${name}</td>

            <td>${w.week}</td>

            <td>${w.expense}</td>

            <td>${w.rate || 0}</td>

            <td>${w.total}</td>

            <td>

                <button onclick="openWorkerMonthlyReport('${name}')">
                    Report
                </button>

            </td>

        </tr>

        `;

    });

    html += `</table>`;

    document.getElementById(
        "workerReportList"
    ).innerHTML = html;

}


/* ================= OPEN MONTH REPORT ================= */

function openWorkerMonthlyReport(name){

    projectView.innerHTML = `

    <div class="box">

        <h2>${name} Full Report</h2>

        <div id="monthlyWorkerReport"></div>

        <br>

        <button onclick="openWorkerReport(${currentProject})">
            Back
        </button>

    </div>

    `;

    renderMonthlyWorkerReport(name);

}


/* ================= MONTH REPORT ================= */

function renderMonthlyWorkerReport(name){

    const p = projects[currentProject];

    const allData =
    p.workerReports.filter(w=>
        w.name === name
    );

    /* ================= MONTH SUMMARY ================= */

    let monthMap = {};

    allData.forEach(w=>{

        const key =
        w.month + " " + w.year;

        if(!monthMap[key]){

            monthMap[key] = {

                week:0,
                expense:0,
                total:0,
                rate:w.rate

            };

        }

        monthMap[key].week +=
        Number(w.week || 0);

        monthMap[key].expense +=
        Number(w.expense || 0);

        monthMap[key].total +=
        Number(w.total || 0);

    });

    let html = `

    <h3>Monthly Summary</h3>

    <table>

        <tr>

            <th>Month</th>
            <th>Total Week</th>
            <th>Total Kharcha</th>
            <th>Rate</th>
            <th>Total Amount</th>

        </tr>

    `;

    Object.keys(monthMap)
    .reverse()
    .forEach(key=>{

        const m = monthMap[key];

        html += `

        <tr>

            <td>${key}</td>

            <td>${m.week}</td>

            <td>${m.expense}</td>

            <td>${m.rate}</td>

            <td>${m.total}</td>

        </tr>

        `;

    });

    html += `

    </table>

    <br><br>

    <h3>Weekly Summary</h3>

    <table>

        <tr>

            <th>Date</th>
            <th>Week</th>
            <th>Kharcha</th>
            <th>Rate</th>
            <th>Amount</th>
            <th>Action</th>

        </tr>

    `;

    allData
    .slice()
    .reverse()
    .forEach((w,index)=>{

        html += `

        <tr>

            <td>${w.date}</td>

            <td>

                <input
                type="number"
                id="week${index}"
                value="${w.week}"
                disabled>

            </td>

            <td>

                <input
                type="number"
                id="expense${index}"
                value="${w.expense}"
                disabled>

            </td>

            <td>

                <input
                type="number"
                id="rate${index}"
                value="${w.rate}"
                disabled>

            </td>

            <td id="amount${index}">
                ${w.total}
            </td>

            <td>

                <button onclick="editWorker(${index})">
                    Edit
                </button>

                <button onclick="saveWorker(${index},'${name}')">
                    Save
                </button>

            </td>

        </tr>

        `;

    });

    html += `</table>`;

    document.getElementById(
        "monthlyWorkerReport"
    ).innerHTML = html;

}


/* ================= EDIT ================= */

function editWorker(index){

    document.getElementById(
        "week"+index
    ).disabled = false;

    document.getElementById(
        "expense"+index
    ).disabled = false;

    document.getElementById(
        "rate"+index
    ).disabled = false;

}


/* ================= SAVE ================= */

function saveWorker(index,name){

    const p = projects[currentProject];

    const worker =
    p.workerReports
    .filter(w=>w.name===name)
    .reverse()[index];

    worker.week =
    Number(
        document.getElementById(
            "week"+index
        ).value
    );

    worker.expense =
    Number(
        document.getElementById(
            "expense"+index
        ).value
    );

    worker.rate =
    Number(
        document.getElementById(
            "rate"+index
        ).value
    );

    worker.total =
    (worker.week * worker.rate)
    - worker.expense;

    save();

    renderMonthlyWorkerReport(name);

    alert("Saved ✅");

} 
