const express = require('express');
const cors = require('cors');
const { LowSync, JSONFileSync } = require('lowdb');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static('public')); // 用于存放前端静态文件

// 数据库文件
const dbFile = path.join(__dirname, 'db.json');
const adapter = new JSONFileSync(dbFile);
const db = new LowSync(adapter);
db.read();

// 初始化数据结构
if (!db.data) {
  db.data = { guilds: {} };
  db.write();
}

// 获取或创建公会
app.get('/api/guild/:id', (req, res) => {
  const { id } = req.params;
  const guild = db.data.guilds[id];
  if (guild) {
    res.json(guild);
  } else {
    res.status(404).json({ error: 'Guild not found' });
  }
});

// 创建新公会
app.post('/api/guild', (req, res) => {
  const newId = uuidv4().slice(0, 8); // 短ID
  const defaultData = {
    flowerTypes: [
      { id: "f1", name: "玫瑰", imageUrl: "https://placehold.co/60x60/ffb7b7/ff4d4d?text=🌹", grade: "红花", score: 85 },
      { id: "f2", name: "向日葵", imageUrl: "https://placehold.co/60x60/f9e79f/f1c40f?text=🌻", grade: "普花", score: 60 },
      { id: "f3", name: "郁金香", imageUrl: "https://placehold.co/60x60/e8b4b4/d35400?text=🌷", grade: "橙花", score: 120 },
      { id: "f4", name: "百合", imageUrl: "https://placehold.co/60x60/f5c6a0/e67e22?text=🌸", grade: "红花", score: 92 }
    ],
    members: [
      { id: "m1", name: "园丁·小鹿", flowerIds: ["f1", "f2"] },
      { id: "m2", name: "花灵·莉莉安", flowerIds: ["f1", "f4", "f3"] },
      { id: "m3", name: "园艺·墨菲", flowerIds: ["f2", "f3"] },
      { id: "m4", name: "种花·阿桃", flowerIds: ["f4"] }
    ]
  };
  db.data.guilds[newId] = defaultData;
  db.write();
  res.json({ id: newId, data: defaultData });
});

// 更新公会数据
app.put('/api/guild/:id', (req, res) => {
  const { id } = req.params;
  const { flowerTypes, members } = req.body;
  if (!db.data.guilds[id]) {
    return res.status(404).json({ error: 'Guild not found' });
  }
  db.data.guilds[id] = { flowerTypes, members };
  db.write();
  res.json({ success: true });
});

// 启动服务器
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
});