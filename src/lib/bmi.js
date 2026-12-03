// BMI = 体重(kg) / 身高(m)^2
export function calcBMI(weightKg, heightCm) {
  if (!weightKg || !heightCm) return null
  const meters = heightCm / 100
  return weightKg / (meters * meters)
}

// 中国成人 BMI 分类
export function classifyBMI(bmi) {
  if (bmi == null) return { label: '—', color: 'var(--ink-muted)' }
  if (bmi < 18.5) return { label: '偏瘦', color: '#0ea5e9' }
  if (bmi < 24) return { label: '正常', color: '#16a34a' }
  if (bmi < 28) return { label: '超重', color: '#f59e0b' }
  return { label: '肥胖', color: '#ef4444' }
}

export function formatWeight(kg) {
  if (kg == null) return '—'
  return Number(kg).toFixed(1)
}
