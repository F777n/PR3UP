import express from 'express';
import cors from 'cors';
import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;


app.use(cors());
app.use(express.json());


const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'electronic_store',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '1234',
});


pool.on('connect', () => {
  console.log('Connected to PostgreSQL database');
});

pool.on('error', (err) => {
  console.error('Database connection error:', err);
});


function getProductImage(productId) {
  const imageMap = {
    1: "https://avatars.mds.yandex.net/get-mpic/12390410/2a000001921eb1e965265a7ba5b333a5882a/orig",
    2: "https://avatars.mds.yandex.net/get-mpic/7467475/2a0000018a85505b6c16f126d2184511289c/orig",
    3: "https://img.mvideo.ru/Pdb/50038495b.jpg",
    4: "https://avatars.mds.yandex.net/i?id=15d2f0b844b2a1374ea229d51a7b37fa_l-15406506-images-thumbs&n=13",
    5: "https://avatars.mds.yandex.net/i?id=775c52f0e3f051e9086455d659bcc591_l-4290022-images-thumbs&n=13",
    6: "https://avatars.mds.yandex.net/i?id=39e76f7a6343481e58ccc02c5213c38640d6d986-5883552-images-thumbs&n=13"
  };
  return imageMap[productId] || "https://via.placeholder.com/300x300?text=No+Image";
}


app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT NOW()');
    res.json({ 
      message: 'API работает нормально', 
      database: 'connected',
      timestamp: new Date().toLocaleString('ru-RU')
    });
  } catch (error) {
    res.status(500).json({ 
      message: 'Ошибка подключения к БД', 
      database: 'disconnected',
      error: error.message 
    });
  }
});


app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email и пароль обязательны' });
    }

    const result = await pool.query(
      `SELECT u.user_id, u.email, u.password, u.first_name, u.last_name, u.role_id, r.role_name 
       FROM users u 
       LEFT JOIN roles r ON u.role_id = r.role_id 
       WHERE u.email = $1`,
      [email]
    );
    
    if (result.rows.length === 0) {
      return res.status(401).json({ message: 'Неверный email или пароль' });
    }

    const user = result.rows[0];
    
    if (user.password !== password) {
      return res.status(401).json({ message: 'Неверный email или пароль' });
    }

    const { password: _, ...userWithoutPassword } = user;

    console.log(`Успешный вход: ${email} (${user.role_name})`);
    
    res.json({ user: userWithoutPassword });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Ошибка сервера при авторизации' });
  }
});


app.get('/api/products', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM products WHERE is_active = true ORDER BY product_id'
    );
    
    const productsWithImages = result.rows.map(product => ({
      ...product,
      image: product.image_url || getProductImage(product.product_id)
    }));
    
    console.log(`Загружено товаров: ${productsWithImages.length}`);
    res.json(productsWithImages);
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ message: 'Ошибка при получении товаров' });
  }
});

app.get('/api/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'SELECT * FROM products WHERE product_id = $1 AND is_active = true',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Товар не найден' });
    }
    
    const product = result.rows[0];
    product.image = product.image_url || getProductImage(product.product_id);
    
    res.json(product);
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ message: 'Ошибка при получении товара' });
  }
});

app.post('/api/products', async (req, res) => {
  try {
    const { name, description, price, stock_quantity, image_url } = req.body;
    
    if (!name || !price) {
      return res.status(400).json({ message: 'Название и цена обязательны' });
    }

    const result = await pool.query(
      `INSERT INTO products (name, description, price, stock_quantity, image_url) 
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [name, description, price, stock_quantity || 0, image_url]
    );
    
    const newProduct = result.rows[0];
    newProduct.image = newProduct.image_url || getProductImage(newProduct.product_id);
    
    console.log(`Создан товар: ${newProduct.name}`);
    res.status(201).json(newProduct);
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ message: 'Ошибка при создании товара' });
  }
});

app.put('/api/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, stock_quantity, image_url, is_active } = req.body;

    const result = await pool.query(
      `UPDATE products 
       SET name = $1, description = $2, price = $3, 
           stock_quantity = $4, image_url = $5, is_active = $6,
           updated_at = CURRENT_TIMESTAMP
       WHERE product_id = $7 RETURNING *`,
      [name, description, price, stock_quantity, image_url, is_active !== false, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Товар не найден' });
    }

    const updatedProduct = result.rows[0];
    updatedProduct.image = updatedProduct.image_url || getProductImage(updatedProduct.product_id);

    console.log(`Обновлен товар: ${updatedProduct.name}`);
    res.json(updatedProduct);
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ message: 'Ошибка при обновлении товара' });
  }
});

app.delete('/api/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'UPDATE products SET is_active = false WHERE product_id = $1 RETURNING *',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Товар не найден' });
    }
    
    console.log(`Удален товар: ${result.rows[0].name}`);
    res.json({ message: 'Товар удален' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ message: 'Ошибка при удалении товара' });
  }
});

app.post('/api/orders', async (req, res) => {
  const client = await pool.connect();
  try {
    const { user_id, items, total_amount } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'Корзина пуста' });
    }

    await client.query('BEGIN');

    const orderResult = await client.query(
      `INSERT INTO orders (user_id, total_amount, status_id) 
       VALUES ($1, $2, 1) RETURNING *`,
      [user_id, total_amount]
    );

    const order = orderResult.rows[0];

    for (const item of items) {
      await client.query(
        `INSERT INTO order_items (order_id, product_id, quantity, price) 
         VALUES ($1, $2, $3, $4)`,
        [order.order_id, item.product_id, item.quantity, item.price]
      );
    }

    await client.query('COMMIT');
    console.log(`Создан заказ #${order.order_id} для пользователя ${user_id}`);
    res.status(201).json(order);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Create order error:', error);
    res.status(500).json({ message: 'Ошибка при создании заказа' });
  } finally {
    client.release();
  }
});

app.get('/api/orders/user/:user_id', async (req, res) => {
  try {
    const { user_id } = req.params;
    const result = await pool.query(
      `SELECT o.*, os.status_name 
       FROM orders o
       LEFT JOIN order_statuses os ON o.status_id = os.status_id
       WHERE o.user_id = $1
       ORDER BY o.order_date DESC`,
      [user_id]
    );
    
    console.log(`Заказов пользователя ${user_id}: ${result.rows.length}`);
    res.json(result.rows);
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ message: 'Ошибка при получении заказов' });
  }
});

app.get('/api/orders/all', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT o.*, os.status_name, u.email, u.first_name, u.last_name
       FROM orders o
       LEFT JOIN order_statuses os ON o.status_id = os.status_id
       LEFT JOIN users u ON o.user_id = u.user_id
       ORDER BY o.order_date DESC`
    );
    
    console.log(`Всего заказов: ${result.rows.length}`);
    res.json(result.rows);
  } catch (error) {
    console.error('Get all orders error:', error);
    res.status(500).json({ message: 'Ошибка при получении заказов' });
  }
});

app.listen(PORT, () => {
  console.log('========================================');
  console.log('Сервер запущен на порту:', PORT);
  console.log('Health check: http://localhost:' + PORT + '/api/health');
  console.log('База данных:', process.env.DB_NAME);
  console.log('Тестовые пользователи:');
  console.log('Админ: admin@store.com / 1234');
  console.log('Пользователь: user@store.com / 1234');
  console.log('========================================');
});