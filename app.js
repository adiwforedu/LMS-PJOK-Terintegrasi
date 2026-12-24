const $=s=>document.querySelector(s);
const state={token:sessionStorage.getItem('lms_token')||'',user:null,page:'Dashboard',cache:{},search:'',busy:false};
const menus=[
 ['Dashboard','⌂','Semua'],['Manajemen Pengguna','♙','Sistem'],['Data Siswa','♧','Akademik'],['Data Guru','♙','Akademik'],['Bank Soal','?','Evaluasi'],['Kurikulum','▤','Akademik'],['Kelas dan Siswa','♧','Akademik'],
 ['Materi PJOK','▣','Pembelajaran'],['Modul Digital','▧','Pembelajaran'],['Video Pembelajaran','▷','Pembelajaran'],
 ['Tugas dan Proyek','✎','Evaluasi'],['Kuis dan Evaluasi','?','Evaluasi'],['Penilaian','★','Evaluasi'],
 ['Presensi','◷','Administrasi'],['Referensi','⌕','Pembelajaran'],['Laporan','▥','Administrasi'],['Pengaturan','⚙','Sistem']
];
const tables={'Manajemen Pengguna':'Users','Data Siswa':'Students','Data Guru':'Teachers','Bank Soal':'Questions','Kurikulum':'Curriculum','Kelas dan Siswa':'Classes','Materi PJOK':'Materials','Modul Digital':'Modules','Video Pembelajaran':'Videos','Tugas dan Proyek':'Assignments','Kuis dan Evaluasi':'Quizzes','Penilaian':'Grades','Presensi':'Attendance','Referensi':'References','Kelas dan Siswa':'Classes'};
const roleMenus={
 ADMIN:menus.map(x=>x[0]),
 GURU:['Dashboard','Data Siswa','Kurikulum','Kelas dan Siswa','Materi PJOK','Modul Digital','Video Pembelajaran','Tugas dan Proyek','Kuis dan Evaluasi','Penilaian','Presensi','Referensi','Laporan','Pengaturan'],
 SISWA:['Dashboard','Materi PJOK','Modul Digital','Video Pembelajaran','Tugas dan Proyek','Kuis dan Evaluasi','Penilaian','Presensi','Referensi','Pengaturan'],
 PENGAWAS:['Dashboard','Kurikulum','Kelas dan Siswa','Materi PJOK','Tugas dan Proyek','Kuis dan Evaluasi','Penilaian','Presensi','Laporan']
};
async function gas(action,payload={}) {
 const endpoint=window.LMS_API_URL;
 if(!endpoint || endpoint.includes('GANTI_DENGAN')) throw new Error('Alamat API belum dikonfigurasi di config.js.');
 const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,payload:{...payload,token:state.token}})});
 if(!response.ok) throw new Error('API tidak dapat dihubungi ('+response.status+').');
 const result=await response.json(); if(!result || !result.ok) throw new Error(result?.error||'Terjadi kesalahan.');
 return result.data;
}
function toast(msg){const n=document.createElement('div');n.className='toast';n.textContent=msg;document.body.append(n);setTimeout(()=>n.remove(),2800);}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function loginView(){ $('#app').innerHTML=`<div class="login-wrap"><section class="login-art"><div class="brand"><div class="brand-mark">⚽</div> LMS PJOK</div><div><span class="pill">LEARNING MANAGEMENT SYSTEM</span><h1>Bergerak, Belajar,<br>Berprestasi.</h1><p>Platform pembelajaran Pendidikan Jasmani, Olahraga, dan Kesehatan yang terintegrasi untuk mendukung pengalaman belajar aktif dan bermakna.</p></div><small>© ${new Date().getFullYear()} LMS PJOK Terintegrasi</small></section><section class="login-panel"><form class="login-card" id="loginForm"><div class="brand"><div class="brand-mark">⚽</div> LMS PJOK</div><h2>Selamat datang</h2><p class="muted">Masuk untuk melanjutkan aktivitas pembelajaran.</p><div class="field"><label>Email</label><input name="email" type="email" autocomplete="username" required placeholder="nama@sekolah.sch.id"></div><div class="field"><label>Password</label><input name="password" type="password" autocomplete="current-password" required placeholder="Masukkan password"></div><div id="loginError" class="error"></div><button class="btn full" type="submit">Masuk ke LMS <span>→</span></button><p class="muted" style="font-size:11px;margin-top:18px">Gunakan akun yang diberikan administrator sekolah.</p></form></section></div>`;
 $('#loginForm').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);$('#loginError').textContent='Memverifikasi akun...';try{const r=await gas('login',{email:f.get('email'),password:f.get('password')});state.token=r.token;sessionStorage.setItem('lms_token',r.token);state.user=r.user;renderShell();}catch(err){$('#loginError').textContent=err.message;}};
}
function renderShell(){
 const allowed=roleMenus[state.user.role]||['Dashboard'];if(!allowed.includes(state.page))state.page='Dashboard';
 const nav=allowed.map(name=>{const m=menus.find(x=>x[0]===name)||[name,'•',''];return `<button data-page="${esc(name)}" class="${state.page===name?'active':''}"><span class="ico">${m[1]}</span>${esc(name)}</button>`}).join('');
 $('#app').innerHTML=`<div class="layout"><aside class="sidebar"><div class="side-brand"><div class="brand"><div class="brand-mark">⚽</div><div>LMS PJOK<div class="muted" style="font:500 10px 'DM Sans'">LEARNING PLATFORM</div></div></div></div><div class="side-label">MENU UTAMA</div><nav class="nav">${nav}</nav><div class="side-bottom"><div class="user-mini"><div class="avatar">${esc((state.user.fullName||'U')[0].toUpperCase())}</div><div style="min-width:0"><b>${esc(state.user.fullName)}</b><div class="muted" style="font-size:11px">${esc(state.user.role)}</div></div></div><button class="btn ghost full" id="logoutBtn">Keluar akun</button></div></aside><main class="main"><header class="topbar"><div><div class="muted" style="font-size:12px;margin-bottom:5px">LMS PJOK / ${esc(state.page)}</div><h1>${esc(state.page)}</h1></div><div class="top-actions"><span class="pill">${esc(state.user.role)}</span><button class="btn secondary" id="refreshBtn">↻ <span class="user-label">Muat ulang</span></button></div></header><div id="view"><div class="boot"><div class="spinner"></div><p>Memuat data...</p></div></div></main><nav class="mobile-nav">${allowed.slice(0,5).map(name=>{const m=menus.find(x=>x[0]===name)||[name,'•'];return `<button data-page="${esc(name)}" class="${state.page===name?'active':''}"><span>${m[1]}</span><span>${esc(name.split(' ')[0])}</span></button>`}).join('')}</nav></div>`;
 document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>{state.page=b.dataset.page;state.search='';renderShell();});
 $('#logoutBtn').onclick=logout;$('#refreshBtn').onclick=loadPage;loadPage();
}
async function loadPage(){
 const v=$('#view');v.innerHTML='<div class="boot"><div class="spinner"></div><p>Memuat data...</p></div>';
 try{
 if(state.page==='Dashboard'){await dashboard(v);return;}
 if(state.page==='Pengaturan'){settings(v);return;}
 if(state.page==='Laporan'){await reports(v);return;}
 const table=tables[state.page];if(!table){v.innerHTML='<div class="card empty">Modul sedang disiapkan.</div>';return;}
 const result=await gas('list',{table,page:1,pageSize:50,search:state.search});
 renderTablePage(v,table,result);
 }catch(e){v.innerHTML=`<div class="card empty"><p>${esc(e.message)}</p><button class="btn secondary" onclick="loadPage()">Coba lagi</button></div>`;}
}
async function dashboard(v){
 const role=state.user.role;
 const specs=role==='SISWA'?[['Materi PJOK','Materials','▣'],['Tugas','Assignments','✎'],['Nilai','Grades','★']]:
 [['Peserta Didik','Students','♧'],['Materi','Materials','▣'],['Tugas','Assignments','✎'],['Presensi','Attendance','◷']];
 const results=await Promise.all(specs.map(async x=>{try{const r=await gas('list',{table:x[1],page:1,pageSize:1});return {...x,count:r.total};}catch(e){return {...x,count:'—'};}}));
 v.innerHTML=`<div class="content-grid stats">${results.map(x=>`<div class="card stat"><div><div class="muted">${x[0]}</div><div class="number">${x.count}</div><div class="muted" style="font-size:11px">Data terdaftar</div></div><div class="symbol">${x[2]}</div></div>`).join('')}</div><div class="section-head"><h2>Selamat datang, ${esc(state.user.fullName)}</h2><span class="pill">Sistem aktif</span></div><div class="content-grid two-col"><div class="card"><h3 style="margin-top:0">Aktivitas pembelajaran</h3><p class="muted">Gunakan navigasi untuk mengakses materi, tugas, evaluasi, presensi, dan laporan sesuai hak akses Anda.</p><div class="progress"><span style="width:100%"></span></div><p class="muted" style="font-size:11px">LMS PJOK Terintegrasi</p></div><div class="card"><h3 style="margin-top:0">Akses cepat</h3><div class="content-grid">${(roleMenus[role]||[]).filter(x=>x!=='Dashboard').slice(0,4).map(x=>`<button class="btn secondary" data-quick="${esc(x)}">${esc(x)} →</button>`).join('')}</div></div></div>`;
 v.querySelectorAll('[data-quick]').forEach(b=>b.onclick=()=>{state.page=b.dataset.quick;renderShell();});
}
const fields={
 Users:[['email','Email'],['password','Password awal (min. 10 karakter)'],['role','Role (ADMIN/GURU/SISWA/PENGAWAS)'],['fullName','Nama lengkap']],
 Students:[['userId','ID Pengguna'],['nis','NIS'],['classId','ID Kelas'],['fullName','Nama lengkap'],['gender','Jenis kelamin'],['status','Status']],
 Teachers:[['userId','ID Pengguna'],['employeeNo','NIP/NUPTK'],['fullName','Nama lengkap'],['subject','Mata pelajaran']],
 Questions:[['quizId','ID Kuis'],['type','Jenis (MCQ/TRUE_FALSE/SHORT)'],['question','Pertanyaan'],['options','Opsi (JSON)'],['answerKey','Kunci jawaban'],['explanation','Pembahasan'],['points','Bobot']],
 Curriculum:[['phase','Fase'],['grade','Kelas'],['element','Elemen'],['cp','Capaian Pembelajaran'],['tp','Tujuan Pembelajaran'],['atp','Alur Tujuan Pembelajaran'],['prota','Program Tahunan'],['promes','Program Semester']],
 Classes:[['name','Nama Kelas'],['grade','Tingkat'],['phase','Fase'],['academicYearId','ID Tahun Pelajaran'],['homeroomTeacherId','ID Wali Kelas']],
 Materials:[['title','Judul'],['description','Deskripsi'],['phase','Fase'],['grade','Kelas'],['semesterId','ID Semester'],['element','Elemen'],['topic','Topik'],['objectiveId','ID Tujuan'],['classId','ID Kelas'],['status','Status']],
 Modules:[['materialId','ID Materi'],['title','Judul Modul'],['content','Konten'],['contentType','Tipe Konten'],['sequence','Urutan']],
 Videos:[['materialId','ID Materi'],['title','Judul Video'],['url','URL Video'],['description','Deskripsi']],
 Assignments:[['materialId','ID Materi'],['classId','ID Kelas'],['title','Judul Tugas'],['instructions','Instruksi'],['dueAt','Tenggat (YYYY-MM-DD)'],['maxScore','Nilai Maksimum'],['status','Status']],
 Quizzes:[['materialId','ID Materi'],['classId','ID Kelas'],['title','Judul Kuis'],['durationMinutes','Durasi (menit)'],['status','Status']],
 Grades:[['studentId','ID Siswa'],['classId','ID Kelas'],['materialId','ID Materi'],['sourceType','Sumber'],['sourceId','ID Sumber'],['category','Kategori'],['score','Nilai'],['maxScore','Nilai Maksimum'],['feedback','Umpan Balik']],
 Attendance:[['classId','ID Kelas'],['studentId','ID Siswa'],['date','Tanggal'],['status','Status (Hadir/Izin/Sakit/Alpa)'],['note','Catatan']],
 References:[['title','Judul'],['type','Jenis'],['url','URL'],['description','Deskripsi'],['phase','Fase'],['topic','Topik']]
};
function renderTablePage(v,table,result){
 const cols=fields[table]||[['id','ID']];const canCreate=(state.user.role==='ADMIN'||(state.user.role==='GURU'&&!['Users','Students','Teachers','Classes'].includes(table)));
 v.innerHTML=`<div class="toolbar"><input class="search" id="searchBox" placeholder="Cari data..." value="${esc(state.search)}"><button class="btn secondary" id="searchBtn">Cari</button>${canCreate?'<button class="btn" id="addBtn">＋ Tambah data</button>':''}</div><div class="card" style="padding:0"><div class="table-wrap"><table><thead><tr>${cols.slice(0,5).map(c=>`<th>${esc(c[1])}</th>`).join('')}<th>Aksi</th></tr></thead><tbody>${result.items.map(row=>`<tr>${cols.slice(0,5).map(c=>`<td>${esc(row[c[0]])}</td>`).join('')}<td><button class="btn ghost" data-edit="${esc(row.id)}">Detail / Edit</button></td></tr>`).join('')||`<tr><td colspan="${Math.min(cols.length,5)+1}" class="empty">Belum ada data. Tambahkan data pertama.</td></tr>`}</tbody></table></div><div style="padding:13px 16px" class="muted">Menampilkan ${result.items.length} dari ${result.total} data · Halaman ${result.page}/${Math.max(result.pages,1)}</div></div>`;
 $('#searchBtn').onclick=()=>{state.search=$('#searchBox').value;loadPage();};$('#searchBox').onkeydown=e=>{if(e.key==='Enter')$('#searchBtn').click();};
 if($('#addBtn'))$('#addBtn').onclick=()=>openRecordModal(table,cols,null);
 v.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>openRecordModal(table,cols,result.items.find(x=>x.id===b.dataset.edit),true));
}
function openRecordModal(table,cols,row,edit=false){
 const modal=document.createElement('div');modal.className='modal-backdrop';modal.innerHTML=`<div class="modal"><div class="modal-head"><h3>${edit?'Detail / Edit':'Tambah'} ${esc(state.page)}</h3><button class="btn ghost" id="closeModal">✕</button></div><form id="recordForm"><div class="form-grid">${cols.map(c=>`<div class="field"><label>${esc(c[1])}</label><textarea name="${esc(c[0])}" rows="${c[0]==='description'||c[0]==='content'||c[0]==='instructions'||c[0]==='cp'||c[0]==='tp'?3:1}">${esc(row?.[c[0]]||'')}</textarea></div>`).join('')}</div><div style="display:flex;gap:9px;justify-content:flex-end"><button type="button" class="btn ghost" id="cancelModal">Batal</button><button class="btn" type="submit">Simpan</button></div><div id="formError" class="error"></div></form></div>`;
 document.body.append(modal);const close=()=>modal.remove();$('#closeModal').onclick=close;$('#cancelModal').onclick=close;
 $('#recordForm').onsubmit=async e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.target).entries());Object.keys(data).forEach(k=>{if(data[k]==='')delete data[k];});try{if(edit)await gas('update',{table,id:row.id,data});else await gas('create',{table,data});close();toast('Data berhasil disimpan.');loadPage();}catch(err){$('#formError').textContent=err.message;}};
}
async function reports(v){
 const data=await gas('report');v.innerHTML=`<div class="content-grid stats">${Object.entries(data).map(([k,a])=>`<div class="card"><div class="muted">${esc(k)}</div><div class="number">${a.length}</div><div class="muted">Rekaman</div></div>`).join('')}</div><div class="section-head"><h2>Ekspor data</h2></div><div class="card"><p class="muted">Ekspor tabel sebagai CSV yang dapat dibuka di Excel. PDF rekap nilai tersedia melalui menu ekspor.</p><div class="toolbar"><select id="exportTable" class="search">${Object.keys(data).map(k=>`<option>${k}</option>`).join('')}</select><button class="btn" id="csvBtn">Unduh CSV</button></div></div>`;
 $('#csvBtn').onclick=async()=>{try{const table=$('#exportTable').value;const b64=await gas('exportCsv',{table});downloadB64(b64,table+'.csv','text/csv');}catch(e){toast(e.message);}};
}
function downloadB64(b64,name,mime){const a=document.createElement('a');a.href=`data:${mime};base64,${b64}`;a.download=name;a.click();}
function settings(v){v.innerHTML=`<div class="card"><h3>Profil pengguna</h3><p>${esc(state.user.fullName)} · ${esc(state.user.email)}</p><span class="pill">${esc(state.user.role)}</span><hr style="border:0;border-top:1px solid var(--line);margin:20px 0"><h3>Keamanan akun</h3><form id="passForm"><div class="field"><label>Password lama</label><input name="oldPassword" type="password" required></div><div class="field"><label>Password baru (minimal 10 karakter)</label><input name="newPassword" type="password" minlength="10" required></div><button class="btn">Ubah password</button><div id="passMsg" class="error"></div></form></div>`;$('#passForm').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);try{await gas('changePassword',{oldPassword:f.get('oldPassword'),newPassword:f.get('newPassword')});$('#passMsg').textContent='Password berhasil diubah.';e.target.reset();}catch(err){$('#passMsg').textContent=err.message;}};}
async function logout(){try{await gas('logout');}catch(e){}sessionStorage.removeItem('lms_token');state.token='';state.user=null;loginView();}
async function start(){if(!state.token){loginView();return;}try{state.user=await gas('me');renderShell();}catch(e){sessionStorage.removeItem('lms_token');state.token='';loginView();}}
start();