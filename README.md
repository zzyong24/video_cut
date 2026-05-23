# videocut:剪口播

口播视频转录和口误识别。生成审查稿和删除任务清单。

## 功能

- 本地 faster-whisper 转录（无需云服务）
- AI 自动识别口误：重复句、残句、卡顿词、重说纠正
- 自动标记静音段（≥0.2s）
- 网页审核，勾选删除项
- ffmpeg 精确剪辑

## 快速开始

```bash
# 1. 创建输出目录
VIDEO_PATH="/path/to/video.mp4"
VIDEO_NAME=$(basename "$VIDEO_PATH" .mp4)
DATE=$(date +%Y-%m-%d)
BASE_DIR="output/${DATE}_${VIDEO_NAME}/剪口播"
mkdir -p "$BASE_DIR/1_转录" "$BASE_DIR/2_分析" "$BASE_DIR/3_审核"
cd "$BASE_DIR"

# 2. 提取音频
ffmpeg -i "file:$VIDEO_PATH" -vn -acodec pcm_s16le -ar 16000 -ac 1 -y audio.wav

# 3. 转录
python3 -c "
from faster_whisper import WhisperModel
model = WhisperModel('small', device='cpu', compute_type='int8')
segments, info = model.transcribe('audio.wav', word_timestamps=True)
words_data = []
for seg in list(segments):
    if seg.words:
        for w in seg.words:
            words_data.append({'text': w.word, 'start': w.start, 'end': w.end})
import json
with open('faster_whisper_result.json', 'w', encoding='utf-8') as f:
    json.dump(words_data, f, ensure_ascii=False, indent=2)
"

# 4. 生成字幕
node <skill_dir>/scripts/generate_subtitles_from_faster.js faster_whisper_result.json

# 5. 启动审核
cd 3_审核
node <skill_dir>/scripts/generate_review.js ../1_转录/subtitles_words.json ../2_分析/auto_selected.json "$VIDEO_PATH"
node <skill_dir>/scripts/review_server.js 8899 "$VIDEO_PATH"
# 打开 http://localhost:8899
```

## 依赖

- ffmpeg
- faster-whisper (`pip install faster-whisper`)
- Node.js (用于生成字幕和审核网页)