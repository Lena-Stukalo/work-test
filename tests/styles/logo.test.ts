import { getLogoColorClass, getLogoLetter, logoColorClasses } from '@/styles/logo'

describe('getLogoColorClass', () => {
  it('повертає той самий клас для тієї самої компанії', () => {
    expect(getLogoColorClass('Студія Піксель')).toBe(getLogoColorClass('Студія Піксель'))
  })

  it('повертає клас із палітри', () => {
    for (const name of ['Зелений Кошик', 'Логістик Експрес', '', 'A']) {
      expect(logoColorClasses).toContain(getLogoColorClass(name))
    }
  })
})

describe('getLogoLetter', () => {
  it.each([
    ['Студія Піксель', 'С'],
    ['студія Піксель', 'С'],
    ['Фінхаб', 'Ф'],
    ['  «Зелений Кошик»', 'З'],
    ['IT Hub', 'I'],
    ['1С Бухгалтерія', '1'],
    ['', '?'],
    ['«»', '?'],
  ])('%s → %s', (name, expected) => {
    expect(getLogoLetter(name)).toBe(expected)
  })
})
