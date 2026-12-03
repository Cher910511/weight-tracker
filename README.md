# 体重记录 · Weight Tracker

一个和朋友一起用的体重记录网页：登录后记录体重、看折线图、算 BMI、和上次记录对比。每人只能看到和修改自己的数据。

## 技术栈

- 前端：React + Vite + Recharts（图表）
- 后端 / 数据库 / 登录：Supabase
- 部署：Cloudflare Pages

## 上线前，在 Supabase 里做两件事（重要）

### 1. 建表 + 开启数据隔离

打开 Supabase 项目 → 左侧 `SQL Editor` → 粘贴下面这段 → 点 Run：

```sql
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nickname text,
  height_cm numeric,
  target_weight numeric,
  created_at timestamptz default now()
);

create table public.weight_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  record_date date not null,
  weight_kg numeric not null,
  note text,
  created_at timestamptz default now(),
  unique (user_id, record_date)
);

alter table public.profiles enable row level security;
alter table public.weight_records enable row level security;

create policy "本人管理自己档案" on public.profiles
  for all using (auth.uid() = id);

create policy "本人管理自己体重" on public.weight_records
  for all using (auth.uid() = user_id);
```

最后两行 policy 就是「每人只能看/改自己的数据」的关键。

### 2. 关闭邮箱确认（让朋友注册更省事，可选但推荐）

Supabase → `Authentication` → `Sign In / Providers` → `Email` → 把 `Confirm email` 关掉。

（不关的话，朋友注册后需要去邮箱点确认链接才能登录。）

## 本地运行

```bash
npm install
npm run dev
```

打开 http://localhost:5173

## 部署到 Cloudflare Pages

1. 把代码 push 到 GitHub（本仓库）
2. Cloudflare 后台 → Workers & Pages → Create → Pages → Connect to Git → 选这个仓库
3. 构建设置：
   - Build command：`npm run build`
   - Build output directory：`dist`
4. （可选）环境变量 `VITE_SUPABASE_URL`、`VITE_SUPABASE_ANON_KEY`
   —— 代码里已内置默认值，不填也能跑；填了会覆盖默认值。
5. 部署完成后，把链接分享给朋友即可。

## 使用说明

- 每人一天一条体重记录，重复记录同一天会自动覆盖。
- 「和上次对比」用的是最近两次记录，不要求严格相邻日期。
- BMI 按中国成人标准分类：<18.5 偏瘦 / 18.5–23.9 正常 / 24–27.9 超重 / ≥28 肥胖。
