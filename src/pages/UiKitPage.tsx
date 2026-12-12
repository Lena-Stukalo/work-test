/**
 * Кітчен-синк базових компонентів: /__ui (лише в dev).
 * Сердечка в картках тут шлють справжні запити з вигаданими id → API відповідає 404,
 * і видно відкат та модалку помилки.
 */
import { useState, type ReactNode } from 'react'
import { Icon } from '@/components/Icon'
import { icons, type IconName } from '@/components/Icon/icons'
import { PageLayout } from '@/components/layout/PageLayout'
import { Loader } from '@/components/Loader'
import {
  BackLink,
  Badge,
  BadgeGroup,
  Button,
  ButtonLink,
  Checkbox,
  CompanyLogo,
  Divider,
  FavoriteButton,
  FavoriteToggle,
  Heading,
  Pagination,
  Select,
  Skeleton,
  StateMessage,
  Surface,
  Tag,
  TagList,
  Text,
  TextField,
  textVariants,
  type TextVariant,
} from '@/components/ui'
import { VacancyCard } from '@/components/vacancy/VacancyCard'
import { VacancyCardSkeleton } from '@/components/vacancy/VacancyCardSkeleton'
import { ErrorModal, Modal, useErrorModal } from '@/modals'
import { makeVacancy } from '@/mocks/fixtures'

/** Кольори теми: класи записані повністю, щоб Tailwind їх згенерував. */
const swatches: [name: string, className: string][] = [
  ['page', 'bg-page'],
  ['surface', 'bg-surface'],
  ['surface-muted', 'bg-surface-muted'],
  ['fg', 'bg-fg'],
  ['fg-muted', 'bg-fg-muted'],
  ['fg-subtle', 'bg-fg-subtle'],
  ['link', 'bg-link'],
  ['link-hover', 'bg-link-hover'],
  ['border', 'bg-border'],
  ['border-strong', 'bg-border-strong'],
  ['divider', 'bg-divider'],
  ['accent', 'bg-accent'],
  ['accent-hover', 'bg-accent-hover'],
  ['accent-active', 'bg-accent-active'],
  ['accent-soft', 'bg-accent-soft'],
  ['hot-bg', 'bg-hot-bg'],
  ['hot-fg', 'bg-hot-fg'],
  ['closed-bg', 'bg-closed-bg'],
  ['closed-fg', 'bg-closed-fg'],
  ['danger-bg', 'bg-danger-bg'],
  ['danger-fg', 'bg-danger-fg'],
  ['skeleton', 'bg-skeleton'],
  ['overlay', 'bg-overlay'],
  ['logo-1', 'bg-logo-1'],
  ['logo-2', 'bg-logo-2'],
  ['logo-3', 'bg-logo-3'],
  ['logo-4', 'bg-logo-4'],
  ['logo-5', 'bg-logo-5'],
  ['logo-6', 'bg-logo-6'],
]

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <Heading level={2}>{title}</Heading>
      {children}
    </section>
  )
}

const Row = ({ children }: { children: ReactNode }) => (
  <div className="flex flex-wrap items-center gap-4">{children}</div>
)

const Grid = ({ children }: { children: ReactNode }) => (
  <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4">{children}</div>
)

const LOGO_BASE = 'https://vacancies-test-task-middle-api.jobs-sandbox.workers.dev/img'
const now = Date.now()
const hours = (h: number) => new Date(now - h * 3_600_000).toISOString()
const cards = [
  makeVacancy({ id: 990001, isHot: true, publishedAt: hours(2) }),
  makeVacancy({
    id: 990002,
    title:
      'Інженер-конструктор металоконструкцій (промислові будівлі, розрахунки навантажень, робота в AutoCAD і Tekla)',
    company: { name: 'Будмайстер', logo: null },
    city: { id: 2, name: 'Львів' },
    remote: false,
    salary: { from: 28000 },
    tags: ['AutoCAD', 'Tekla', 'Revit', 'Креслення', 'ДБН', 'Розрахунки', 'Англійська B1'],
    isFavorite: true,
    publishedAt: hours(30),
  }),
  makeVacancy({
    id: 990003,
    title: 'Кухар',
    company: { name: 'ТехноСвіт Плюс', logo: `${LOGO_BASE}/200x80.svg` },
    city: { id: 7, name: 'Вінниця' },
    remote: false,
    salary: null,
    isHot: true,
    isClosed: true,
    publishedAt: hours(60),
  }),
  makeVacancy({ id: 990004, city: null, salary: { to: 30000 }, publishedAt: hours(0.2) }),
]

export default function UiKitPage() {
  const [favorite, setFavorite] = useState(false)
  const [remote, setRemote] = useState(true)
  const [page, setPage] = useState(5)
  const [infoOpen, setInfoOpen] = useState(false)
  const [errorOpen, setErrorOpen] = useState(false)
  const { showError } = useErrorModal()

  return (
    <PageLayout>
      <title>UI kit · Вакансії</title>
      <BackLink to="/">До списку вакансій</BackLink>
      <Heading level={1}>UI kit</Heading>

      <Block title="Кольори">
        <Grid>
          {swatches.map(([name, className]) => (
            <div key={name}>
              <div className={`h-10 rounded-md border border-divider ${className}`} />
              <Text variant="meta" color="fg-subtle">
                {name}
              </Text>
            </div>
          ))}
        </Grid>
      </Block>

      <Block title="Типографіка">
        {(Object.keys(textVariants) as TextVariant[]).map((variant) => (
          <Text key={variant} variant={variant}>
            text-{variant}: Знайдено 40 вакансій · 25 000 грн
          </Text>
        ))}
      </Block>

      <Block title="Іконки">
        <Row>
          {(Object.keys(icons) as IconName[]).map((name) => (
            <Icon key={name} name={name} label={name} />
          ))}
        </Row>
      </Block>

      <Block title="Кнопки">
        <Row>
          <Button>Знайти</Button>
          <Button disabled>Знайти</Button>
          <Button isLoading>Знайти</Button>
          <Button variant="secondary">Скинути фільтри</Button>
          <ButtonLink to="/">Перейти до вакансій</ButtonLink>
        </Row>
        <Row>
          <FavoriteButton active={false} vacancyTitle="Демо" />
          <FavoriteButton active vacancyTitle="Демо" />
          <FavoriteToggle active={favorite} onClick={() => setFavorite((v) => !v)} />
          <FavoriteToggle active />
        </Row>
      </Block>

      <Block title="Поля">
        <Grid>
          <TextField
            label="Посада або компанія"
            placeholder="Посада або компанія"
            icon={<Icon name="search" />}
            type="search"
          />
          <Select label="Місто" defaultValue="">
            <option value="">Усі міста</option>
            <option value="9">Кам'янець-Подільський</option>
          </Select>
          <TextField label="Зарплата від" placeholder="Зарплата від" inputMode="numeric" />
          <TextField
            label="Зарплата від"
            placeholder="Зарплата від"
            defaultValue="-1"
            error="Вкажіть ціле число"
          />
        </Grid>
        <Row>
          <Checkbox checked={remote} onChange={(e) => setRemote(e.target.checked)}>
            Віддалено
          </Checkbox>
          <Checkbox>Віддалено</Checkbox>
          <Checkbox disabled>Недоступно</Checkbox>
        </Row>
      </Block>

      <Block title="Бейджі, теги, логотипи">
        <BadgeGroup>
          <Badge variant="hot">Гаряча</Badge>
          <Badge variant="closed">Вакансію закрито</Badge>
          <Badge variant="hot" size="lg">
            Гаряча
          </Badge>
        </BadgeGroup>
        <Surface variant="card">
          <TagList>
            {['HTML', 'CSS', 'JavaScript', 'React', 'TypeScript'].map((t) => (
              <Tag key={t}>{t}</Tag>
            ))}
          </TagList>
        </Surface>
        <Row>
          {/* Без картинки — перша літера */}
          <CompanyLogo name="Студія Піксель" src={null} />
          <CompanyLogo name="Зелений Кошик" src={null} />
          <CompanyLogo name="Смачна Пекарня" src={null} dimmed />
          {/* З картинкою, зокрема не квадратною */}
          <CompanyLogo name="Фінхаб" src={`${LOGO_BASE}/120x120.svg`} />
          <CompanyLogo name="ТехноСвіт" src={`${LOGO_BASE}/200x80.svg`} />
          {/* Картинка не завантажилась — перша літера */}
          <CompanyLogo name="Битий URL" src="https://invalid.example/logo.png" />
          <CompanyLogo name="Студія Піксель" src={null} size="details" />
        </Row>
      </Block>

      <Block title="Пагінація">
        <Pagination page={1} pages={4} getHref={(p) => `/__ui?p=${p}`} />
        <Pagination page={page} pages={12} getHref={(p) => `/__ui?p=${p}`} />
        <Row>
          <Button variant="secondary" onClick={() => setPage((p) => Math.max(1, p - 1))}>
            −
          </Button>
          <Text>сторінка {page} з 12</Text>
          <Button variant="secondary" onClick={() => setPage((p) => Math.min(12, p + 1))}>
            +
          </Button>
        </Row>
      </Block>

      <Block title="Лоадер">
        <Row>
          <Loader size="sm" label="Завантаження" />
          <Loader size="md" label="Завантаження" />
          <Loader size="lg" label="Завантаження" />
        </Row>
        <Surface variant="plain">
          <Loader size="lg" block label="Завантаження вакансій…" />
        </Surface>
      </Block>

      <Block title="Модалки">
        <Row>
          <Button
            variant="secondary"
            onClick={() =>
              showError({
                title: 'Не вдалося зберегти вакансію',
                message: "Немає з'єднання з сервером. Перевірте інтернет і спробуйте ще раз.",
                // Демо: повтор «триває» 1,5 с і вдається
                onRetry: () => new Promise((resolve) => setTimeout(resolve, 1500)),
              })
            }
          >
            Помилка з повтором (глобальна)
          </Button>
          <Button variant="secondary" onClick={() => setErrorOpen(true)}>
            Помилка без повтору
          </Button>
          <Button variant="secondary" onClick={() => setInfoOpen(true)}>
            Звичайна модалка
          </Button>
        </Row>
        <ErrorModal
          open={errorOpen}
          onClose={() => setErrorOpen(false)}
          title="Не вдалося прибрати вакансію зі збережених"
          message="Цієї вакансії більше немає: можливо, її видалили."
        />
        <Modal
          open={infoOpen}
          onClose={() => setInfoOpen(false)}
          icon={<Icon name="heart" />}
          title="Базова модалка"
          description="Esc, клік по фону або кнопка закривають її; фокус лишається всередині."
          actions={<Button onClick={() => setInfoOpen(false)}>Зрозуміло</Button>}
        />
      </Block>

      <Block title="Поверхні">
        <Surface variant="details" className="flex flex-col gap-5 md:gap-6">
          <Heading level={3} variant="heading-lg" className="md:text-heading-xl">
            Адаптивний заголовок
          </Heading>
          <Divider />
          <Text variant="body-lg">Абзац опису вакансії, 16/26.</Text>
        </Surface>
        <Skeleton className="h-5 w-60" />
      </Block>

      <Block title="Стани">
        <StateMessage
          icon={<Icon name="heart" />}
          title="Тут поки порожньо"
          description="Натисніть на сердечко біля вакансії, щоб зберегти її."
          action={<ButtonLink to="/">Перейти до вакансій</ButtonLink>}
        />
        <StateMessage
          tone="error"
          icon={<Icon name="search" />}
          title="Не вдалося завантажити вакансії"
          description="Перевірте з'єднання з інтернетом і спробуйте ще раз."
          action={<Button>Спробувати ще раз</Button>}
        />
      </Block>

      <Block title="Картка вакансії">
        {cards.map((vacancy) => (
          <VacancyCard key={vacancy.id} vacancy={vacancy} />
        ))}
        <VacancyCardSkeleton />
      </Block>
    </PageLayout>
  )
}
