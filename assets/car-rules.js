// 자동차세(비영업용 승용차) 계산식. 페이지를 만들 때(build)와 브라우저에서 같이 쓴다.
// 근거: 지방세법 제127조(세율·차령 경감)·제128조(연납 공제), 시행령 제122조(차령)·제125조(이자율 5%), 지방교육세 30%. 2026-12-19 확인.
export const CAR_YEAR = 2027;
export const EV_TAX = 100_000;
export const EDU_RATE = 0.3;
export const PREPAY_RATE = 0.05;
const ccRate = (cc) => (cc <= 1000 ? 80 : cc <= 1600 ? 140 : 200);

// 차령: 상반기 등록이면 1·2기분 모두 과세연도-등록연도+1, 하반기 등록이면 1기분만 1 적다
export const carAges = (year, reg, secondHalf) => [year - reg + (secondHalf ? 0 : 1), year - reg + 1];
// 차령 3년부터 해마다 5%, 12년 이상은 50%
export const ageCut = (age) => (Math.min(Math.max(age, 2), 12) - 2) * 0.05;

// 1년 자동차세. halves 는 1기분(6월)·2기분(12월), 모두 지방교육세를 넣은 금액이다. 전기차는 차령 경감이 없다.
export function carTax({ cc, ev = false, reg, secondHalf = false, year = CAR_YEAR }) {
  const base = ev ? EV_TAX : cc * ccRate(cc);
  const cuts = carAges(year, reg, secondHalf).map((age) => (ev ? 0 : ageCut(age)));
  const parts = cuts.map((cut) => (base / 2) * (1 - cut));
  const tax = parts[0] + parts[1];
  return { base, cuts, tax, edu: tax * EDU_RATE, total: tax + tax * EDU_RATE, halves: parts.map((p) => p + p * EDU_RATE) };
}

// 연납 공제액: 1·3월은 1년 치에 남은 날수만큼, 6월은 하반기분의 5%, 9월은 하반기분에 남은 날수(92/184)만큼
export function prepay({ total, halves }, year = CAR_YEAR) {
  const days = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0 ? 366 : 365;
  return {
    jan: total * (334 / days) * PREPAY_RATE,
    mar: total * (275 / days) * PREPAY_RATE,
    jun: halves[1] * PREPAY_RATE,
    sep: halves[1] * (92 / 184) * PREPAY_RATE,
  };
}
