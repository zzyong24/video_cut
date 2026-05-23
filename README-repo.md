# video_cut

口播视频自动剪辑工具

## 功能

- 本地 Whisper 转录（无需云服务，零成本）
- AI 自动识别口误：重复句、残句、卡顿词、重说纠正
- 自动标记静音段（≥0.2s）
- 网页审核，勾选删除项
- ffmpeg 精确剪辑，帧级精度

## 快速开始

```bash
# 克隆
git clone https://github.com/zzyong24/video_cut.git
cd video_cut/videocut_剪口播

# 查看完整文档
cat README.md
```

## 工作流程

```
原片视频 → 音频提取 → 本地转录 → 生成字幕 → AI分析口误 → 网页审核 → 精确剪辑
```

## 依赖

- ffmpeg
- faster-whisper (`pip install faster-whisper`)
- Node.js