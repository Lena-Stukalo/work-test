import { createFiltersSchema, toFormValues } from '@/lib/vacancyFiltersSchema'

const valid = { q: '', city: '', salaryFrom: '', remote: false }
const errorsOf = (values: Partial<typeof valid>, cityIds?: number[]) => {
  const result = createFiltersSchema(cityIds).safeParse({ ...valid, ...values })
  return result.success
    ? {}
    : Object.fromEntries(result.error.issues.map((i) => [i.path[0], i.message]))
}

describe('createFiltersSchema', () => {
  it('перетворює поля форми на фільтри', () => {
    expect(
      createFiltersSchema([1, 2]).parse({
        q: '  react ',
        city: '2',
        salaryFrom: '20 000',
        remote: true,
      }),
    ).toEqual({ q: 'react', city: 2, salaryFrom: 20000, remote: true })
    // Порожні поля не потрапляють у фільтри — той самий канонічний вигляд, що й з адреси
    expect(createFiltersSchema().parse(valid)).toEqual({})
  })

  it.each([
    [{ salaryFrom: '20к' }, 'Вкажіть суму цілим числом, лише цифри'],
    [{ salaryFrom: '-100' }, 'Вкажіть суму цілим числом, лише цифри'],
    [{ salaryFrom: '1.5' }, 'Вкажіть суму цілим числом, лише цифри'],
    [{ salaryFrom: '12345678' }, 'Не більше 7 цифр'],
    [{ q: 'а'.repeat(101) }, 'Не більше 100 символів'],
  ])('%j → %s', (values, message) => {
    expect(Object.values(errorsOf(values))).toEqual([message])
  })

  it('перевіряє місто, коли список міст відомий', () => {
    expect(errorsOf({ city: '99' }, [1, 2])).toEqual({ city: 'Оберіть місто зі списку' })
    expect(errorsOf({ city: '2' }, [1, 2])).toEqual({})
    expect(errorsOf({ city: '99' })).toEqual({}) // список ще вантажиться — перевірить API
  })

  it('toFormValues — порожні фільтри дають порожні поля', () => {
    expect(toFormValues({})).toEqual({ q: '', city: '', salaryFrom: '', remote: false })
  })

  it('toFormValues — зворотне перетворення', () => {
    expect(toFormValues({ q: 'react', city: 1, salaryFrom: 0, remote: true })).toEqual({
      q: 'react',
      city: '1',
      salaryFrom: '0',
      remote: true,
    })
  })
})
