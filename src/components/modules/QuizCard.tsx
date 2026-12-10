import { useState } from 'react';
import type { QuizQuestion } from '../../data/types';
import { Badge } from '../ui/primitives';
import styles from './QuizCard.module.css';

type Props = {
  question: QuizQuestion;
  result: boolean | null;
  points: number;
  onAnswer: (index: number) => void;
};

export function QuizCard({ question, result, points, onAnswer }: Props) {
  const [picked, setPicked] = useState<number | null>(null);
  const done = result !== null;

  return (
    <article className={styles.card}>
      <div className={styles.head}>
        <h2 className={styles.title}>Задание дня</h2>
        <Badge tone="gold">+{points} баллов</Badge>
      </div>
      <p className={styles.question}>{question.question}</p>
      <div className={styles.options} role="group" aria-label="Варианты ответа">
        {question.options.map((option, index) => {
          let state: string | undefined;
          if (done) {
            if (index === question.correct) state = 'correct';
            else if (index === picked) state = 'wrong';
          }
          return (
            <button
              key={option}
              type="button"
              className={styles.option}
              data-state={state}
              disabled={done}
              onClick={() => {
                setPicked(index);
                onAnswer(index);
              }}
            >
              {option}
            </button>
          );
        })}
      </div>
      {done && (
        <div className={styles.result} data-correct={result} role="status" aria-live="polite">
          <strong>{result ? `Верно. +${points} баллов` : 'Неверно'}</strong>
          <p>{question.explanation}</p>
        </div>
      )}
      {!done && <p className={styles.hint}>Один ответ в день. Новый вопрос — завтра.</p>}
    </article>
  );
}
