const API = "http://localhost:3000";

async function login() {
    const r = await fetch(`${API}/login`, {
        method: "POST", headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ username: user.value, password: pass.value })
    });
    const d = await r.json();
    if(d.token) { localStorage.setItem("token", d.token); location.reload(); }
}

function logout() { localStorage.removeItem("token"); location.reload(); }

async function authFetch(url, opt = {}) {
    const head = { ...opt.headers, "Authorization": `Bearer ${localStorage.getItem("token")}`, "Content-Type": "application/json" };
    const res = await fetch(url, { ...opt, headers: head });
    return res;
}

function show(data, path) {
    const out = document.getElementById("output");
    if(!data || !data.length) return out.innerHTML = "SYSTEM_NULL";
    
    let h = "<table><tr>";
    const keys = Object.keys(data[0]);
    keys.forEach(k => h += `<th>${k.toUpperCase()}</th>`);
    h += "<th>ACTION</th></tr>";

    data.forEach(r => {
        h += "<tr>";
        keys.forEach(k => h += `<td>${r[k] === null ? '-' : r[k]}</td>`);
        const idValue = r[keys[0]]; 
        h += `<td><button onclick="deleteRecord('${path}', '${idValue}')" style="background:none; border:1px solid #ff4444; color:#ff4444; padding:2px 8px; cursor:pointer; border-radius:4px;">DELETE</button></td>`;
        h += "</tr>";
    });
    out.innerHTML = h + "</table>";
}

async function deleteRecord(path, id) {
    if(!confirm(`Are you sure you want to delete ID: ${id}?`)) return;
    const res = await authFetch(`${API}${path}/${id}`, { method: "DELETE" });
    const msg = await res.text();
    alert("SYSTEM: " + msg);
    getData(path);
}

const getData = (p) => authFetch(API+p).then(r=>r.json()).then(data => show(data, p));

// --- Entry Handlers (Now with Auto-Clear) ---

function addStudent() {
    authFetch(`${API}/students`, { method: "POST", body: JSON.stringify({
        sid: sid.value, name: sname.value, gender: sgender.value,
        course: scourse.value, year: syear.value, phone: sphone.value, email: semail.value
    })}).then(r=>r.text()).then(msg => { 
        alert(msg);
        // Clear Student Inputs
        sid.value = ""; sname.value = ""; scourse.value = ""; syear.value = ""; sphone.value = ""; semail.value = "";
        getData('/students'); 
    });
}

function addHostel() {
    authFetch(`${API}/hostels`, { method: "POST", body: JSON.stringify({
        hid: hid.value, name: hname.value, loc: hloc.value, total: htotal.value, type: htype.value
    })}).then(r=>r.text()).then(msg => { 
        alert(msg);
        // Clear Hostel Inputs
        hid.value = ""; hname.value = ""; hloc.value = ""; htotal.value = ""; htype.value = "";
        getData('/hostels'); 
    });
}

function ADD_WARDEN() {
    authFetch(`${API}/wardens`, { method: "POST", body: JSON.stringify({
        wid: wid.value, name: wname.value, phone: wphone.value
    })}).then(r=>r.text()).then(msg => { 
        alert(msg);
        // Clear Warden Inputs
        wid.value = ""; wname.value = ""; wphone.value = "";
        getData('/wardens'); 
    });
}

function addRoom() {
    authFetch(`${API}/rooms`, { method: "POST", body: JSON.stringify({
        rid: rid.value, num: rnum.value, cap: rcap.value, floor: rfloor.value, status: rstat.value, hid: rhid.value
    })}).then(r=>r.text()).then(msg => { 
        alert(msg);
        // Clear Room Inputs
        rid.value = ""; rnum.value = ""; rcap.value = ""; rfloor.value = ""; rhid.value = "";
        getData('/rooms'); 
    });
}

function addAllocation() {
    authFetch(`${API}/allocations`, { method: "POST", body: JSON.stringify({
        aid: aid.value, sid: asid.value, rid: arid.value, date: adate.value, dur: adur.value, stat: astat.value, wid: awid.value
    })}).then(r=>r.text()).then(msg => { 
        alert(msg);
        // Clear Allocation Inputs
        aid.value = ""; asid.value = ""; arid.value = ""; adate.value = ""; adur.value = ""; astat.value = ""; awid.value = "";
        getData('/allocations'); 
    });
}

function addPayment() {
    authFetch(`${API}/payments`, { method: "POST", body: JSON.stringify({
        pid: pid.value, sid: psid.value, amt: pamt.value, date: pdate.value, mode: pmode.value, stat: pstat.value
    })}).then(r=>r.text()).then(msg => { 
        alert(msg);
        // Clear Payment Inputs
        pid.value = ""; psid.value = ""; pamt.value = ""; pdate.value = ""; pmode.value = "";
        getData('/payments'); 
    });
}

if(localStorage.getItem("token")) document.getElementById("auth-layer").style.display = "none";