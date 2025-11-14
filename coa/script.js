// Page Replacement Simulator (LRU, FIFO, Optimal)
// Parses input, runs algorithm, and renders detailed step-by-step table.

function parseRefString(s) {
  if (!s) return [];
  return s.split(/[\s,]+/).filter(x=>x.trim()!=='').map(x=>isNaN(Number(x))?x.trim():Number(x));
}

function runFIFO(refs, framesCount) {
  const frames = [];
  const table = [];
  let hits=0, misses=0;
  let pointer = 0; // FIFO pointer
  for (let i=0;i<refs.length;i++){
    const page = refs[i];
    const row = {page, frames: frames.slice(), action: null};
    if (frames.includes(page)) {
      hits++; row.action = 'hit';
    } else {
      misses++;
      if (frames.length < framesCount) {
        frames.push(page);
      } else {
        frames[pointer] = page;
        pointer = (pointer+1)%framesCount;
      }
      row.action = 'miss';
    }
    row.frames = frames.slice();
    table.push(row);
  }
  return {table, hits, misses};
}

function runLRU(refs, framesCount) {
  const frames = [];
  const table = [];
  let hits=0, misses=0;
  // we'll track recency order: array where last element is most recently used
  for (let i=0;i<refs.length;i++){
    const page = refs[i];
    const row = {page, frames: frames.slice(), action: null};
    const idx = frames.indexOf(page);
    if (idx !== -1) {
      hits++; row.action='hit';
      // move to most recent: remove and push
      frames.splice(idx,1);
      frames.push(page);
    } else {
      misses++;
      if (frames.length < framesCount) {
        frames.push(page);
      } else {
        // remove least recently used: frames[0]
        frames.shift();
        frames.push(page);
      }
      row.action='miss';
    }
    row.frames = frames.slice();
    table.push(row);
  }
  // Note: frames array ordered from least recent (0) to most recent (end)
  // For display consistency with FIFO we will reverse so that index 0 is top frame
  // But we will handle display in renderer.
  return {table, hits, misses};
}

function runOPT(refs, framesCount) {
  const frames = [];
  const table = [];
  let hits=0, misses=0;
  for (let i=0;i<refs.length;i++){
    const page = refs[i];
    const row = {page, frames: frames.slice(), action: null};
    if (frames.includes(page)) {
      hits++; row.action='hit';
    } else {
      misses++;
      if (frames.length < framesCount) {
        frames.push(page);
      } else {
        // choose page with farthest next use (or not used again)
        let replaceIndex = -1;
        let farthest = -1;
        for (let j=0;j<frames.length;j++){
          const f = frames[j];
          let foundAt = refs.slice(i+1).indexOf(f);
          if (foundAt === -1) {
            replaceIndex = j; break;
          } else {
            if (foundAt > farthest) {
              farthest = foundAt;
              replaceIndex = j;
            }
          }
        }
        frames[replaceIndex] = page;
      }
      row.action='miss';
    }
    row.frames = frames.slice();
    table.push(row);
  }
  return {table, hits, misses};
}

function renderResult(res, framesCount, algo) {
  const tableWrap = document.getElementById('tableWrap');
  const stats = document.getElementById('stats');
  tableWrap.innerHTML = '';
  stats.innerHTML = '';

  const tbl = document.createElement('table');
  tbl.className = 'sim-table';
  // header: first column = step, then framesCount columns, then action/remark
  const thead = document.createElement('thead');
  const hrow = document.createElement('tr');
  hrow.appendChild(cell('Step','th'));
  for (let i=0;i<framesCount;i++){
    hrow.appendChild(cell('Frame '+(i+1),'th'));
  }
  hrow.appendChild(cell('Action','th'));
  thead.appendChild(hrow);
  tbl.appendChild(thead);

  const tbody = document.createElement('tbody');

  // For LRU we stored frames with recency order (LRU at 0). For consistent display we will show frames top-down:
  // For FIFO/OPT we show in array order where index 0 is first frame.

  for (let i=0;i<res.table.length;i++){
    const row = res.table[i];
    const tr = document.createElement('tr');
    tr.appendChild(cell(String(i+1)));
    // prepare display frames for this step
    let dispFrames = row.frames.slice();

    // For LRU algorithm, frames are ordered from least recent (0) to most recent (end).
    // To visually show top frame as index 0, we reverse so most recent appears at bottom.
    if (algo === 'LRU') {
      // we want stable number of framesCount; row.frames may be shorter
      while (dispFrames.length < framesCount) dispFrames.unshift('');
      dispFrames = dispFrames.slice(-framesCount);
      // show from top to bottom: most recent at bottom -> reverse
      dispFrames = dispFrames.slice().reverse();
    } else {
      while (dispFrames.length < framesCount) dispFrames.push('');
    }

    for (let j=0;j<framesCount;j++){
      const val = (dispFrames[j] === undefined || dispFrames[j] === null) ? '' : String(dispFrames[j]);
      const td = cell(val,'td','frame-cell');
      tr.appendChild(td);
    }

    const actionTd = cell(row.action.toUpperCase(),'td');
    actionTd.className = row.action === 'hit' ? 'hit' : 'miss';
    tr.appendChild(actionTd);
    tbody.appendChild(tr);
  }

  tbl.appendChild(tbody);
  tableWrap.appendChild(tbl);

  // stats
  const hits = res.hits;
  const misses = res.misses;
  const total = hits + misses;
  const hitRate = total ? ((hits/total)*100).toFixed(2) : '0.00';
  const missRate = total ? ((misses/total)*100).toFixed(2) : '0.00';

  stats.innerHTML = `<div class="stats">
    <strong>Algorithm:</strong> ${algo} &nbsp; | &nbsp;
    <strong>Frames:</strong> ${framesCount} &nbsp; | &nbsp;
    <strong>Total refs:</strong> ${total} <br>
    <strong>Hits:</strong> ${hits} &nbsp; | &nbsp; <strong>Misses:</strong> ${misses} <br>
    <strong>Hit rate:</strong> ${hitRate}% &nbsp; | &nbsp; <strong>Miss rate:</strong> ${missRate}%
  </div>`;
}

function cell(text, tag='td', className='') {
  const el = document.createElement(tag);
  el.textContent = text;
  if (className) el.className = className;
  return el;
}

document.getElementById('simForm').addEventListener('submit', (e)=>{
  e.preventDefault();
  const refString = document.getElementById('refString').value;
  const frames = Math.max(1, parseInt(document.getElementById('frames').value || '1',10));
  const algo = document.getElementById('algo').value;
  const refs = parseRefString(refString);
  if (refs.length === 0) {
    alert('Please enter a reference string.');
    return;
  }
  let res;
  if (algo === 'FIFO') res = runFIFO(refs, frames);
  else if (algo === 'LRU') res = runLRU(refs, frames);
  else res = runOPT(refs, frames);
  document.getElementById('results').style.display = 'block';
  renderResult(res, frames, algo);
});

document.getElementById('clearBtn').addEventListener('click', ()=>{
  document.getElementById('refString').value = '';
  document.getElementById('frames').value = '3';
  document.getElementById('results').style.display = 'none';
  document.getElementById('tableWrap').innerHTML = '';
  document.getElementById('stats').innerHTML = '';
});
