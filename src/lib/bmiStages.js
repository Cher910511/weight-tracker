// BMI 阶段（6 段）：所有角色共用同一套区间和吐槽文案，只换图片和称号
import dragonStage1 from '../assets/dragon/stage-1.jpg'
import dragonStage2 from '../assets/dragon/stage-2.jpg'
import dragonStage3 from '../assets/dragon/stage-3.jpg'
import dragonStage4 from '../assets/dragon/stage-4.jpg'
import dragonStage5 from '../assets/dragon/stage-5.jpg'
import dragonStage6 from '../assets/dragon/stage-6.jpg'
import eggStage1 from '../assets/egg/stage-1.jpg'
import eggStage2 from '../assets/egg/stage-2.jpg'
import eggStage3 from '../assets/egg/stage-3.jpg'
import eggStage4 from '../assets/egg/stage-4.jpg'
import eggStage5 from '../assets/egg/stage-5.jpg'
import eggStage6 from '../assets/egg/stage-6.jpg'
export const STAGES = [
  { min: 0, max: 18.5, caption: '风一吹就跑，快多吃两口！' },
  { min: 18.5, max: 24, caption: '标准身材，继续保持！' },
  { min: 24, max: 27, caption: '裤腰带开始有点紧了…' },
  { min: 27, max: 30, caption: '肚子已经藏不住了，还在吃？' },
  { min: 30, max: 35, caption: '已经彻底躺平，快乐就完事了' },
  { min: 35, max: Infinity, caption: '圆得发光，人间传说' },
]

// 指针显示范围（低于/高于就顶到边上）
export const BMI_MIN = 14
export const BMI_MAX = 45

// 各角色每阶段的称号（奶龙排第一，作为默认角色）
export const CHARACTERS = [
  { id: 'dragon', name: '奶龙族', emoji: '🐲', names: ['瘦龙', '标准龙', '微胖龙', '胖龙', '球龙', '传说球龙'] },
  { id: 'egg', name: '蛋蛋族', emoji: '🥚', names: ['瘦蛋', '匀称蛋', '微胖蛋', '胖蛋', '球蛋', '传说球神'] },
  { id: 'rabbit', name: '兔兔族', emoji: '🐰', names: ['瘦兔', '标准兔', '微胖兔', '胖兔', '球兔', '传说球兔'] },
]

// AI 生成图就位的角色。其他角色还是占位图，图好了照同样方式加进来
const REAL_IMAGES = {
  dragon: [dragonStage1, dragonStage2, dragonStage3, dragonStage4, dragonStage5, dragonStage6],
  egg: [eggStage1, eggStage2, eggStage3, eggStage4, eggStage5, eggStage6],
}

export function stageIndex(bmi) {
  if (bmi == null) return -1
  for (let i = 0; i < STAGES.length; i++) {
    if (bmi < STAGES[i].max) return i
  }
  return STAGES.length - 1
}

// 指针位置（%）：把 BMI 所在区间的进度映射到该区间等宽的分段里
export function bmiPercent(bmi) {
  if (bmi == null) return 0
  const i = Math.min(stageIndex(bmi), STAGES.length - 1)
  const s = STAGES[i]
  const lo = Math.max(s.min, BMI_MIN)
  const hi = Math.min(s.max, BMI_MAX)
  const t = Math.min(Math.max((bmi - lo) / (hi - lo), 0), 1)
  return ((i + t) / STAGES.length) * 100
}

// ---------- 占位图（SVG 手绘风）----------
// 等 AI 生成图就位后，把每个角色的 images 换成真实图片即可（这里留了统一的替换入口）

const CHAR_COLORS = {
  egg: { body: '#fffdf2', line: '#5c1140', cheek: '#ffb7cf' },
  dragon: { body: '#8fe08c', line: '#1c5c26', cheek: '#ffd2d2' },
  rabbit: { body: '#fdeaf3', line: '#8a3a5c', cheek: '#ff9ec0' },
}

function placeholderSvg(kind, stage) {
  const c = CHAR_COLORS[kind]
  const w = 0.62 + stage * 0.14 // 越往后越宽
  const rx = (30 * w).toFixed(1)
  const ry = (38 + stage * 2).toFixed(1)
  const cy = (104 - Number(ry)).toFixed(1)
  const eyeY = (Number(cy) - 6).toFixed(1)
  const eyeDX = Math.min(Number(rx) * 0.45, 16).toFixed(1)

  // 耳朵 / 角
  let extra = ''
  if (kind === 'rabbit') {
    extra = `<ellipse cx="${52 - Number(eyeDX)}" cy="${Number(cy) - Number(ry) + 4}" rx="7" ry="20" fill="${c.body}" stroke="${c.line}" stroke-width="3" transform="rotate(-8 ${52 - Number(eyeDX)} ${Number(cy) - Number(ry) + 4})"/><ellipse cx="${68 + Number(eyeDX)}" cy="${Number(cy) - Number(ry) + 4}" rx="7" ry="20" fill="${c.body}" stroke="${c.line}" stroke-width="3" transform="rotate(8 ${68 + Number(eyeDX)} ${Number(cy) - Number(ry) + 4})"/>`
  } else if (kind === 'dragon') {
    extra = `<path d="M ${58 - Number(eyeDX)} ${Number(cy) - Number(ry) + 6} l 5 -14 l 5 14" fill="#ffe066" stroke="${c.line}" stroke-width="3"/><path d="M ${62 + Number(eyeDX)} ${Number(cy) - Number(ry) + 6} l 5 -14 l 5 14" fill="#ffe066" stroke="${c.line}" stroke-width="3"/>`
  }

  // 眼睛：瘦的时候圆睁，胖了眯起来
  const eyes =
    stage <= 2
      ? `<circle cx="${60 - Number(eyeDX)}" cy="${eyeY}" r="3.5" fill="${c.line}"/><circle cx="${60 + Number(eyeDX)}" cy="${eyeY}" r="3.5" fill="${c.line}"/>`
      : `<path d="M ${60 - Number(eyeDX) - 4} ${eyeY} q 4 -5 8 0" fill="none" stroke="${c.line}" stroke-width="3"/><path d="M ${60 + Number(eyeDX) - 4} ${eyeY} q 4 -5 8 0" fill="none" stroke="${c.line}" stroke-width="3"/>`

  // 嘴：从微笑到大张嘴喘气
  const mouthY = (Number(cy) + 10).toFixed(1)
  const mouth =
    stage <= 1
      ? `<path d="M 55 ${mouthY} q 5 5 10 0" fill="none" stroke="${c.line}" stroke-width="3"/>`
      : `<ellipse cx="60" cy="${mouthY}" rx="6" ry="4" fill="${c.line}"/>`

  // 大汗滴（4 阶段起）
  const sweat =
    stage >= 4
      ? `<path d="M ${72 + Number(eyeDX)} ${Number(cy) - 4} q 4 8 0 12 q -4 -4 0 -12" fill="#7cc7ff"/>`
      : ''

  return `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="#fdf6f9"/><ellipse cx="60" cy="112" rx="${rx}" ry="5" fill="#00000014"/><ellipse cx="60" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c.body}" stroke="${c.line}" stroke-width="3"/>${extra}<ellipse cx="${60 - Number(eyeDX) - 8}" cy="${Number(cy) + 4}" rx="4" ry="2.5" fill="${c.cheek}"/><ellipse cx="${60 + Number(eyeDX) + 8}" cy="${Number(cy) + 4}" rx="4" ry="2.5" fill="${c.cheek}"/>${eyes}${mouth}${sweat}<text x="60" y="118" text-anchor="middle" font-size="9" fill="#999999">${stage}</text></svg>`
  )}`
}

// 每个角色的图：有真图用真图，没有就用占位图
CHARACTERS.forEach((char) => {
  char.images = REAL_IMAGES[char.id] || STAGES.map((_, i) => placeholderSvg(char.id, i + 1))
})
