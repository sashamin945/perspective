import Button from '../components/Button';

function UIKit() {
  return (
    <div style={{
      background: '#2A2A2A',
      minHeight: '100vh',
      padding: '30px',
      color: '#FFFFFF'
    }}>

      <h1>UI Kit — Fixer</h1>

      <h2>Кнопки</h2>

      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '20px',
        marginBottom: '30px'
      }}>
        <Button>Создать заявку</Button>

        <Button variant="secondary">
          Подробнее
        </Button>

        <Button variant="ghost">
          Настройки
        </Button>

        <Button variant="danger">
          Отменить заявку
        </Button>
      </div>

      <h2>Размеры</h2>

      <div style={{
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '20px',
        marginBottom: '30px'
      }}>
        <Button size="small">Маленькая</Button>

        <Button size="medium">Средняя</Button>

        <Button size="large">Большая</Button>
      </div>

      <h2>Состояния</h2>

      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '20px',
        marginBottom: '30px'
      }}>
        <Button disabled>
          Неактивная
        </Button>

        <Button loading>
          Загрузка
        </Button>
      </div>

      <h2>На всю ширину</h2>

      <Button fullWidth>
        Опубликовать заявку
      </Button>

    </div>
  );
}

export default UIKit;