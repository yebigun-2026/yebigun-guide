const nf = new Intl.NumberFormat('ko-KR')

export const won = (n) => `${nf.format(Math.round(n))}원`

// 27000000 → "2,700만원", 1500000 → "150만원", 9000 → "9,000원"
export function manwon(n) {
  const v = Math.round(n)
  if (v >= 100000000) {
    const eok = Math.floor(v / 100000000)
    const man = Math.round((v % 100000000) / 10000)
    return man ? `${eok}억 ${nf.format(man)}만원` : `${eok}억원`
  }
  if (v >= 10000) {
    const man = v / 10000
    return `${nf.format(Number.isInteger(man) ? man : Math.round(man * 10) / 10)}만원`
  }
  return won(v)
}

export const number = (n) => nf.format(Math.round(n))
