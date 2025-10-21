# 快速启动指南

## 当前状态

✅ MySQL 和 Redis 已通过 Docker 启动并运行
✅ 后端和前端环境变量已配置
🔄 正在安装依赖包（由于网络原因可能需要较长时间）

## 已启动的服务

```bash
# 查看运行中的Docker服务
docker-compose ps

# 应该看到：
# pe-mysql - MySQL 8.0 (端口 3306)
# pe-redis - Redis 7 (端口 6379)
```

## 完整启动步骤

### 1. 安装依赖（当前正在进行）

后端依赖安装中...由于网络波动，可能需要 5-10 分钟。

完成后手动检查：
```bash
cd /mnt/d/home/coke-efront-v3/backend
pnpm install
```

前端依赖：
```bash
cd /mnt/d/home/coke-efront-v3/frontend
pnpm install
```

### 2. 初始化数据库

```bash
cd /mnt/d/home/coke-efront-v3/backend
pnpm run seed
```

这将创建：
- 角色（Administrator, Fund Manager, Analyst等）
- 演示用户账户

### 3. 启动后端服务

```bash
cd /mnt/d/home/coke-efront-v3/backend
pnpm run dev
```

后端将在 http://localhost:3000 启动

### 4. 启动前端服务

打开新终端：
```bash
cd /mnt/d/home/coke-efront-v3/frontend
pnpm run dev
```

前端将在 http://localhost:5173 启动

### 5. 访问应用

打开浏览器访问：http://localhost:5173

使用以下账户登录：
- **管理员**: admin@pe-management.com / admin123456
- **基金经理**: fundmanager@pe-management.com / demo123456
- **分析师**: analyst@pe-management.com / demo123456

## 常见问题

### 依赖安装很慢

由于网络原因，npm 包下载可能较慢。可以：

1. 使用国内镜像：
```bash
pnpm config set registry https://registry.npmmirror.com
```

2. 或者等待当前安装完成（会自动重试）

### 端口被占用

如果端口冲突：
- 后端端口：修改 `backend/.env` 中的 `PORT`
- 前端端口：修改 `frontend/vite.config.ts` 中的 `server.port`

### 数据库连接失败

检查 Docker 服务状态：
```bash
docker-compose ps
docker-compose logs mysql
```

重启服务：
```bash
docker-compose restart mysql redis
```

## 一键启动脚本（依赖安装完成后）

创建 `start.sh`:
```bash
#!/bin/bash

# 启动 MySQL 和 Redis
docker-compose up -d mysql redis

# 等待服务就绪
sleep 10

# 启动后端（后台）
cd backend && pnpm run dev &

# 等待后端启动
sleep 5

# 启动前端
cd ../frontend && pnpm run dev
```

## 当前进度

- [x] Docker 服务启动
- [x] 环境变量配置
- [ ] 依赖安装（进行中）
- [ ] 数据库初始化
- [ ] 后端启动
- [ ] 前端启动

---

等待依赖安装完成后，继续执行第 2 步开始！
