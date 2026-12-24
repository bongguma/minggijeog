import styles from './notice.module.css';

interface NoticeProps {
  message: string;
  action: { label: string; onClick: () => void };
}

export function Notice({ message, action }: NoticeProps) {
  return (
    <main className={styles.notice}>
      <p role="alert">{message}</p>
      <button type="button" className={styles.action} onClick={action.onClick}>
        {action.label}
      </button>
    </main>
  );
}
