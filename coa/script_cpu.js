function parseInput() {
  const lines = document.getElementById("processData").value.trim().split("\n");
  return lines.map(line => {
    const [pid, arrival, burst] = line.split(",").map(x => x.trim());
    return { pid, arrival: +arrival, burst: +burst, remaining: +burst };
  });
}

function runScheduling() {
  const processes = parseInput();
  const algo = document.getElementById("algorithm").value;
  const quantum = parseInt(document.getElementById("quantum").value);
  let result = "";
  if (algo === "fcfs") result = fcfs(processes);
  else if (algo === "sjf") result = sjf(processes);
  else result = roundRobin(processes, quantum);
  document.getElementById("output").innerHTML = result;
}

function fcfs(processes) {
  processes.sort((a,b)=>a.arrival-b.arrival);
  let time=0, output="<h3>FCFS Scheduling</h3><pre>";
  for(const p of processes){
    if(time<p.arrival) time=p.arrival;
    const start=time;
    const finish=time+p.burst;
    const tat=finish-p.arrival;
    const wt=tat-p.burst;
    output+=`${p.pid}: Start=${start}, Finish=${finish}, TAT=${tat}, WT=${wt}\n`;
    time=finish;
  }
  return output+"</pre>";
}

function sjf(processes){
  let time=0, completed=0, output="<h3>SJF Scheduling</h3><pre>", n=processes.length;
  const done=new Set();
  while(completed<n){
    const available=processes.filter(p=>p.arrival<=time && !done.has(p.pid));
    if(available.length===0){time++;continue;}
    const shortest=available.reduce((a,b)=>a.burst<b.burst?a:b);
    done.add(shortest.pid);
    const start=time;
    const finish=time+shortest.burst;
    const tat=finish-shortest.arrival;
    const wt=tat-shortest.burst;
    output+=`${shortest.pid}: Start=${start}, Finish=${finish}, TAT=${tat}, WT=${wt}\n`;
    time=finish;completed++;
  }
  return output+"</pre>";
}

function roundRobin(processes, quantum){
  const queue=[...processes];let time=0,output="<h3>Round Robin Scheduling</h3><pre>";
  while(queue.length>0){
    const p=queue.shift();
    if(p.arrival>time) time=p.arrival;
    const exec=Math.min(p.remaining,quantum);
    const start=time;const finish=time+exec;time+=exec;p.remaining-=exec;
    output+=`${p.pid}: Ran ${exec} units (Start=${start}, Finish=${finish})\n`;
    if(p.remaining>0) queue.push(p);
  }
  return output+"</pre>";
}
