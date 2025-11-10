// Core JS — Gerenciador de Jogos (localStorage demo)

(function(){
  // Utils
  const $ = id => document.getElementById(id);

  // If on biblioteca page, init library app
  if(location.pathname.endsWith('biblioteca.html')){
    const name = localStorage.getItem('gv_username');
    if(!name){ location.href = 'index.html'; return; }
    $('userGreeting').innerText = name;
    initLibrary();
  }

  // Library functions
  function initLibrary(){
    const addBtn = $('addGameBtn');
    const clearBtn = $('clearBtn');
    const gamesGrid = $('gamesGrid');
    const coverInput = $('gameCover');
    const nameInput = $('gameName');
    const statusInput = $('gameStatus');

    renderGames();

    addBtn.addEventListener('click', ()=>{
      const name = nameInput.value.trim();
      if(!name){ alert('Coloca o nome do jogo, vei.'); return; }

      // handle image file if present
      const file = coverInput.files[0];
      if(file){
        const reader = new FileReader();
        reader.onload = function(e){
          const dataUrl = e.target.result;
          saveGame({ title: name, cover: dataUrl, status: statusInput.value });
          nameInput.value=''; coverInput.value=''; statusInput.value='jogando';
          renderGames();
        };
        reader.readAsDataURL(file);
      } else {
        // fallback cover
        const fallback = 'data:image/svg+xml;utf8,' + encodeURIComponent(defaultCoverSVG(name));
        saveGame({ title: name, cover: fallback, status: statusInput.value });
        nameInput.value=''; statusInput.value='jogando';
        renderGames();
      }
    });

    clearBtn.addEventListener('click', ()=>{
      if(confirm('Limpar campos?')){
        nameInput.value=''; coverInput.value=''; statusInput.value='jogando';
      }
    });

    // Render function
    function renderGames(){
      const games = getGames();
      gamesGrid.innerHTML='';
      if(!games.length){
        gamesGrid.innerHTML = '<div class="card">Sua biblioteca está vazia. Adicione um jogo!</div>';
        return;
      }
      games.forEach((g, idx)=>{
        const el = document.createElement('div');
        el.className='game-card';
        el.innerHTML = `
          <img src="${g.cover}" alt="${escapeHtml(g.title)}">
          <div class="game-meta">
            <div class="game-title">${escapeHtml(g.title)}</div>
            <div class="tag">${escapeHtml(statusText(g.status))}</div>
          </div>
          <div style="margin-top:10px;display:flex;gap:8px;justify-content:flex-end">
            <button class="btn small" data-del="${idx}">Remover</button>
          </div>
        `;
        gamesGrid.appendChild(el);
      });

      // attach delete handlers
      document.querySelectorAll('[data-del]').forEach(btn=>{
        btn.addEventListener('click', ()=>{
          const idx = Number(btn.getAttribute('data-del'));
          if(confirm('Remover este jogo da biblioteca?')){
            removeGame(idx);
            renderGames();
          }
        });
      });
    }

    // helpers for storage
    function getGames(){ return JSON.parse(localStorage.getItem('gv_games') || '[]'); }
    function saveGame(game){
      const arr = getGames();
      arr.unshift(game); // latest first
      localStorage.setItem('gv_games', JSON.stringify(arr));
    }
    function removeGame(i){
      const arr = getGames();
      arr.splice(i,1);
      localStorage.setItem('gv_games', JSON.stringify(arr));
    }
  }

  // small helpers
  function escapeHtml(str){ return String(str).replace(/[&<>"']/g, function(m){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]; }); }
  function statusText(k){
    if(k==='jogando') return 'Jogando';
    if(k==='zerado') return 'Zerado';
    if(k==='quer') return 'Quero jogar';
    return k;
  }
  function defaultCoverSVG(title){
    const t = escapeHtml(title.slice(0,20));
    return `
      <svg xmlns='http://www.w3.org/2000/svg' width='400' height='220'>
        <rect width='100%' height='100%' fill='#15151a' />
        <text x='50%' y='50%' fill='#8a2be2' font-size='24' font-family='Arial' text-anchor='middle' dominant-baseline='middle'>${t}</text>
      </svg>
    `;
  }

})();
