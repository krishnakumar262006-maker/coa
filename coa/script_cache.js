function parseRefs() {
  const refs = document.getElementById("refs").value.trim().split(/[\s,]+/).map(Number);
  const size = parseInt(document.getElementById("size").value);
  return { refs, size };
}

function runCache(type) {
  const { refs, size } = parseRefs();
  if (!refs.length || !size) {
    alert("Please enter reference string and cache size");
    return;
  }
  let result = "";
  if (type === "lru") result = lru(refs, size);
  else if (type === "fifo") result = fifo(refs, size);
  else result = optimal(refs, size);
  document.getElementById("output").innerHTML = result;
}

function fifo(refs, size) {
  let cache = [], hits = 0, output = "<h3>FIFO Result</h3><pre>";
  for (let i = 0; i < refs.length; i++) {
    if (cache.includes(refs[i])) hits++;
    else {
      if (cache.length >= size) cache.shift();
      cache.push(refs[i]);
    }
    output += `Step ${i + 1}: [${cache.join(", ")}]\n`;
  }
  output += `\nHits: ${hits}, Misses: ${refs.length - hits}</pre>`;
  return output;
}

function lru(refs, size) {
  let cache = [], hits = 0, recent = new Map(), output = "<h3>LRU Result</h3><pre>";
  for (let i = 0; i < refs.length; i++) {
    if (cache.includes(refs[i])) hits++;
    else {
      if (cache.length >= size) {
        let lruPage = [...recent.entries()].sort((a,b)=>a[1]-b[1])[0][0];
        cache.splice(cache.indexOf(lruPage), 1);
      }
      cache.push(refs[i]);
    }
    recent.set(refs[i], i);
    output += `Step ${i + 1}: [${cache.join(", ")}]\n`;
  }
  output += `\nHits: ${hits}, Misses: ${refs.length - hits}</pre>`;
  return output;
}

function optimal(refs, size) {
  let cache = [], hits = 0, output = "<h3>Optimal Result</h3><pre>";
  for (let i = 0; i < refs.length; i++) {
    if (cache.includes(refs[i])) hits++;
    else {
      if (cache.length >= size) {
        let futureUse = cache.map(x => refs.slice(i + 1).indexOf(x));
        let replaceIndex = futureUse.indexOf(-1);
        if (replaceIndex === -1)
          replaceIndex = futureUse.indexOf(Math.max(...futureUse));
        cache[replaceIndex] = refs[i];
      } else cache.push(refs[i]);
    }
    output += `Step ${i + 1}: [${cache.join(", ")}]\n`;
  }
  output += `\nHits: ${hits}, Misses: ${refs.length - hits}</pre>`;
  return output;
}
