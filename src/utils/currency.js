export const DESTINATION_CURRENCY_MAP = [
  { keywords: ['일본', '도쿄', '오사카', '교토', '삿포로', '후쿠오카', '나고야', '나하', '오키나와'], code: 'JPY' },
  { keywords: ['미국', '뉴욕', '엘에이', 'LA', '샌프란시스코', '하와이', '라스베가스', '시애틀', '시카고', '보스턴'], code: 'USD' },
  { keywords: ['유럽', '프랑스', '파리', '독일', '베를린', '이탈리아', '로마', '스페인', '바르셀로나', '네덜란드', '암스테르담', '스위스', '오스트리아', '빈', '포르투갈', '리스본', '체코', '프라하', '그리스', '아테네', '벨기에', '브뤼셀'], code: 'EUR' },
  { keywords: ['영국', '런던'], code: 'GBP' },
  { keywords: ['태국', '방콕', '푸켓', '치앙마이', '파타야', '코사무이'], code: 'THB' },
  { keywords: ['중국', '베이징', '상하이', '광저우', '청두', '시안', '심천'], code: 'CNY' },
  { keywords: ['홍콩'], code: 'HKD' },
  { keywords: ['싱가포르'], code: 'SGD' },
  { keywords: ['베트남', '하노이', '호치민', '다낭', '호이안', '나트랑', '하롱'], code: 'VND' },
  { keywords: ['필리핀', '마닐라', '세부', '보라카이', '팔라완'], code: 'PHP' },
  { keywords: ['말레이시아', '쿠알라룸푸르', '코타키나발루', '페낭'], code: 'MYR' },
  { keywords: ['호주', '시드니', '멜버른', '브리즈번', '골드코스트', '퍼스', '케언즈'], code: 'AUD' },
]

export function detectCurrency(destination) {
  if (!destination) return null
  const lower = destination.toLowerCase()
  for (const { keywords, code } of DESTINATION_CURRENCY_MAP) {
    if (keywords.some((k) => lower.includes(k.toLowerCase()))) return code
  }
  return null
}

export const CURRENCIES = [
  { code: 'USD', symbol: '$',   name: '미국 달러' },
  { code: 'JPY', symbol: '¥',   name: '일본 엔' },
  { code: 'EUR', symbol: '€',   name: '유로' },
  { code: 'THB', symbol: '฿',   name: '태국 바트' },
  { code: 'CNY', symbol: '¥',   name: '중국 위안' },
  { code: 'GBP', symbol: '£',   name: '영국 파운드' },
  { code: 'HKD', symbol: 'HK$', name: '홍콩 달러' },
  { code: 'SGD', symbol: 'S$',  name: '싱가포르 달러' },
  { code: 'VND', symbol: '₫',   name: '베트남 동' },
  { code: 'PHP', symbol: '₱',   name: '필리핀 페소' },
  { code: 'MYR', symbol: 'RM',  name: '말레이시아 링깃' },
  { code: 'AUD', symbol: 'A$',  name: '호주 달러' },
]

export function getCurrencySymbol(code) {
  return CURRENCIES.find(c => c.code === code)?.symbol ?? code
}

export function formatKRW(amount) {
  return `₩${Math.round(amount).toLocaleString('ko-KR')}`
}

export function formatForeign(amount, code) {
  const symbol = getCurrencySymbol(code)
  const decimals = code === 'JPY' || code === 'VND' ? 0 : 2
  return `${symbol}${Number(amount).toLocaleString(undefined, { maximumFractionDigits: decimals })}`
}

export async function fetchExchangeRate(currencyCode) {
  const res = await fetch(`https://open.er-api.com/v6/latest/${currencyCode}`)
  if (!res.ok) throw new Error('네트워크 오류')
  const data = await res.json()
  if (data.result !== 'success') throw new Error('환율 조회 실패')
  return data.rates.KRW
}

export function toKRW(amount, trip) {
  return Math.round(amount * (trip.exchangeRate ?? 1))
}
