const DB_NAME = 'senda-library';
const STORE = 'tracks';
const audio = document.getElementById('audio');
const content = document.getElementById('content');
let db;
let tracks = [];
let queue = [];
let currentId = null;
let currentObjectUrl = null;
let currentView = 'home';
let searchTerm = '';
let shuffle = false;
let repeat = false;

const openDb = () => new Promise((resolve, reject) => {
  const request = indexedDB.open(DB_NAME, 1);
  request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: 'id' });
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});
const allTracks = () => new Promise((resolve, reject) => {
  const request = db.transaction(STORE).objectStore(STORE).getAll();
  request.onsuccess = () => resolve(request.result.sort((a,b) => a.title.localeCompare(b.title, 'es')));
  request.onerror = () => reject(request.error);
});
const saveTrack = track => new Promise((resolve, reject) => {
  const request = db.transaction(STORE, 'readwrite').objectStore(STORE).put(track);
  request.onsuccess = () => resolve(); request.onerror = () => reject(request.error);
});
const removeTrack = id => new Promise((resolve, reject) => {
  const request = db.transaction(STORE, 'readwrite').objectStore(STORE).delete(id);
  request.onsuccess = () => resolve(); request.onerror = () => reject(request.error);
});
const favorites = () => {
  try {
    const value = JSON.parse(localStorage.getItem('senda-favorites') || '[]');
    return Array.isArray(value) ? value.filter(id => typeof id === 'string') : [];
  } catch { return []; }
};
const setFavorites = list => localStorage.setItem('senda-favorites', JSON.stringify(list));
const safe = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const fmt = seconds => Number.isFinite(seconds) ? `${Math.floor(seconds/60)}:${String(Math.floor(seconds%60)).padStart(2,'0')}` : '0:00';
const newId = () => globalThis.crypto?.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

function emptyState(title, detail, action = true) {
  return `<div class="empty-state"><div class="empty-icon">♫</div><div><strong>${title}</strong><p>${detail}</p>${action ? '<button class="text-button import-inline">AÑADIR ARCHIVOS ＋</button>' : ''}</div></div>`;
}
function header(title, action = 'home') {
  return `<div class="library-head"><h1>${title}</h1><button class="primary-button import-inline">＋ Añadir música</button></div>`;
}
function trackRows(list) {
  if (!list.length) return emptyState('Tu biblioteca está lista para sonar', 'Añade archivos de audio desde tu iPhone o computadora para empezar.');
  const liked = favorites();
  return `<div class="track-list">${list.map((track, index) => `<div class="track-row ${track.id === currentId ? 'current' : ''}" data-id="${safe(track.id)}"><span class="track-number">${index+1}</span><button class="row-play" data-play="${safe(track.id)}" aria-label="Reproducir ${safe(track.title)}">▶</button><div class="row-info"><div class="row-art">♪</div><div class="row-text"><strong>${safe(track.title)}</strong><span>${safe(track.artist || 'Archivo local')}</span></div></div><span class="row-album">${safe(track.album || 'En este dispositivo')}</span><span class="row-time">${fmt(track.duration)}</span><button class="row-like ${liked.includes(track.id) ? 'liked' : ''}" data-like="${safe(track.id)}" aria-label="Me gusta">${liked.includes(track.id) ? '♥' : '♡'}</button></div>`).join('')}</div>`;
}
function render() {
  document.querySelectorAll('[data-view]').forEach(button => button.classList.toggle('active', button.dataset.view === currentView));
  if (currentView === 'home') {
    const favoritesList = tracks.filter(track => favorites().includes(track.id));
    content.innerHTML = `<h1 class="greeting">JOTSOUND <span>/ 01</span></h1><div class="welcome-card"><div><p class="eyebrow">REPRODUCTOR DE AUDIO LOCAL</p><h2>Tu música. Sin ruido.</h2><p>Importa tus archivos y arma tu colección en este dispositivo.</p></div><button class="primary-button import-inline">＋ Añadir música</button></div><div class="section-heading"><h2>Tu colección</h2><button class="text-button" data-view="library">VER TODO →</button></div><div class="quick-grid"><button class="quick-card" data-view="favorites"><span class="heart-tile">♥</span><span>Me gusta <small>· ${favoritesList.length}</small></span></button><button class="quick-card" data-view="library"><span class="heart-tile">♫</span><span>Toda tu música <small>· ${tracks.length}</small></span></button></div><div class="section-heading"><h2>Añadidas recientemente</h2></div>${trackRows(tracks.slice().sort((a,b) => b.added-a.added).slice(0,5))}`;
  } else if (currentView === 'library') {
    content.innerHTML = `${header('Tu biblioteca')}<div class="filter-tabs"><button class="filter-tab selected">Canciones</button><button class="filter-tab" data-view="favorites">Me gusta</button></div>${trackRows(tracks)}`;
  } else if (currentView === 'favorites') {
    content.innerHTML = `${header('Me gusta')}<div class="filter-tabs"><button class="filter-tab selected">Canciones</button></div>${trackRows(tracks.filter(track => favorites().includes(track.id)))}`;
  } else {
    const genres = ['Tu música local','Ambiente','Para concentrarse','Descubrimientos'];
    const results = tracks.filter(track => `${track.title} ${track.artist || ''} ${track.album || ''}`.toLowerCase().includes(searchTerm.toLowerCase()));
    content.innerHTML = `<div class="search-head"><h1>Buscar</h1></div><label class="search-box"><span>⌕</span><input id="searchInput" type="search" placeholder="¿Qué quieres escuchar?" value="${safe(searchTerm)}" autocomplete="off"></label>${searchTerm ? `<div class="section-heading"><h2>En tu biblioteca</h2></div>${results.length ? trackRows(results) : emptyState('No encontramos esa canción', 'Prueba con otro título o artista.', false)}` : `<div class="section-heading"><h2>Explora tu colección</h2></div><div class="search-grid">${genres.map(genre => `<button class="genre-card" data-view="library">${genre}</button>`).join('')}</div><div class="section-heading"><h2>Tu música</h2></div>${tracks.length ? trackRows(tracks.slice(0,4)) : emptyState('Busca en tu propia música', 'Importa tus archivos y aparecerán aquí.')}`}`;
    const input = document.getElementById('searchInput');
    input.addEventListener('input', event => { searchTerm = event.target.value; const pos = event.target.selectionStart; render(); const next = document.getElementById('searchInput'); next.focus(); next.setSelectionRange(pos,pos); });
  }
}
function go(view) { currentView = view; render(); document.querySelector('.main-area').scrollTo({top:0,behavior:'smooth'}); }
function activeTrack() { return tracks.find(track => track.id === currentId); }
function updatePlayer() {
  const track = activeTrack();
  document.getElementById('nowTitle').textContent = track?.title || 'Elige tu primer tema';
  document.getElementById('nowArtist').textContent = track?.artist || (track ? 'Archivo local' : 'Tu biblioteca empieza aquí');
  document.getElementById('nowLike').disabled = !track;
  const liked = track && favorites().includes(track.id);
  document.getElementById('nowLike').textContent = liked ? '♥' : '♡';
  document.getElementById('nowLike').classList.toggle('liked', Boolean(liked));
  document.getElementById('playButton').textContent = audio.paused ? '▶' : 'Ⅱ';
  document.getElementById('playButton').setAttribute('aria-label', audio.paused ? 'Reproducir' : 'Pausar');
  if ('mediaSession' in navigator && track) {
    navigator.mediaSession.metadata = new MediaMetadata({ title: track.title, artist: track.artist || 'Archivo local', album: track.album || 'JOTSOUND' });
    navigator.mediaSession.setActionHandler('play', () => audio.play());
    navigator.mediaSession.setActionHandler('pause', () => audio.pause());
    navigator.mediaSession.setActionHandler('previoustrack', previous);
    navigator.mediaSession.setActionHandler('nexttrack', next);
  }
}
async function playTrack(id) {
  const track = tracks.find(item => item.id === id); if (!track) return;
  currentId = id; queue = tracks.map(item => item.id);
  if (currentObjectUrl) URL.revokeObjectURL(currentObjectUrl);
  currentObjectUrl = URL.createObjectURL(track.file); audio.src = currentObjectUrl;
  updatePlayer(); render();
  try { await audio.play(); } catch (error) { console.warn('La reproducción requiere una interacción del usuario.', error); }
}
function next() {
  if (!queue.length) queue = tracks.map(track => track.id);
  if (shuffle) { const choices = queue.filter(id => id !== currentId); if (!choices.length) return; playTrack(choices[Math.floor(Math.random()*choices.length)]); return; }
  const index = queue.indexOf(currentId); if (index < queue.length-1) playTrack(queue[index+1]); else if (repeat && queue.length) playTrack(queue[0]);
}
function previous() { if (audio.currentTime > 3) { audio.currentTime=0; return; } const index=queue.indexOf(currentId); if(index>0) playTrack(queue[index-1]); }
async function importFiles(files) {
  for (const file of [...files].filter(file => file.type.startsWith('audio/') || /\.(mp3|m4a|aac|wav|flac|ogg|opus)$/i.test(file.name))) {
    const title = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g,' ').trim();
    const track = { id: newId(), title, artist: '', album: '', duration: 0, file, added: Date.now() };
    await saveTrack(track);
    const temp = new Audio(); temp.preload='metadata'; temp.src=URL.createObjectURL(file);
    temp.onloadedmetadata = async () => { track.duration = temp.duration; await saveTrack(track); const inMemory = tracks.find(item => item.id === track.id); if (inMemory) inMemory.duration = track.duration; if (currentView === 'library' || currentView === 'home') render(); URL.revokeObjectURL(temp.src); };
    temp.onerror = () => URL.revokeObjectURL(temp.src);
  }
  tracks = await allTracks(); render();
}
function toggleFavorite(id) { const list=favorites(); setFavorites(list.includes(id) ? list.filter(item=>item!==id) : [...list,id]); render(); updatePlayer(); }

document.addEventListener('click', async event => {
  const view = event.target.closest('[data-view]'); if (view) { go(view.dataset.view); return; }
  if (event.target.closest('.import-inline') || event.target.closest('#sideImport')) document.getElementById('filePicker').click();
  const play = event.target.closest('[data-play]'); if (play) playTrack(play.dataset.play);
  const row = event.target.closest('.track-row'); if (row && !event.target.closest('button')) playTrack(row.dataset.id);
  const like = event.target.closest('[data-like]'); if (like) toggleFavorite(like.dataset.like);
  if (event.target.closest('#nowLike') && currentId) toggleFavorite(currentId);
  if (event.target.closest('#playButton') && currentId) { if (audio.paused) audio.play(); else audio.pause(); }
  if (event.target.closest('#nextButton')) next();
  if (event.target.closest('#previousButton')) previous();
  if (event.target.closest('#shuffleButton')) { shuffle=!shuffle; event.target.closest('#shuffleButton').classList.toggle('active',shuffle); }
  if (event.target.closest('#repeatButton')) { repeat=!repeat; event.target.closest('#repeatButton').classList.toggle('active',repeat); }
  if (event.target.closest('#goBack')) go('home');
  if (event.target.closest('#goForward')) go('library');
});
document.getElementById('filePicker').addEventListener('change', async event => { await importFiles(event.target.files); event.target.value=''; });
document.getElementById('seekBar').addEventListener('input', event => { if (audio.duration) audio.currentTime=audio.duration*event.target.value/1000; });
document.getElementById('volumeBar').addEventListener('input', event => { audio.volume=Number(event.target.value); });
audio.addEventListener('timeupdate', () => { document.getElementById('currentTime').textContent=fmt(audio.currentTime); document.getElementById('seekBar').value=audio.duration ? audio.currentTime/audio.duration*1000 : 0; });
audio.addEventListener('loadedmetadata', () => { document.getElementById('duration').textContent=fmt(audio.duration); });
audio.addEventListener('play', updatePlayer); audio.addEventListener('pause', updatePlayer); audio.addEventListener('ended', () => repeat ? (audio.currentTime=0,audio.play()) : next());

(async () => {
  try { db = await openDb(); tracks = await allTracks(); }
  catch (error) { console.error(error); content.innerHTML = emptyState('No se pudo abrir tu biblioteca', 'Revisa la configuración de almacenamiento de este navegador.'); }
  audio.volume = .8; render(); updatePlayer();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('./sw.js').catch(console.warn);
})();

