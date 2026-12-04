import { useEffect, useState } from 'react'
import { STAGES, CHARACTERS, stageIndex, bmiPercent, BMI_MIN, BMI_MAX } from '../lib/bmiStages.js'

// BMI 条各分段颜色（瘦 → 胖）
const ZONE_COLORS = ['#38bdf8', '#16a34a', '#a3e635', '#facc15', '#f59e0b', '#fb7185', '#ef4444', '#b91c1c']

export default function BmiScale({ bmi }) {
  const cur = stageIndex(bmi) // 用户当前阶段
  const [charId, setCharId] = useState(() => localStorage.getItem('bmi-char') || 'egg')
  const [selected, setSelected] = useState(cur) // 当前查看的阶段（可以随便逛别的阶段）

  const char = CHARACTERS.find((c) => c.id === charId)

  useEffect(() => {
    localStorage.setItem('bmi-char', charId)
  }, [charId])

  useEffect(() => {
    setSelected(cur) // 体重变化后回到自己的阶段
  }, [cur])

  const pct = bmiPercent(bmi)

  return (
    <section className="card">
      <h2>体型鉴定器 🧭</h2>

      {/* 角色切换 */}
      <div className="char-tabs" role="group" aria-label="切换角色">
        {CHARACTERS.map((c) => (
          <button
            key={c.id}
            type="button"
            className={'char-tab' + (c.id === charId ? ' active' : '')}
            onClick={() => setCharId(c.id)}
          >
            {c.emoji} {c.name}
          </button>
        ))}
      </div>

      {bmi == null ? (
        <p className="muted center" style={{ padding: '12px 0' }}>
          先记一笔体重（并设好身高），就能鉴定你的体型啦 🥚
        </p>
      ) : (
        <>
          {/* 当前查看阶段：大图 + 称号 + 吐槽 */}
          <div className="bmi-stage-view">
            <img src={char.images[selected]} alt={char.names[selected]} />
            <div className="bmi-stage-info">
              <h3 className="bmi-stage-name">{char.names[selected]}</h3>
              {selected === cur ? (
                <p>
                  您现在的 BMI 是 <b>{bmi.toFixed(1)}</b>，说明您是个{char.names[cur]}
                  {cur === 0 && bmi < BMI_MIN && '（这 BMI 已经低出表了）'}
                  {cur === STAGES.length - 1 && bmi > BMI_MAX && '（这 BMI 已经高得测不出来了）'}
                </p>
              ) : (
                <p className="muted">
                  {char.names[selected]}对应 BMI {STAGES[selected].min}~{STAGES[selected].max === Infinity ? '∞' : STAGES[selected].max}
                </p>
              )}
              <p className="bmi-caption">{STAGES[selected].caption}</p>
              {selected !== cur && (
                <button type="button" className="btn ghost back-to-me" onClick={() => setSelected(cur)}>
                  回到我的阶段
                </button>
              )}
            </div>
          </div>

          {/* 8 个阶段缩略图（等宽，点击查看） */}
          <div className="bmi-thumbs">
            {STAGES.map((s, i) => (
              <button
                key={i}
                type="button"
                className={'bmi-thumb' + (i === selected ? ' selected' : '') + (i === cur ? ' is-me' : '')}
                title={char.names[i]}
                onClick={() => setSelected(i)}
              >
                <img src={char.images[i]} alt={char.names[i]} />
                <span>{char.names[i]}</span>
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
            <div className="bmi-pointer" style={{ left: pct + '%' }}>
              <span className="bmi-pointer-label">
                {bmi.toFixed(1)} · {char.names[cur]}
              </span>
              <span className="bmi-pointer-arrow">▲</span>
            </div>
          </div>

          {/* 刻度 */}
          <div className="bmi-ticks">
            {[BMI_MIN, 18.5, 24, 27, 30, 33, 35, 40, BMI_MAX].map((v, i) => (
              // 8 段等宽，每个边界正好落在 i/8 的位置
              <span key={i} style={{ left: (i / 8) * 100 + '%' }}>
                {v}
              </span>
            ))}
          </div>
        </>
      )}
    </section>
  )
}
