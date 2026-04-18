const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const si = require('systeminformation');
const cors = require('cors');
const { exec } = require('child_process');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const PORT = 3001;

// Helper to get static info only once
let staticInfo = null;

app.get('/api/specs', async (req, res) => {
  if (!staticInfo) {
    try {
      const [cpu, os, memLayout, diskLayout, graphics] = await Promise.all([
        si.cpu(),
        si.osInfo(),
        si.memLayout(),
        si.diskLayout(),
        si.graphics()
      ]);
      staticInfo = {
        cpu: {
          manufacturer: cpu.manufacturer,
          brand: cpu.brand,
          speed: cpu.speed,
          cores: cpu.cores,
          physicalCores: cpu.physicalCores
        },
        os: {
          platform: os.platform,
          distro: os.distro,
          release: os.release,
          arch: os.arch,
          hostname: os.hostname
        },
        memory: memLayout.map(m => ({ bank: m.bank, type: m.type, clockSpeed: m.clockSpeed })),
        disks: diskLayout.map(d => ({ device: d.device, type: d.type, name: d.name, size: d.size })),
        gpu: graphics.controllers.map(g => ({ vendor: g.vendor, model: g.model, vram: g.vram }))
      };
    } catch (e) {
      console.error(e);
      return res.status(500).json({ error: 'Failed to fetch static specs' });
    }
  }
  res.json(staticInfo);
});

// Endpoint to kill a process
app.post('/api/process/kill', (req, res) => {
  const { pid } = req.body;
  if (!pid) return res.status(400).json({ error: 'PID is required' });
  
  // Cross-platform kill command
  const command = process.platform === 'win32' 
    ? `taskkill /F /PID ${pid}` 
    : `kill -9 ${pid}`;

  exec(command, (error, stdout, stderr) => {
    if (error) {
      console.error(`Error killing process ${pid}:`, error);
      return res.status(500).json({ error: 'Failed to terminate process', details: stderr || error.message });
    }
    res.json({ success: true, message: `Process ${pid} terminated.` });
  });
});

// Real-time stats pushing
let interval;
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  if (!interval) {
    // Phase 1: Update interval to 1s
    interval = setInterval(async () => {
      try {
        const [cpuLoad, mem, netStats, fsSize, processes] = await Promise.all([
          si.currentLoad(),
          si.mem(),
          si.networkStats(),
          si.fsSize(),
          si.processes()
        ]);
        
        let rx_sec = 0;
        let tx_sec = 0;
        let rx_bytes = 0;
        let tx_bytes = 0;
        netStats.forEach(n => {
          if (n.operstate === 'up' || process.platform === 'win32') { // Windows often doesn't report operstate reliably
            rx_sec += n.rx_sec || 0;
            tx_sec += n.tx_sec || 0;
            rx_bytes += n.rx_bytes || 0;
            tx_bytes += n.tx_bytes || 0;
          }
        });

        const liveData = {
          cpu: {
            load: cpuLoad.currentLoad,
            coreLoad: cpuLoad.cpus.map(c => c.load)
          },
          memory: {
            total: mem.total,
            used: mem.used,
            active: mem.active,
            free: mem.free
          },
          network: {
            rx_sec,
            tx_sec,
            rx_bytes,
            tx_bytes
          },
          storage: fsSize.map(f => ({ fs: f.fs, size: f.size, used: f.used, use: f.use })),
          // Phase 2: Add processes
          processes: {
            all: processes.all,
            running: processes.running,
            list: processes.list.map(p => ({
              pid: p.pid,
              name: p.name,
              cpu: p.cpu,
              mem: p.mem,
              user: p.user,
              started: p.started
            }))
          }
        };

        io.emit('stats', liveData);
      } catch (err) {
        console.error('Error fetching live stats:', err);
      }
    }, 1000);
  }

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
    if (io.engine.clientsCount === 0 && interval) {
      clearInterval(interval);
      interval = null;
    }
  });
});

server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
