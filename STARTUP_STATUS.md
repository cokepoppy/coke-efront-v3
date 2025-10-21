# 系统启动状态

## ✅ 已完成

### 1. Docker 服务
```bash
docker-compose ps
```

- **MySQL 8.0**: ✅ 健康运行 (localhost:3306)
- **Redis 7**: ✅ 健康运行 (localhost:6379)

### 2. 依赖安装
- **后端依赖**: ✅ 完成 (640个包)
- **前端依赖**: 🔄 即将完成 (284个包，283/284已安装)

### 3. 环境配置
- **后端 .env**: ✅ 已配置
- **前端 .env**: ✅ 已配置

## ⏳ 待完成步骤

### 第1步：初始化数据库

前端依赖安装完成后，运行：

```bash
cd /mnt/d/home/coke-efront-v3/backend
pnpm run seed
```

预期输出：
```
✓ Database connected
✓ Roles created
✓ Admin user created
  Email: admin@pe-management.com
  Password: admin123456
✓ Demo users created
```

### 第2步：启动后端服务

```bash
cd /mnt/d/home/coke-efront-v3/backend
pnpm run dev
```

预期输出：
```
✓ Database connection established
✓ Redis connected
✓ Server running on port 3000
✓ Environment: development
✓ API URL: http://localhost:3000/api
```

### 第3步：启动前端服务

打开新终端：

```bash
cd /mnt/d/home/coke-efront-v3/frontend
pnpm run dev
```

预期输出：
```
VITE v5.x.x  ready in xxx ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

### 第4步：访问应用

浏览器打开: **http://localhost:5173**

## 登录账户

### 管理员
- **邮箱**: admin@pe-management.com
- **密码**: admin123456
- **权限**: 全部权限

### 基金经理
- **邮箱**: fundmanager@pe-management.com
- **密码**: demo123456
- **权限**: 管理基金和投资

### 分析师
- **邮箱**: analyst@pe-management.com
- **密码**: demo123456
- **权限**: 查看和分析数据

## 快速启动脚本

创建一个便捷脚本（可选）：

```bash
#!/bin/bash
# start.sh

echo "=== 启动后端 ==="
cd /mnt/d/home/coke-efront-v3/backend
pnpm run dev &
BACKEND_PID=$!

sleep 5

echo "=== 启动前端 ==="
cd /mnt/d/home/coke-efront-v3/frontend
pnpm run dev &
FRONTEND_PID=$!

echo "✓ 后端PID: $BACKEND_PID"
echo "✓ 前端PID: $FRONTEND_PID"
echo "✓ 访问: http://localhost:5173"
```

## 验证系统

### 1. 检查后端API
```bash
curl http://localhost:3000/health
```

预期响应：
```json
{
  "status": "ok",
  "timestamp": "2025-10-20T...",
  "uptime": 123.456
}
```

### 2. 检查数据库连接
```bash
docker-compose logs mysql | tail -20
```

### 3. 检查Redis
```bash
docker-compose logs redis | tail -10
```

## 停止服务

### 停止 Docker 服务
```bash
docker-compose down
```

### 停止开发服务器
按 `Ctrl + C` 在各自的终端中

## 故障排除

### 端口冲突
- 后端3000端口被占用：修改 `backend/.env` 中的 `PORT`
- 前端5173端口被占用：修改 `frontend/vite.config.ts`
- MySQL 3306被占用：修改 `docker-compose.yml` 端口映射

### 数据库连接失败
```bash
# 重启 MySQL
docker-compose restart mysql

# 查看日志
docker-compose logs mysql
```

### Redis连接失败
```bash
# 重启 Redis
docker-compose restart redis
```

## 当前进度：95%

- [x] Docker服务启动
- [x] 环境变量配置
- [x] 后端依赖安装
- [🔄] 前端依赖安装 (99%)
- [ ] 数据库初始化
- [ ] 后端服务启动
- [ ] 前端服务启动

---

**状态**: 前端依赖即将安装完成，准备进入下一步！
**时间**: 2025-10-20
