import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Brand } from '../components/layout/Brand'
import { ButtonLink, IconButton } from '../components/ui/Button'
import { IconArrowRight, IconBrain, IconCards, IconArrowLeft, IconMatch, IconTest } from '../components/ui/Icon'
import './landing.css'

const samples = [
  { term: 'cello', definition: 'виолончель' },
  { term: 'sheet music', definition: 'ноты' },
  { term: 'woodwind', definition: 'деревянный духовой инструмент' },
]

const activities = [
  { title: 'Карточки', details: 'Переворачивай карточки и отмечай то, что уже знаешь.', icon: IconCards },
  { title: 'Заучивание', details: 'Сложные слова встретятся снова. Знакомые придётся вспомнить без подсказки.', icon: IconBrain },
  { title: 'Тест', details: 'Выбери типы вопросов, пройди тест и разбери ошибки.', icon: IconTest },
  { title: 'Пары', details: 'Соединяй термины с определениями на время.', icon: IconMatch },
]

export default function Landing() {
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const sample = samples[index]
  const move = (by: number) => {
    setIndex((index + by + samples.length) % samples.length)
    setFlipped(false)
  }

  return (
    <div className="listra-landing" lang="ru">
      <header className="listra-frame listra-header">
        <Brand />
        <nav aria-label="Навигация">
          <Link to="/create?import=quizlet" className="listra-header-import">Импорт</Link>
          <ButtonLink to="/home" size="sm" variant="secondary">Библиотека</ButtonLink>
        </nav>
      </header>

      <section className="listra-frame listra-hero">
        <div className="listra-hero-copy">
          <h1>Карточки для<br className="listra-hero-break" /> <em>того, что хочется запомнить.</em></h1>
          <p>Собери свой набор, потренируйся в семи режимах и возвращайся к сложным карточкам. Прогресс сохраняется в браузере.</p>
          <div className="listra-actions">
            <ButtonLink to="/home" size="lg" iconRight={<IconArrowRight />}>Открыть библиотеку</ButtonLink>
            <Link to="/create?import=quizlet" className="listra-text-link">Перенести из Quizlet</Link>
          </div>
        </div>

        <div className="listra-demo">
          <div className="listra-demo-image">
            <div className="listra-demo-stack">
              <button className="listra-sample" type="button" onClick={() => setFlipped(!flipped)} aria-label={flipped ? 'Показать термин' : 'Показать перевод'}>
                <span>{flipped ? 'ПЕРЕВОД' : 'ТЕРМИН'}</span>
                <strong aria-live="polite" lang={flipped ? 'ru' : 'en'}>{flipped ? sample.definition : sample.term}</strong>
                <small>Нажми, чтобы перевернуть</small>
              </button>
            </div>
          </div>
          <div className="listra-demo-controls">
            <span>Музыкальный английский</span>
            <div>
              <IconButton label="Предыдущая карточка" onClick={() => move(-1)}><IconArrowLeft /></IconButton>
              <span aria-live="polite">{index + 1} / {samples.length}</span>
              <IconButton label="Следующая карточка" onClick={() => move(1)}><IconArrowRight /></IconButton>
            </div>
          </div>
        </div>
      </section>

      <section className="listra-frame listra-activities" aria-labelledby="activities-title">
        <h2 id="activities-title">Как можно учиться</h2>
        <ul>
          {activities.map(({ title, details, icon: Icon }) => (
            <li key={title}>
              <span className="listra-activity-icon"><Icon aria-hidden="true" /></span>
              <h3>{title}</h3>
              <p>{details}</p>
            </li>
          ))}
        </ul>
      </section>

      <footer className="listra-frame listra-footer">
        <span>Листра</span>
        <a href="https://github.com/KiriDey0/listra">Исходный код на GitHub</a>
      </footer>
    </div>
  )
}
