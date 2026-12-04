import { useEffect, useState } from 'react'
import { STAGES, CHARACTERS, stageIndex, bmiPercent, BMI_MIN, BMI_MAX } from '../lib/bmiStages.js'

// BMI 条各分段颜色（瘦 → 胖）
const ZONE_COLORS = ['#38bdf8', '#16a34a', '#facc15', '#f59e0b', '#fb7185', '#b91c1c']

export default function BmiScale({ bmi }) {
  const cur = stageIndex(bmi) // 用户当前阶段，-1 = 还没有 BMI
  const [charId, setCharId] = useState(() => {
    const saved = localStorage.getItem('bmi-char')
    return CHARACTERS.some((c) => c.id === saved) ? saved : CHARACTERS[0].id
  })
  const [viewing, setViewing] = useState(-1) // 正在看的阶段，-1 = 看自己

  const char = CHARACTERS.find((c) => c.id === charId)

  useEffect(() => {
    localStorage.setItem('bmi-char', charId)
  }, [charId])

  // 体重变化后回到看自己的阶段
  useEffect(() => {
    setViewing(-1)
  }, [cur])

  const pct = bmiPercent(bmi)
  // 正在展示的阶段：看自己时用当前阶段；没 BMI 时兜底 0，防止数组越界
  const shown = viewing >= 0 ? viewing : Math.max(cur, 0)

  return (
    <div className="bmi-strip">
      {/* 角色切换（小按钮，贴在条上方） */}
      <div className="bmi-strip-head">
        {CHARACTERS.map((c) => (
          <button
            key={c.id}
            type="button"
            className={'char-tab' + (c.id === charId ? ' active' : '')}
            onClick={() => setCharId(c.id)}
          >
            {c.emoji}
          </button>
        ))}
        {bmi != null && (
          <span className="bmi-strip-bmi">
            BMI <b>{bmi.toFixed(1)}</b>
          </span>
        )}
      </div>

      {/* 6 个节点缩略图 */}
      <div className="bmi-strip-thumbs">
        {STAGES.map((s, i) => (
          <button
            key={i}
            type="button"
            className={
              'bmi-thumb' + (i === shown ? ' selected' : '') + (i === cur ? ' is-me' : '')
            }
            title={char.names[i]}
            onClick={() => setViewing(i === cur ? -1 : i)} // 点自己的节点收回
          >
            <img src={char.images[i]} alt={char.names[i]} />
          </button>
        ))}
      </div>

      {/* BMI 条 + 指针 */}
      <div className="bmi-bar-wrap">
        <div className="bmi-bar">
          {STAGES.map((_, i) => (
            <div key={i} style={{ background: ZONE_COLORS[i] }} />
          ))}
        </div>
        {bmi != null && (
          <div className="bmi-pointer" style={{ left: pct + '%' }}>
            <span className="bmi-pointer-arrow">▼</span>
          </div>
        )}
      </div>

      {/* 一行文案 */}
      <p className="bmi-strip-caption">
        {bmi == null ? (
          '记一笔体重（并设好身高），马上鉴定你的体型 🥚'
        ) : viewing < 0 ? (
          <>
            您现在的 BMI 说明您是个<b>{char.names[cur]}</b>
            {(bmi < BMI_MIN || bmi > BMI_MAX) && '（已经超出刻度了…）'} —— {STAGES[cur].caption}
          </>
        ) : (
          <>
            看看<b>{char.names[viewing]}</b>（BMI {STAGES[viewing].min}~
            {STAGES[viewing].max === Infinity ? '∞' : STAGES[viewing].max}）：{STAGES[viewing].caption}
          </>
        )}
      </p>
    </div>
  )
}
