const fs = await import('node:fs/promises');
const path='/tmp/task-agent-runs/01a24c22-eb12-7d99-9537-97c1fc4f3507/project/dist/assets/index-BYpERyh3.js';
const data=await fs.readFile(path,'utf8');
process.stdout.write(data);
