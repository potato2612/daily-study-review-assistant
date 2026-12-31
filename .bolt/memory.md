# Project memory

## Product intent & audience

- 「每日学习复盘助手」：纯前端单页应用，用户每日记录学习内容、卡点与计划，并可调用 AI 生成结构化复盘。
- 目标用户：个人学习者，日常在手机与电脑间切换使用。
- 明确为纯前端：无后端，所有数据（表单输入、AI 复盘结果、历史记录、AI 配置）均存 localStorage，不上传服务器。

## Brand personality & voice

- 深色、极简、现代；界面文案为简体中文，语气简洁、工具化、无冗余。

## Visual design & UX direction

- 深色主题，现代极简风格；使用 Tailwind 类 + lucide-react 图标（符合模板约定）。
- 布局：顶部标题 + 当前日期（含星期）；主体为三项输入（今天学了什么 / 遇到什么困难·卡点 / 明天计划）。
- 设置入口为右上角齿轮图标弹窗：API Base URL（默认 DeepSeek，兼容 OpenAI 接口）、API Key（密码框，仅 localStorage 存储，绝不硬编码进代码）、模型名称（默认 deepseek-chat）。未填 Key 时齿轮变为黄色钥匙图标作提醒。
- 交互反馈：生成中按钮显示加载动画；未填 Key 明确提示；接口错误用红色提示条展示具体原因（Key 无效、地址错误、额度不足等）。
- 历史记录：时间倒序列表，单条可展开查看原始输入 + AI 复盘（今日收获 / 问题诊断 / 改进建议 / 明天可执行清单），可删除单条；生成失败的输入也保存并标注错误。
- 响应式：移动端加大输入框与按钮点击区域；设置弹窗手机端从底部弹出，桌面端居中。

## Decisions, constraints & rationale

- 技术栈：Vite + React + JSX + Tailwind + lucide-react；模块用 `@/` 路径别名；不额外安装 UI/图标库（见 `.bolt/prompt`）。
- 代码结构要求简单清晰，功能分文件组织。
- AI 调用为 OpenAI 兼容 `/chat/completions`，要求模型返回结构化复盘（收获 / 诊断 / 建议 / 可执行清单），前端解析展示。
- API Key 等敏感配置仅存 localStorage；记忆中不保存任何实际密钥、令牌或演示凭据。
- 即使 AI 生成失败，也保留用户输入以避免数据丢失——用户看重输入内容本身的价值。

## Open questions & assumptions

- 假设用户已拥有 DeepSeek 或其他 OpenAI 兼容服务的 Key。
- 未涉及：历史记录导出/搜索、编辑已保存记录、多语言——暂未提出，可能成为后续需求。
- 假设 localStorage 容量足够；未做数据清理策略。