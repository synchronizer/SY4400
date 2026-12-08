export function fromNorm(p, n) {
  if (p.type === 'select')
    return p.options[Math.min(p.options.length - 1, Math.floor(n * p.options.length))]
  return p.curve === 'exp'
    ? p.min * Math.pow(p.max / p.min, n)
    : p.min + (p.max - p.min) * n
}

export function toNorm(p, value) {
  if (p.type === 'select') return (p.options.indexOf(value) + 0.5) / p.options.length
  return p.curve === 'exp'
    ? Math.log(value / p.min) / Math.log(p.max / p.min)
    : (p.value - p.min) / (p.max - p.min)
}