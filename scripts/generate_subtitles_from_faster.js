#!/usr/bin/env node
/**
 * 从 faster-whisper 结果生成字级别字幕
 *
 * 用法: node generate_subtitles_from_faster.js <faster_whisper_result.json>
 * 输出: subtitles_words.json
 */

const fs = require('fs');

const resultFile = process.argv[2] || 'faster_whisper_result.json';

if (!fs.existsSync(resultFile)) {
  console.error('❌ 找不到文件:', resultFile);
  process.exit(1);
}

const result = JSON.parse(fs.readFileSync(resultFile, 'utf8'));

// faster-whisper 格式: [{"text": "word", "start": 0.12, "end": 0.20}, ...]
const allWords = result.map(w => ({
  text: w.text,
  start: w.start,
  end: w.end
}));

console.log('原始词数:', allWords.length);

// 添加空白标记（>0.5秒的静音按1秒拆分，便于精细控制）
const wordsWithGaps = [];
let lastEnd = 0;

for (const word of allWords) {
  const gapDuration = word.start - lastEnd;

  if (gapDuration > 0.1) {
    if (gapDuration > 0.5) {
      // 如果静音 >0.5秒，按1秒拆分
      let gapStart = lastEnd;
      while (gapStart < word.start) {
        const gapEnd = Math.min(gapStart + 1, word.start);
        wordsWithGaps.push({
          text: '',
          start: Math.round(gapStart * 100) / 100,
          end: Math.round(gapEnd * 100) / 100,
          isGap: true
        });
        gapStart = gapEnd;
      }
    } else {
      // <1秒的静音保持原样
      wordsWithGaps.push({
        text: '',
        start: Math.round(lastEnd * 100) / 100,
        end: Math.round(word.start * 100) / 100,
        isGap: true
      });
    }
  }

  wordsWithGaps.push({
    text: word.text,
    start: word.start,
    end: word.end,
    isGap: false
  });
  lastEnd = word.end;
}

const gaps = wordsWithGaps.filter(w => w.isGap);
console.log('总元素数:', wordsWithGaps.length);
console.log('空白段数:', gaps.length);

fs.writeFileSync('subtitles_words.json', JSON.stringify(wordsWithGaps, null, 2));
console.log('✅ 已保存 subtitles_words.json');