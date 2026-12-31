# Daily Study Review Assistant

一个纯前端的“每日学习复盘助手”，接入 OpenAI 兼容 / DeepSeek API，根据当天学习情况生成结构化复盘。

## 在线体验
- 网站：https://daily-study-review-a-h6h2.bolt.host
- GitHub：https://github.com/potato2612

## 功能
- 输入今天学了什么、遇到的困难、明天计划
- 支持配置 OpenAI 兼容 API 的 Base URL、API Key 和模型名称
- 调用 DeepSeek / OpenAI 兼容接口生成结构化复盘：今日收获、问题诊断、改进建议、明天可执行清单
- 显示加载状态和清晰的错误提示
- 历史复盘记录保存在浏览器 localStorage，支持查看和删除

## 技术
- Bolt.new + React + Vite + Tailwind CSS
- DeepSeek / OpenAI 兼容 Chat Completions API
- localStorage 本地存储

## 安全说明
- API Key 由用户在页面中自行填写，只保存在本地浏览器 localStorage，未硬编码、未上传到代码仓库
- 这是纯前端演示版本；生产环境应使用后端或 Serverless 函数代理请求，避免密钥暴露

## 我理解了什么
- 如何通过 fetch 调用 OpenAI 兼容的 /chat/completions 接口
- 如何用提示词约束 AI 返回结构化复盘
- 如何用 localStorage 保存历史记录
- 如何处理 API 错误、加载状态和跨域问题
